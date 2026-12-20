import {touchControls} from './touch.js'
import {controller} from './controller.js'
import {drawHazards,drawThrow} from './hazards.js'
import {Captures,kevinLines} from './elf-lines.js'
import {levelLines} from './level-lines.js'
import {Runner} from './runner.js'
import {surround} from './elf-team.js'
import {defiance} from './defiance.js'
import {drawRoute,paint} from './route.js'
import {drawRibbon,drawWrap,drawScoop} from './ribbons.js'
import {kitchen,parlor,chimney,cellar,workshop,stairs,bathroom,bedroom,attic,rooftop} from './levels.js'
import {drawAttic,drawAtticDark} from './attic.js'
import {drawRooftop} from './rooftop.js'
import {drawRopes} from './ropes.js'
import {aloft,skyView,santasRig,drawPlane} from './sleigh.js'
import {Ending} from './ending.js'
import {drawBathroom} from './bathroom.js'
import {drawBedroom} from './bedroom.js'
import {drawBeds,drawPeek,drawNoise} from './sleep.js'
import {rideView,drawTubBack,drawTubFront,drawWater,drawDuck} from './tub.js'
import {drawStairs} from './stairs.js'
import {gather,ready,wait,keepOnly,preloadNext} from './ready.js'
import {drawFlood} from './flood.js'
import {drawWorkshop} from './workshop.js'
import {roomAt} from './doors.js'
import {drawCellar,drawCellarDark,drawCellarProps} from './cellar.js'
import {drawKitchen,drawProps,drawTell} from './kitchen.js'
import {drawChimney,drawClimb} from './chimney.js'
import {crew} from './jobs.js'
import {santa,elf,flail,flap} from './sprites.js'
import {Passage,drawExit} from './passage.js'
import {winter,animated,toggleMotion} from './winter.js'
import {Intro,FONT,wrap} from './intro.js'
import {linesOf,spoken} from './speech.js'
import {open} from './boss.js'
import {drawCave,drawBagged} from './scenes.js'
import {drawChecks,drawSigns} from './checks.js'
import {drawAmbush,bounds} from './ambush.js'
import {drawObstacles,drawShelves} from './obstacles.js'
import {Mixer} from './audio.js'
import {drawKevin,beat} from './kevin.js'
import {drawShield} from './shields.js'
import {drawHatches,drawGrab,reaching} from './thief.js'
import {W,H,CEILING,view,inView} from './view.js'
import {drawBoss,drawGate,drawDark,shouting} from './boss-art.js'
import {Shop,stock,drawDoor,drawCookie,cane,snow,gum} from './shop.js'
import {stages,house,caveIn} from './stages.js'
import {modes,load,save} from './difficulty.js'
const c=document.querySelector('canvas').getContext('2d'), ui=document.querySelector('#ui')
c.scale(3,3);c.imageSmoothingEnabled=false

const mixer=new Mixer({music:30,effects:54,voices:100})
mixer.externalVoices=true
const captures=new Captures(mixer)
mixer.theme('title')
const levels={cellar,workshop,parlor,kitchen,stairs,bathroom,bedroom,attic,chimney,rooftop}
let hearts=5,level=parlor,run,mode,cam=0,camY=0,last=performance.now(),grab=[],facing=1,notice='',until=0
// A journey lasts until the cookies run out. Practice rounds use the same rules for one level.
let trip=null,shop=null,passage=null,intro=null,told=false,scene=null
// The last picture of one place slides away as the next slides in.
const snap=document.createElement('canvas');snap.width=c.canvas.width;snap.height=c.canvas.height
let slide=0,slideUp=false,slideBack=false
function pan(up=false,back=false){slideBack=back;snap.getContext('2d').drawImage(c.canvas,0,0);slide=1;slideUp=up}
const first=stages.findIndex(s=>s.level)
let difficulty=load()
// Shown small on the title, so it is easy to tell whether a browser has the newest copy. Change it with every batch of changes.
const BUILD='Touch + Controller'
const fresh=(stage,story)=>({stage,story,cookies:modes[difficulty].cookies,cleared:new Set(),gear:{mode:difficulty,candy:20,gifts:9,perks:new Set()}})
const next=()=>stages.findIndex((s,i)=>s.level&&!trip.cleared.has(i))
const keys=new Set()
const gamepad=controller(ui,id=>{
 if(id==='connected'){if(mixer.ctx?.state==='running')mixer.play('coin')}
 else if(id==='leaveShop'){shop=null;action('resume')}
 else if(id==='back')action(mode==='pause'?'resume':mode==='settings'?'return':'menu')
 else if(id==='skip'){
  if(mode==='intro')enterHouse()
  else if(mode==='scene'&&scene.t>1)endScene()
 }else action(id)
})
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const touch=touchControls(id=>{
 if(id==='leave'){shop=null;action('resume')}
 else action(id)
},gamepad)
function screen(id,content){
 keys.clear();mode=id;ui.innerHTML=content;ui.className=['play','shop','passage','intro','scene','loading'].includes(id)?'hud':id==='title'?'':'dim'
}
const audioKey='seasons-beatings-volume'
try{
 const saved=JSON.parse(localStorage.getItem(audioKey))
 for(const key of Object.keys(mixer.options)){
  if(Number.isFinite(saved?.[key]))mixer.options[key]=clamp(saved[key],0,100)
 }
}catch{}
function settings(){
 const note=run?'Playing on '+modes[trip.gear.mode].name+'. Changes apply to your next run.':'Choose a difficulty for story and practice.'
 const buttons=Object.entries(modes).map(([id,m])=>`
 <button data-go="${id}" aria-pressed="${difficulty===id}">
 <strong>${m.name}</strong><small>${m.hearts} hearts · ${m.cookies} cookies</small>
 <small>${({easy:'No rushes',normal:'Rush every 8s',hard:'Rush every 4s'})[id]}</small></button>`).join('')
 const audio=Object.entries(mixer.options).map(([key,value])=>`<label><span>${key}</span><input type="range" data-volume="${key}" aria-label="${key}" value="${value}" min="0" max="100"><output>${value}%</output></label>`).join('')
 screen('settings',`<section class="panel settings"><h1>Settings</h1>
 <h2>Difficulty</h2><p class="small">${note}</p>
 <div class="row modes" role="group" aria-label="Difficulty">${buttons}</div>
 <div class="sound">${audio}</div>
 <div class="row"><button data-go="motion" aria-pressed="${animated()}">Menu animation · ${animated()?"On":"Off"}</button><button data-go="full">⛶ Full screen</button><button class="primary" data-go="return">Done</button></div></section>`)
 ui.querySelector('[aria-pressed=true]').focus()
}
ui.oninput=e=>{
 const key=e.target.dataset.volume
 if(!key)return
 mixer.options[key]=Number(e.target.value)
 e.target.nextElementSibling.value=e.target.value+'%'
 if(key==='music'&&mixer.options.music)lastVolume=mixer.options.music
 saveAudio()
}
function saveAudio(){
 mixer.apply()
 try{localStorage.setItem(audioKey,JSON.stringify(mixer.options))}catch{}
}
function menu(){
 preloadNext(null)
 run=null;trip=null;shop=null;passage=null;intro=null;scene=null;slide=0;captures.reset();mixer.theme('title')
 screen('title',`<img class="skyFlight" src="web/art/flight.webp" alt=""><section class="landing"><h1><img src="web/art/wordmark.webp" alt="Elf Around &amp; Find Out!"></h1>
 <p>Tie ’em up. Bag ’em. Save Christmas.</p>
 <div class="row"><button class="primary" data-go="story">Play Game</button></div></section>
 <button class="padSetup" data-go="controller">${touch.mobile?'Input options':'Controller setup'}</button>
 <p class="build">Build ${BUILD}</p>
 <button class="animateMenu" data-go="animate">▶ Play animation</button>
 <nav class="quick" aria-label="Game options">
 ${icon('theme','Music','M9 18V5l12-2v13M9 9l12-2M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0')}
 ${icon('help','Controls','M7 6h10q3 0 4 5l1 6q0 4-4 1l-3-3H9l-3 3q-4 3-4-1l1-6q1-5 4-5ZM6 11h4M8 9v4M16 12h.1M18 10h.1')}
 ${icon('settings','Settings','M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z')}
 </nav>`)
 musicIcon()
}
function icon(id,label,path){
 return `<button data-go="${id}" aria-label="${label}" title="${label}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg></button>`
}
function musicIcon(){
 const b=ui.querySelector('[data-go=theme]')
 if(!b)return
 const on=!!mixer.options.music&&mixer.ctx?.state==='running'
 b.setAttribute('aria-pressed',String(on))
 b.title=on?'Mute music':'Play music'
}
function practice(){
 screen('title',`<section class="story practice"><h1>Practice</h1>
 <div class="row"><button class="primary" data-go="cellar">Cellar</button><button data-go="workshop">Basement</button><button data-go="parlor">Living room</button><button data-go="kitchen">Kitchen</button><button data-go="stairs">Staircase</button><button data-go="bathroom">Bathroom</button><button data-go="bedroom">Bedroom</button><button data-go="attic">Attic</button><button data-go="chimney">Chimney</button><button data-go="rooftop">Rooftop</button></div>
 <div class="row"><button data-go="tale">Replay intro</button><button data-go="menu">Back</button></div></section>`)
}
// Walk out of one room, through the house and into the next without a break.
function leave(){
 const {kind,scene:picture}=level.exit,held=[...keys]
 trip.cleared.add(trip.stage);trip.stage=next()
 passage=new Passage(kind,picture,level.exit.look);pan(kind==='stairs')
 screen('passage',passage.scene?'':house(trip.stage,trip.cleared));held.forEach(k=>keys.add(k))
}
function arrive(){
 const held=[...keys]
 pan();passage=null;level=levels[stages[trip.stage].level]
 action('start');held.forEach(k=>keys.add(k))
}
// The opening story leads straight into the first room.
function tell(){
 told=true;run=null;captures.reset();mixer.theme('title');gather('cellar') // Every picture of the story, long before its scene.
 intro=new Intro((cue,i)=>{
  if(cue==='kevin')captures.kevin(i,{kevin:i})
  else if(cue==='line')captures.tell('intro/'+i)
  else if(cue==='santa')captures.santa('start',true)
  else mixer.play(cue)
 })
 captures.fetch(['intro',first>=0?stages[first].level:'cellar'])
 // The HUD ignores pointer events except on buttons. Catch taps across the whole movie.
 screen('intro',touch.mobile?'<button type="button" class="skipIntro"><span>Skip intro ›</span></button>':'')
}
function speech(){
 const i=captures.speaker?.kevin
 const who=i!==undefined?'kevin':captures.santaTalks?'santa':captures.teller
 return {talk:!!captures.active,who:captures.active?who:null,words:i!==undefined?kevinLines[i]:captures.subtitle}
}
function enterHouse(){
 const skipped=!intro?.done
 intro=null;action('enter',skipped)
}
const banner=()=>{const s=stages[trip.stage];return '<div class="banner"><b>'+(trip.stage+1)+' · '+s.room+'</b><span>'+s.style+' · Boss: '+s.boss+'</span></div>'}
function finish(){
 const won=run.status==='won',s=stages[trip.stage]
 if(won&&run.cleared){leave();return}
 if(won&&level.boss==='kevin'){
  // The last boss: deliver the gifts, then lose Kevin again.
  trip.cleared.add(trip.stage);captures.reset();mixer.theme('title');const gifts=run.carried
  play({kind:'ending',show:new Ending(gifts,(cue,i)=>{if(cue==='kevin')captures.kevin(i,{kevin:i});else if(cue==='santa')captures.santa(i,true);else mixer.play(cue)}),then:'menu'});return
 }
 if(won){
  trip.cleared.add(trip.stage);captures.reset();sack(run.fight);mixer.theme('title')
  const more=trip.story&&next()>=0
  play({kind:'bagged',title:s.boss.toUpperCase()+(level.boss==='twins'?' ARE':' IS')+' IN THE SACK!',line:levelLines[level.id].santa.win,gifts:run.carried,last:trip.story&&!more,then:more?'onward':'menu'});return
 }
 // Cookies cannot help when every present is gone.
 if(run.empty){caving('NO PRESENTS LEFT!');return}
 if(--trip.cookies<=0){caving();return}
 // One cookie buys another go, straight from the last lamp.
 pan();run.revive();hearts=run.hp;lastHud='';captures.stop()
 cam=clamp(run.player.x-W/2,0,Math.max(0,(level.end||level.width)-W));if(level.rooms&&!run.fight)cam=roomAt(level,run.player.x)*640;if(level.ride&&!run.fight)cam=rideView(run);if(aloft(run))cam=skyView(run);if(level.tall){cam=(480-W)/2;camY=clamp(run.player.y-228,level.top,CEILING)}
 keys.clear();headline('🍪 Cookie lost!',trip.cookies+(trip.cookies===1?' cookie':' cookies')+' left. '+(run.fight?'Back to the boss.':'Back to the last lamp.'))
}
// A banner slides over the action without stopping it.
function headline(title,text){
 ui.querySelector('.banner')?.remove()
 ui.insertAdjacentHTML('beforeend','<div class="banner"><b>'+title+'</b><span>'+text+'</span></div>');ui.append(ui.querySelector('.hint'))
}
function play(next){scene={t:0,...next};screen('scene','')}
// Losing the night means Santa caves in and promises three random demands, one at a time.
function caving(why=''){
 const picked=stages.map(s=>[Math.random(),s]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1])
 const lines=[{text:caveIn,clip:0},...picked.map(s=>({text:s.cave,clip:s.clip,demand:s.demand}))]
 captures.reset();mixer.theme('title')
 play({kind:'cave',why,lines,at:-1,until:.8,then:'menu'})
}
function caveStep(dt){
 const q=scene;q.t+=dt
 if(q.done||q.t<q.until)return
 if(++q.at>=q.lines.length){q.done=true;return}
 const now=q.at;q.until=1e9
 // Without a clip the words stay up long enough to read.
 if(!captures.cave(q.lines[now].clip,()=>{if(scene===q&&q.at===now)q.until=q.t+.5}))q.until=q.t+3.2
}
function endScene(){if(scene.kind==='ending'&&!scene.show.skip())return;const {then}=scene;scene=null;action(then)}
function info(paused){
 if(paused){screen('pause',`<div class="paused"><h1>Paused</h1><div class="row"><button class="primary" data-go="resume">▶ Resume</button><button data-go="controller">${touch.mobile?'Input options':'Controller'}</button><button data-go="settings">Settings</button><button data-go="menu">Title</button></div><p class="small">${modes[trip.gear.mode].name} difficulty · ${touch.active?'Drag to move · Pull down to drop · Hold Fire or drag to aim · Use for doors, shops and bosses':gamepad.active?'Left stick move · Right stick fire · ✕ jump · □ use · R1 dash · △ swap':'A/D run · Space jump twice · Hold arrows to tie · Walk up to bag · E boss/shop · S drop · Shift dash · F full screen'}</p></div>`);return}
 screen('title',`<section class="story"><h1>Controls</h1>${touch.mobile?'<div class="keys"><span><b>Stick</b> move · down to drop</span><span><b>Fire</b> hold or drag to aim</span><span><b>Jump</b> tap twice</span><span><b>Use</b> doors, shops, bosses</span><span><b>Dash</b> burst forward</span><span><b>Swap</b> change weapon</span></div>':'<div class="keys"><span><b>A / D</b> run</span><span><b>Space</b> jump twice</span><span><b>Hold arrows</b> tie elves</span><span><b>Walk up</b> auto-bag tied elves</span><span><b>E</b> boss or shop</span><span><b>S</b> drop down</span><span><b>Shift</b> dash</span><span><b>F</b> full screen</span><span><b>Esc</b> pause</span></div>'}
 <div class="row"><button class="primary" data-go="story">▶ Start the night</button><button data-go="practice">Practice</button><button data-go="controller">${touch.mobile?'Input options':'Controller setup'}</button><button data-go="menu">Back</button></div></section>`)
}
function event(sound,e){
 if(sound==='recovered'){mixer.play('paper');notice='Gift recovered!';until=run.time+1.5;return}
 if(sound==='swarm'){notice='ELF RUSH!';until=run.time+1.5;captures.say('swarm',e);return}
 if(['taunt','rescue'].includes(sound)){
  // Kevin holds the floor while he is chanting.
  if(!run?.rally){captures.say(sound,e)}
  return
 }
 if(sound==='kevin'){captures.reset();captures.kevin(e.i,e.who);return}
 if(sound==='lantern'){notice=run.lanterns.size===1?'Got it! Jump to let go':'Lantern lit!';until=run.time+1.4;mixer.play('coin');return}
 if(sound==='bell'){mixer.play('cookie');return}
 if(sound==='landed'){headline('Kevin’s roof ▶','Out you hop. The flight is over');mixer.play('level');return}
 if(sound==='chant'){e.i<0?captures.chant(e.say,e.who):captures.kevin(e.i,e.who);return}
 if(sound==='answer'){captures.chant(e.say,e.who);return}
 if(run?.rally&&sound==='theft'){mixer.play(sound);notice=run.carried?'Gift stolen! Wrap the thief!':'That was the last present! Catch the thief!';until=run.time+1.7;return}
 if(sound==='megaphone'){mixer.play('boing');return}
 if(sound==='shop'){
  shop=new Shop(trip.gear,stock(trip.gear,trip.cookies,level.weapon,run.missing()>0&&!run.restored),level.weapon);screen('shop','<div class="bar"></div><div class="hint"></div>');lastHud=''
  return
 }
 // Doors cut to the next room. The old picture slides away in the direction Santa went.
 if(sound==='door'){pan(false,e.to.x<e.from.x);cam=roomAt(level,e.to.x)*640;mixer.play('clank');return}
 if(sound==='life'){trip.cookies=Math.min(5,trip.cookies+1);notice='Secret cookie! Extra life!';until=run.time+2;mixer.play('cookie');return}
 if(sound==='ready'){headline(level.down?'▼ Coal Cole is on the cellar floor ▼':level.flights?'▲ The Banister Twins are up top! ▲':level.tall?'▲ Sooty is on the roof! ▲':stages[trip.stage].boss+' is waiting ▶',level.down?'Drop down to face him':level.flights?'Climb to the top to face them':level.tall?'Climb to the top to face him':'Run through the candy-cane gate');mixer.play('level');return}
 if(sound==='dock'){headline('Towel stop!','Mrs. Claus is here. The tub leaves in nine seconds');mixer.play('level');return}
 if(sound==='squeak'){mixer.play('boing');notice='SQUEAK!';until=run.time+1;return}
 if(sound==='stir'){mixer.play('clank');if(run.sleep.woken===1)headline('Shh! Freeze!','Let go of every key until the child settles');return}
 if(sound==='peek')return
 if(sound==='settled'){notice='Phew! Fast asleep.';until=run.time+1.6;mixer.play('paper');return}
 if(sound==='flood'){headline('Cocoa flood! ▲','Keep climbing. Lamps hold it back for a moment');mixer.play('theft');return}
 if(sound==='ambush'){headline('Ambush!','Bag every elf to open the gates');mixer.play('clank');return}
 if(sound==='wave'){notice='Here come more!';until=run.time+1.5;mixer.play('theft');return}
 if(sound==='clear'){headline('All clear! ▶','Keep going');mixer.play('level');return}
 if(sound==='lamp'){notice='Lamp lit! You will come back here.';until=run.time+2;mixer.play('coin');return}
 if(sound==='candy'){notice='+10 candy canes!';until=run.time+1.6;mixer.play('coin');return}
 if(sound==='boss'){ui.querySelector('.banner')?.remove();mixer.play('theft');return}
 if(sound==='cleared'){
  grab.push({x:e.x,y:e.y,dx:1,color:e.color??0,boss:e,start:run.time})
  notice=e.name+(e.kind==='twins'?' are':' is')+' in the sack!';until=run.time+3;captures.after(()=>sack(e));mixer.play('level');mixer.play('cookie');return
 }
 if(sound==='tied'){notice='Bag the boss!';until=run.time+2;mixer.play('level');return}
 if(sound==='panic'){if(!captures.yell(e))e.panic=null;mixer.play('boing');return}
 if(sound==='expired'){notice=worn[e]+' worn out!'+(['boomerang','snowball','gumdrop'].includes(e)?' Back to ribbons':'');hearts=Math.min(hearts,run.hp);until=run.time+2;mixer.play('clank');return}
 if(sound==='weapon'){notice=({ribbon:'Ribbons',boomerang:'Boomerang',snowball:'Snowballs',gumdrop:'Gumdrops'})[e]+'!  Q to swap';until=run.time+1.4;mixer.play('clank');return}
 if(sound==='gone'){mixer.play('clank');const saved=run.carried;if(saved)headline('Kevin got a present!',saved===1?'Only 1 left! Lose it and the night is over':saved+' of 9 left');return}
 if(sound==='hatch'){if(!run.warnedThief){run.warnedThief=true;headline('Stop that thief!','Wrap them before Kevin takes it')}return}
 if(sound==='block'){mixer.play('clank');if(!run.shown){run.shown=true;headline('Peppermint shield!','Wrap them from behind, or keep firing')}return}
 if(sound==='shattered'){mixer.play('clank');notice='Shield broken!';until=run.time+1.2;return}
 if(sound==='freed'){mixer.play('paper');notice='Ribbon undone!';until=run.time+1;return}
 if(sound==='hazard'){notice=e;until=run.time+1.2;mixer.play('snow');return}
 if(sound==='scoop'){
 grab.push({...e,start:run.time})
 captures.scoop(e)
 return
 }
 if(sound==='theft'){captures.santa(sound);notice=run.carried?'Gift stolen! Wrap the thief!':'That was the last present! Catch the thief!';until=run.time+1.7}
 mixer.play(sound)
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen?.().then(()=>navigator.keyboard?.lock?.(['Escape'])).catch(()=>{})
}
// Browsers may leave full screen on Escape without telling the game, so pause then too.
document.onfullscreenchange=()=>{if(!document.fullscreenElement&&mode==='play'&&!leaving)action('pause');leaving=false}
let leaving=false
// Boss lines come in the order hello, demand, three jokes, dizzy, in the sack (tools/voice-script.mjs).
const heckles=()=>linesOf(level.id).filter(l=>l.id.includes('/boss')).map(l=>l.text)
function heckle(){
 const b=run.fight,lines=heckles()
 if(b?.tied){if(!b.defied&&!run.rally&&defiance[b.kind])b.defied=captures.defy(defiance[b.kind].tied,b.teller??={boss:b,get x(){return b.x},get y(){return b.y-b.h+40}});return}
 if(!b||!lines.length||run.rally)return
 const s=b.wit??={jokes:[2,3,4].sort(()=>Math.random()-.5),next:run.time+6,dizzy:-9,shouts:0}
 const who=s.who??={get x(){return b.x},get y(){return b.y-b.h+63}},say=(i,words)=>captures.heckle(lines[i],who,words)
 // Kevin's speech and list have their own lines. These are his jokes, one for a borrowed trick and one for the stolen sleigh.
 if(b.kind==='kevin'){
  if(b.state==='enter'||b.state==='speech'||b.line)return
  const cue={borrow:4,joyride:5}[b.state]
  if(cue&&s.at!==b.state&&run.time>(s.cued??-9)+12&&say(cue))s.cued=run.time
  else if(!cue&&b.state!=='dizzy'&&run.time>s.next){const pool=s.pool??=[0,1,2,3].sort(()=>Math.random()-.5);if(say(pool[0])){pool.push(pool.shift());s.next=run.time+11+Math.random()*4}}
  s.at=b.state;return
 }
 if(!s.hello){s.hello=b.state==='enter'?b.t>.3&&say(0):true;return}
 const dizzy=open(b)===2,loud=shouting(b,run.time)
 if(dizzy&&!s.was&&run.time-s.dizzy>14&&say(5))s.dizzy=run.time
 // His demand is drawn as a sign already, so the words have no second caption.
 else if(loud&&!s.loud&&s.shouts++%2===0)say(1,'')
 else if(!loud&&!dizzy&&run.time>s.next){if(say(s.jokes[0])){s.jokes.push(s.jokes.shift());s.next=run.time+9+Math.random()*4}}
 s.was=dizzy;s.loud=loud
}
// In the basement somebody has a remark about every room, a moment after Santa walks in. One elf, and only if nobody else is talking.
// Kevin waits for a gap of up to two seconds if somebody else is talking, so his joke is heard.
function gloat(){
 for(const o of run.shutting||[]){
  const clip=o.say&&!o.voiced&&spoken(o.say,'kevin')
  if(!clip||run.time>o.from+2)continue
  captures.chant(o.say,o.who={voice:0,x:o.hx,y:o.y})
  if(captures.speaker===o.who){o.voiced=true;o.until=run.time+clip.seconds+.5}
  else o.until=Math.max(o.until,run.time+1)
 }
}
function quip(){
 const all=level.rooms&&levelLines[level.id].rooms,p=run.player
 if(!all||run.fight||run.cleared)return
 const at=roomAt(level,p.x),s=run.quips??={said:{}}
 if(s.at!==at){s.at=at;s.due=run.time+1.6}
 if(s.due===null||run.time<s.due)return
 if(run.time>s.due+6){s.due=null;return}
 if(run.rally||captures.quiet()||run.hit>0)return
 const who=run.enemies.filter(e=>!e.stun&&!e.carrying&&!e.help&&!e.wind&&roomAt(level,e.x)===at&&Math.abs(e.x-p.x)<300).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]
 const n=s.said[at]||0,lines=all[at]
 if(who&&lines&&captures.defy(lines[n%lines.length],who)){s.said[at]=n+1;s.due=null}
}
// His last word from inside the sack, then Santa's remark.
function sack(b){
 const last=defiance[b.kind]?.bag
 // In play it comes out of the sack. On the victory picture it needs his name.
 if(last&&run.cleared)captures.defy(last,{boss:b,x:b.x,y:b.y})
 else if(last)captures.heckle(last,null,b.name+': '+last)
 if(!captures.remark('win'))captures.santa('win',true)
}
// The loading screen from scroll.html again, shown only when a level's pictures are not here yet. Escape goes back to the menu.
let parcel=0
// Kept ready, so the logo never arrives after the screen does.
const logo=Object.assign(new Image(432,144),{src:'web/art/boot-wordmark.webp',alt:'Elf Around & Find Out!',style:'height:auto'})
async function packing(greet){
 const mine=++parcel,still=()=>mine===parcel&&mode==='loading'
 captures.stop();screen('loading','')
 const show=setTimeout(()=>{if(!still())return;slide=0;ui.innerHTML='<div id="packing" role="status" aria-label="Packing the sleigh…"><section class="landing"><h1></h1><p>Next stop: '+stages.find(s=>s.level===level.id).room+'</p><span class="cane" aria-hidden="true"></span></section></div>';ui.querySelector('h1').append(logo)},150)
 await wait(level.id,still);clearTimeout(show)
 if(!still())return
 // Once it is up, it stays long enough to read.
 if(ui.firstChild)await new Promise(done=>setTimeout(done,700))
 if(still()){
  const held=[...keys]
  action('start',greet)
  held.forEach(k=>keys.add(k))
 }
}
function action(id,greet=true){
 if(id==='controller'){if(touch.mobile)touch.choose();else gamepad.setup();return}
 if(id==='full'){leaving=!!document.fullscreenElement;fullscreen();return}
 if(id==='return'){if(run)info(true);else menu();ui.querySelector('[data-go=settings]')?.focus();return}
 if(id==='theme'){
  const on=ui.querySelector('[data-go=theme]').getAttribute('aria-pressed')==='true'
  if(on)lastVolume=mixer.options.music
  mixer.options.music=on?0:mixer.options.music||lastVolume
  mixer.ctx?.resume()
  saveAudio();musicIcon();return
 }
 mixer.init();captures.load()
 if(mode!=='pause'&&!(mode==='settings'&&run)||id==='resume'||id==='menu')mixer.ctx?.resume()
 if(id==='animate'){if(!animated())toggleMotion();return}
 if(id==='motion'){
  toggleMotion()
  const button=ui.querySelector('[data-go=motion]')
  button.setAttribute('aria-pressed',String(animated()))
  button.textContent='Menu animation · '+(animated()?'On':'Off')
  return
 }
 if(id==='settings'){settings();return}
 if(id==='practice'){touch.start(practice);return}
 if(id==='story'){touch.start(()=>action('beginStory'));return}
 if(id==='beginStory')id='story'
 if(modes[id]){
  difficulty=id;save(id)
  for(const b of ui.querySelectorAll('.modes button'))b.setAttribute('aria-pressed',b.dataset.go===id)
  if(!run)mixer.play('coin');return
 }
 if(id==='menu')menu()
 if(id==='help')info(false)
 if(id==='pause'){info(true);mixer.ctx?.suspend()}
 if(levels[id]){level=levels[id];trip=fresh(stages.findIndex(s=>s.level===id),false);id='start'}
 if(id==='tale'||id==='story'&&!told){trip=fresh(first,true);tell();return}
 if(id==='story'){run=null;trip=fresh(first,true);id='enter'}
 if(id==='onward'){run=null;trip.stage=next();id='enter'}
 if(id==='enter'){level=levels[stages[trip.stage].level];id='start'}
 if(id==='start'){
 // This room's pictures must be here before Santa is. Then the next room's follow while he plays.
 const here=stages.findIndex(s=>s.level===level.id)
 const near=[level.id,stages[here+1]?.level].filter(Boolean)
 keepOnly(near)
 if(!ready(level.id)){preloadNext(null);packing(greet);return}
 preloadNext(near[1],()=>captures.fetch(near))
 captures.reset();run=new Runner(event,level,trip.gear);run.linked=trip.story&&stages.some((s,i)=>s.level&&i!==trip.stage&&!trip.cleared.has(i));grab=[];cam=level.tall?(480-W)/2:0;camY=level.start?Math.max(level.top,Math.min(CEILING,level.start.y-228)):CEILING;lastHud='';until=0;facing=1;hearts=run.hp
 captures.hush=()=>!!run?.rally&&mode==='play'
 captures.surround=()=>{if(run&&mode==='play'&&surround(run)){notice='SURROUNDED!';until=run.time+2;mixer.play('boing')}}
 run.quiet=()=>!captures.active&&!captures.waiting.length&&!captures.cry
 captures.enter(levelLines[level.id],level.id);captures.fetch(near.filter(id=>id===level.id||captures.parts.includes(id)));if(!captures.remark('start')&&greet)captures.santa('start',true)
 mixer.theme('game')
 }
 if(id==='start'||id==='resume')screen('play','<div class="bar"></div>'+house(trip.stage,trip.cleared)+(id==='start'?banner():'')+'<div class="hint"></div>')
}
ui.onclick=e=>{if(mode==='intro'){enterHouse();return}if(mode==='scene'){if(scene.t>1&&(scene.kind!=='cave'||scene.done))endScene();return}const id=e.target.closest('button')?.dataset.go;if(id)action(id)}
window.onkeydown=e=>{
 if(gamepad.open||touch.open)return
 gamepad.keyboard()
 if(e.code==='KeyF'&&!e.repeat&&!e.metaKey&&!e.ctrlKey){action('full');return}
 if(mode==='intro'){if(!e.repeat&&!e.metaKey&&!e.ctrlKey)enterHouse();return}
 if(mode==='scene'){if(!e.repeat&&!e.metaKey&&!e.ctrlKey&&scene.t>1&&(scene.kind!=='cave'||scene.done||e.code==='Escape'))endScene();return}
 if(mode==='shop'){if(e.code==='Escape'){if(!e.repeat){shop=null;action('resume')}}else keys.add(e.code);return}
 if(mode==='settings'&&e.code==='Escape'){if(!e.repeat)action('return');return}
 if(e.code==='Escape'&&mode==='passage')return
 if(e.code==='Escape'&&!e.repeat){action(mode==='play'?'pause':mode==='pause'?'resume':'menu');return}
 if(mode==='passage'){keys.add(e.code);return}
 if(mode!=='play'){
 if(!e.repeat&&e.code==='Enter'&&e.target.tagName!=='BUTTON')ui.querySelector(mode==='title'?'[data-go=story]':'.primary')?.click()
 return
 }
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();if(mode==='play')action('pause')}
function tag(text,x,y,paper=false){
 if(touch.active&&!paper&&text.startsWith('E  '))text='Use  '+text.slice(3)
 if(gamepad.active&&!paper&&text.startsWith('E  '))text='□ / X  '+text.slice(3)
 c.font='bold 8px '+FONT;c.textAlign='center'
 let w=Math.ceil(c.measureText(text).width)+10
 const left=shop?0:cam,up=shop?0:camY
 x=clamp(x,left+w/2+3,left+W-3-w/2);y=clamp(y,up+44,up+322)
 // Small gingerbread labels: brown edge, icing line, cocoa middle. Spoken lines are cream.
 const l=Math.round(x-w/2)
 c.fillStyle='#24120f';c.fillRect(l-3,y-13,w+6,20)
 c.fillStyle='#b8793f';c.fillRect(l-2,y-12,w+4,18)
 c.fillStyle='#fff4d2';c.fillRect(l-1,y-11,w+2,16)
 c.fillStyle=paper?'#fff4d2':'#2a1418';c.fillRect(l,y-10,w,14)
 c.fillStyle='#eef6ff';for(let u=0;u<w+4;u+=7)c.fillRect(l-2+u,y-14+(u/7|0)%2,Math.min(7,w+4-u),3)
 c.fillStyle=paper?'#24152c':'#ffdb79';c.fillText(text,x,y)
}
// What somebody says: a round bubble with a tail that points at them. (x, y) is the top of their head.
function bubble(text,x,y,yell=false){
 c.save();c.font='bold 8px '+FONT;c.textAlign='center'
 const rows=wrap(c,text,118),w=Math.round(Math.max(22,...rows.map(r=>c.measureText(r).width)))+14,h=rows.length*10+8
 const left=shop?0:cam,up=shop?0:camY,tip=clamp(x,left+14,left+W-14),l=Math.round(clamp(x-w/2,left+4,left+W-4-w))
 // Under the counters at the top there is no room, so the bubble hangs below with its tail up.
 const under=y-h-8<up+34,t=Math.round(under?clamp(y+56,up+42,up+H-h-30):Math.min(y-h-8,up+H-h-40)),q=clamp(tip,l+9,l+w-9)
 const shape=(g,color)=>{
  c.fillStyle=color;const a=l-g,b=t-g,u=w+2*g,v=h+2*g
  c.fillRect(a+5,b,u-10,v);c.fillRect(a+3,b+1,u-6,v-2);c.fillRect(a+2,b+2,u-4,v-4);c.fillRect(a+1,b+3,u-2,v-6);c.fillRect(a,b+5,u,v-10)
  for(let i=0;i<7+g;i++){const n=Math.max(1,9+2*g-i*1.5),drift=Math.sign(tip-(l+w/2))*i*.4;c.fillRect(Math.round(q-n/2+drift),under?b-i-1+g:b+v+i-g,Math.ceil(n),1)}
 }
 shape(1.5,'#24152c');shape(0,yell?'#ffe9a8':'#fffaf0')
 c.fillStyle=yell?'#b5152b':'#24152c';rows.forEach((r,i)=>c.fillText(r,l+w/2,t+12+i*10))
 c.restore()
}
function figure(x,y,k,fn){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);fn();c.restore()
}
// A bouncing arrow points through the open boss gate.
function drawWay(t){
 if(run.fight||run.cleared||level.tall)return
 const x=level.arena.x-34+Math.round(Math.sin(t*7)*5)
 for(const [k,g] of [['#24152c',2],['#ffe374',0]]){c.fillStyle=k;c.fillRect(x-26-g,168-g,24+g*2,12+g*2);for(let i=0;i<14+g;i++)c.fillRect(x-2+i,160-g+i,1.5,28+g*2-i*2)}
}
function draw(){
 const {time:t,player:p}=run
 view.x=cam;view.y=camY;c.save();c.translate(-cam,-Math.round(camY*3)/3)
 if(level.ropes){drawAttic(c,run,cam,t);drawProps(c,run)}
 else if(level.fly)drawRooftop(c,run,cam,t)
 else if(level.id==='cellar'){drawCellar(c,Math.round(camY*3)/3,t);drawCellarProps(c,run)}
 else if(level.flights){drawStairs(c,Math.round(camY*3)/3,t);drawClimb(c,run);drawProps(c,run)}
 else if(level.tall){drawChimney(c,Math.round(camY*3)/3,t);drawClimb(c,run);drawProps(c,run)}
 else if(level.ride){drawBathroom(c,run,cam,t);drawProps(c,run)}
 else if(level.beds){drawBedroom(c,run,cam,t);drawProps(c,run);drawBeds(c,run)}
 else if(level.rooms){drawWorkshop(c,run,cam,t);drawProps(c,run)}
 else if(level.jobs){drawKitchen(c,cam,t);drawProps(c,run)}
 else drawRoute(c,cam,t)
 drawObstacles(c,run,cam,W);drawShelves(c,run);drawKevin(c,run,t);drawWay(t);drawDoor(c,run);drawSigns(c,run);drawChecks(c,run,t);drawCookie(c,run,t);drawGate(c,run);drawAmbush(c,run);drawExit(c,run,t)
 // The cellar is dark: the room fades out beyond Santa's circle of light, but every elf and shot stays visible.
 if(level.dark){drawCellarDark(c,run,Math.round(camY*3)/3);drawSigns(c,run);drawDoor(c,run)}
 if(level.ropes){drawAtticDark(c,run,cam,Math.round(camY*3)/3);drawSigns(c,run);drawDoor(c,run);drawRopes(c,run,cam,W)}
 drawTubBack(c,run);drawHazards(c,run)
 for(let e of run.enemies){
 if(e.x<cam-45||e.x>cam+W+45||e.y<camY-20||e.y>camY+H+60)continue
 const yelling=e.stun>1.3&&e.panic
 const talks=!(run.sleep?.look>0)&&(yelling||captures.active&&captures.speaker===e||run.rally&&!e.stun&&e.vy!==undefined&&beat(run.rally)?.[0]==='+'&&run.rally.crowd===e)
 const readyRush=e.rushAt>t
 const still=run.sleep?.look>0||readyRush||e.stun||e.daze>0||e.wind||e.squat||e.slip
 const pilot=e.sky&&!run.sleigh?.landed;if(pilot&&!e.stun)c.save(),c.beginPath(),c.rect(e.x-60,e.y-90,120,84),c.clip()
 figure(e.x,e.y+(e.squat?4:0),1.25,()=>{if(e.squat)c.scale(1.12,.84);elf(c,0,0,e.dx,!still,e.rev||e.charge||e.rushAt?t*2:t,e.carrying&&!(reaching(e)&&!e.stun),e.voice,flap(talks))})
 if(pilot){if(!e.stun)c.restore();drawPlane(c,e,t)}
 if(level.ride&&e.home===244&&!e.hopx&&e.x<level.arena.x-105)drawDuck(c,e,t)
 drawThrow(c,e,t)
 if(level.jobs)drawTell(c,e,t)
 drawShield(c,e,t)
 if(e.daze>0&&!e.stun)for(let i=0;i<4;i++){ // Stars circle a dizzy head.
  const a=t*6+i*Math.PI/2,x=Math.round(e.x+Math.cos(a)*13),y=Math.round(e.y-36+Math.sin(a)*4)
  c.fillStyle='#24152a';c.fillRect(x-3,y-1,7,3);c.fillRect(x-1,y-3,3,7);c.fillStyle='#ffe374';c.fillRect(x-2,y,5,1);c.fillRect(x,y-2,1,5)
 }
 if(e.stun)drawWrap(c,e.x,e.y,e.color,t)
 if(yelling){
  figure(e.x,e.y,1.25,()=>flail(c,0,0,e.dx,t,e.voice))
  if(captures.speaker!==e)bubble(e.panic,e.x+Math.round(Math.sin(t*40)),e.y-44,true)
 }
 if(e.help&&!e.stun){
  // Running there comes first, so the bar waits until the ribbon is being untied.
  if(!e.progress)tag('COMING!',e.x,e.y-46)
  else{
  const x=e.x-19,y=e.y-49
  c.fillStyle='#24152c';c.fillRect(x,y,38,6)
  c.fillStyle='#ffcb4a';c.fillRect(x+1,y+1,36*Math.min(1,e.progress/(e.need||1.5)),4)
  tag('UNTYING!',e.x,e.y-53)
  }
 }
 if(readyRush)tag('RUSH!',e.x,e.y-54)
 else if(e.wind&&e.weapon)tag(e.weapon==='bow'?'JUMP!':'SNOWBALL!',e.x,e.y-65)
 else if(e.carrying)tag(e.handing?(reaching(e)?'STOP THEM! ':'KNOCK KNOCK! ')+Math.ceil(e.flee):e.out?'THIEF! '+Math.ceil(e.flee):'THIEF!',e.handing?e.x-e.out.side*6:e.x,e.y-(e.handing?73:46))
 else if(e.daze>0)tag('DIZZY!',e.x,e.y-52)
 else if(e.slip)tag('WHOOPS!',e.x,e.y-46)
 else if(!yelling&&run.intro?.e===e&&!run.rally&&t<run.intro.until&&captures.speaker!==e)tag(crew[e.voice].name+' · '+(e.weapon==='bow'?'ARCHER':e.weapon==='snow'?'PITCHER':crew[e.voice].job),e.x,e.y-(run.enemies.some(q=>q!==e&&q.carrying&&Math.abs(q.x-e.x)<110&&Math.abs(q.y-e.y)<30)?72:56))
 }
 for(let s of run.shots)if(!s.boom)drawRibbon(c,s,t)
 { const {rect}=paint(c);for(const o of run.booms)o.kind==='snowball'?snow(rect,o.x,o.y,1):o.kind==='gumdrop'?gum(rect,o.x,o.y,o.tint):cane(rect,o.x,o.y,o.spin) }
 // The soot cloud hides the room, but Sooty and his soot stay visible so every shot can be dodged.
 drawDark(c,run)
 drawBoss(c,run)
 if(run.hit&&Math.floor(t*12)%2)c.globalAlpha=.5
 const flying=aloft(run);if(flying)santasRig(c,p.x,p.y,t)
 figure(p.x,p.y-(flying?8:0)+(flying?Math.sin(t*4)*1.5:0),1.32,()=>santa(c,0,0,p.dx,p.dy,!flying&&(p.moving||!p.ground),t,'blaster',flap(captures.santaTalks)))
 if(flying)santasRig(c,p.x,p.y,t,true,true)
 c.globalAlpha=1
 drawPeek(c,run,cam,W,camY,H);drawFlood(c,run,camY);drawTubFront(c,run);drawWater(c,run,cam)
 grab=grab.filter(e=>t-e.start<1.45)
 for(let e of grab){
 const u=(t-e.start)/1.45,x=e.x+(p.x-26*(p.dx<0?-1:1)-e.x)*u,y=e.y+(p.y-21-e.y)*u-57*Math.sin(u*Math.PI)
 if(e.boss){c.save();c.translate(x,y);c.scale(1-u*u,1-u*u);c.translate(-e.boss.x,-e.boss.y);drawBoss(c,{...run,time:t,level,fight:e.boss,bolts:[]});c.restore();drawScoop(c,x,y,u,e.color);continue}
 figure(x,y,1.25*(1-u*u),()=>{elf(c,0,0,e.dx,false,t,false,e.voice,flap(captures.active&&!captures.santaTalks&&!captures.speaker));drawWrap(c,0,0,e.color,t)})
 drawScoop(c,x,y,u,e.color)
 }
 // Kevin's hatch for stolen presents and the window he shouts from go over everything in the room (Manny, 2026-12-20). Only labels and speech sit above them.
 drawKevin(c,run,t,true);drawHatches(c,run,t);drawGrab(c,run,t)
 const target=run.nearElf()
 const b=run.fight
 if(b?.line)bubble(kevinLines[b.line.i],b.x,b.y-b.h-4)
 else if(b&&!run.rally&&shouting(b,t)&&!(captures.subtitle&&captures.speaker===b.wit?.who))bubble(b.demand,b.x,b.y-b.h-4,true)
 const voice=captures.speaker,chant=run.rally&&beat(run.rally)
 for(const o of run.shutting||[])if(o.say&&o.until-t>.3)bubble(o.say,o.hx,o.y-74)
 if(chant&&(voice!==run.rally.who||!captures.subtitle)){
  const all=chant[0]==='+',e=all?run.rally.crowd:run.rally.who
  if(e)bubble(all?chant.slice(1):chant,e.x,all?e.y-44:run.rally.spot.y-26)
 }
 // An elf who was bagged in mid-sentence finishes it from inside the sack.
 const bagged=voice?.boss&&!run.fight||voice?.home!==undefined&&!run.enemies.includes(voice)
 if(captures.subtitle&&bagged)bubble(captures.subtitle,p.x-14*(p.dx||1),p.y-44)
 else if(captures.subtitle)bubble(captures.subtitle,voice?.x??p.x,voice?voice===run.fight?.wit?.who?run.fight.y-run.fight.h-4:voice.y-44:p.y-60)
 if(run.sleep&&(run.sleep.warn>0||run.sleep.look>0))tag(run.sleep.look>0?'FREEZE!':'SHH! GET READY TO FREEZE',p.x+(run.sleep.look>0?0:Math.round(Math.sin(t*40))),p.y-68)
 else if(run.nearBoss()){if(!voice?.boss&&!b.line)tag('E  BAG THE BOSS',p.x,p.y-68)} // The bar below says it too, so the label waits for his last words.
 else if(target)tag('AUTO-BAG',p.x,p.y-68)
 else if(run.nearShop())tag('E  ENTER SHOP',p.x,p.y-68)
 else if(run.nearDoor()&&!captures.santaTalks)tag('E  OPEN DOOR',p.x,p.y-72)
 else if(t<until&&!captures.subtitle)tag(notice,p.x,p.y-68,true)
 c.restore()
 drawNoise(c,run,H)
}
let lastHud=''
const pic=(name,label)=>'<img class="pic" src="web/art/ui/'+name+'.webp" alt="'+label+'" title="'+label+'">'
const worn={fan:'FAN',magnet:'SACK',boots:'BOOTS',heart:'SCARF',boomerang:'BOOMERANG',snowball:'SNOWBALLS',gumdrop:'GUMDROPS'}
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function hud(){
 const p=run.player
 const here=o=>!level.rooms||roomAt(level,o.x)===roomAt(level,p.x),maze=level.rooms&&!run.fight&&!run.cleared&&roomAt(level,p.x)<level.rooms-1
 const missing=!run.cleared&&run.enemies.find(e=>e.carrying&&here(e))
 const target=run.cleared?level.exit:missing||(run.fight?null:{x:level.tall?p.x:level.arena.x+40,y:level.arena.y})
 const gap=target?target.y-p.y:0
 const guide=target?(level.tall&&Math.abs(gap)>50?gap<0?'▲ ':'▼ ':target.x<p.x-40?'◀ ':target.x>p.x+40?'▶ ':target.y<p.y-37?'▲ ':'▼ ')+(run.cleared?'Next room':missing?missing.out?'Thief getting away! '+Math.ceil(missing.flee):'Stolen gift':stages[trip.stage].boss):''
 const text='<div><span class="health" aria-label="'+run.hp+' hearts">'+'<i>♥</i>'.repeat(run.hp)+'<em>'+'<i>♥</i>'.repeat(Math.max(0,run.max-run.hp))+'</em></span></div><div>'+pic('cookie','Cookies')+'<b>'+trip.cookies+'</b></div><div>'+pic('gift','Gifts')+'<b>'+run.carried+'/9</b></div><div>'+pic('cane','Candy canes')+'<b>'+trip.gear.candy+'</b></div>'+(trip.gear.perks.size?'<div>'+[...trip.gear.perks].map(id=>worn[id]+' <b>'+Math.ceil(trip.gear.clock?.[id]??30)+(['boomerang','snowball','gumdrop'].includes(id)?(touch.active?' Swap':gamepad.active?' △':' Q'):'')+'</b>').join(' ')+'</div>':'')+'<div>'+pic('elf','Elves bagged')+'<b>'+run.bagged+'</b></div><button data-go="pause" aria-label="Pause" title="Pause">'+pic('pause','')+'</button>'
 let bar=ui.firstChild
 if(lastHud!==text||!bar.innerHTML){bar.innerHTML=text;lastHud=text}
 const b=run.fight
 // The house map steps aside when Kevin's hatch is behind it.
 const behind=[...run.enemies.filter(e=>e.out&&e.carrying).map(e=>e.out),...run.shutting||[]].some(o=>o.hx-cam>490&&o.y-camY<150)||run.rally&&run.rally.spot.x-cam>450&&run.rally.spot.y-camY<170
 ui.querySelector('.house').classList.toggle('away',!!(b||behind))
 ui.lastChild.innerHTML=b?b.tied?'<b>Press '+(touch.active?'Use':gamepad.active?'□ / X':'E')+' to bag '+b.name+'</b>':'<b>'+b.name+'</b><progress value="'+b.wrapped+'" max="'+b.max+'"></progress>'+b.tip:run.ambush?'<b>'+run.gang+(run.gang===1?' elf':' elves')+' left to bag</b>':maze&&!missing?'Follow the bear paws':guide
}
// One bad frame must never freeze the night, so the next one is booked first and a mistake is only reported.
let slips=0
// Slow computers draw the game at two thirds of the size, stretched to fit. It changes by itself when most frames come late
// for six seconds, and changes back for good if that did not help, as on a screen that only shows 30 frames a second.
let size=3,beats=[],late=0,before=0,settled=false
function resize(k){
 size=k;c.canvas.width=snap.width=W*k;c.canvas.height=snap.height=H*k;c.canvas.classList.toggle('soft',k<3)
 c.scale(k,k);c.imageSmoothingEnabled=false;slide=0
}
function pace(ms){
 if(settled||document.hidden||mode==='loading'||ms>250){beats=[];return}
 beats.push(ms);const total=beats.reduce((a,b)=>a+b,0)
 if(total<2000)return
 const middle=beats.sort((a,b)=>a-b)[beats.length>>1];beats=[]
 if(size<3){settled=true;if(middle>before*.85)resize(3);return}
 late=middle>21?late+1:0
 if(late>2){before=middle;resize(2)}
}
function frame(now){
 requestAnimationFrame(frame)
 try{step(now)}catch(e){if(slips++<5)console.error(e);for(let i=0;i<40;i++)c.restore();c.globalAlpha=1}
}
function step(now){
 const flyingNow=mode==='play'&&aloft(run)
 const base=touch.open?keys:gamepad.poll(now,mode,flyingNow,keys)
 const inputs=touch.poll(mode,run,flyingNow,base)
 const dt=Math.min(.05,(now-last)/1000);pace(now-last);last=now
 if(mode==='loading')return
 if(intro){
 if(intro.update(dt))enterHouse()
 else intro.draw(c,speech(),touch.mobile)
 }else if(scene){
 if(scene.kind==='cave'){
  caveStep(dt);const now=scene.lines[scene.at]
  drawCave(c,scene.t,{why:scene.why,promises:scene.lines.slice(1,scene.at+1).map(l=>l.demand),words:scene.done?'':now?.text,talk:!scene.done&&scene.at>=0&&scene.until===1e9,done:scene.done})
 }else if(scene.kind==='ending'){scene.t+=dt;scene.show.update(dt);scene.show.draw(c,!!captures.active)
 }else{scene.t+=dt;drawBagged(c,scene.t,scene)}
 }else if(!run){
 winter(c,now)
 }else{
 if(mode==='shop'){
  const got=shop.update(dt,inputs)
  if(got==='leave'){shop=null;action('resume')}
  else if(got){if(got==='cookie')trip.cookies++;if(got==='gift')run.winBack();if(got==='boots'&&run.player.ground)run.player.jumps=run.jumps;if(got==='heart'){run.max++;run.hp=hearts=run.max}if(['boomerang','snowball','gumdrop'].includes(got)){trip.gear.weapon=got;}if(trip.gear.clock)delete trip.gear.clock[got];mixer.play('coin')}
  if(shop){ui.firstChild.innerHTML='<div>'+pic('cookie','Cookies')+'<b>'+trip.cookies+'</b></div><div>MRS. CLAUS’S CUPBOARD</div><div>'+pic('cane','Candy canes')+'<b>'+trip.gear.candy+'</b></div>';ui.lastChild.textContent=touch.active?'Slide to browse · Tap Buy or Exit':gamepad.active?'Left stick Browse · □ / X Buy · ○ / B Leave':'A/D Browse · E Buy · Items last 30 seconds · Esc Leave'}
 }
 if(mode==='play'){
 run.update(dt,inputs);heckle();quip();gloat()
 const p=run.player
 if(p.moving)facing=p.facing
 const end=p.x>level.arena.x-40&&level.end||level.width
 let low=0,high=Math.max(0,end-W)
 if(level.tall)low=high=(480-W)/2
 else if(run.fight||run.cleared)low=high=level.arena.x
 else if(run.ride)low=high=cam=rideView(run)
 else if(aloft(run))low=high=cam=skyView(run)
 else if(run.sleigh)low=level.fly.to
 else if(run.ambush)low=high=bounds(run.ambush)[0]
 else if(level.rooms&&p.x<level.width)low=high=roomAt(level,p.x)*640
 const dest=clamp(p.x-W/2+facing*70,low,high),ease=1-Math.exp(-(run.fight||run.ambush?3:6)*dt)
 cam+=(dest-cam)*ease
 if(!run.fight&&!run.cleared&&!run.ambush)cam=clamp(cam,clamp(p.x-W+110,low,high),clamp(p.x-110,low,high))
 if(level.rooms&&p.x<level.width&&!run.fight&&!run.cleared&&Math.abs(cam-dest)>640)cam=dest
 // Tall levels follow Santa up and down, keeping more room above him.
 if(level.tall){
  const y=clamp(p.y-228,level.top,CEILING)
  camY=clamp(camY+(y-camY)*(1-Math.exp(-5*dt)),clamp(p.y-312,level.top,CEILING),clamp(p.y-100,level.top,CEILING))
 }
 if(run.hp<hearts&&!run.rally)captures.santa('hurt')
 hearts=run.hp
 if(mode==='play')hud()
 if(run.status!=='play')finish()
 }
 if(mode==='passage'){
  const done=passage.update(dt,inputs)
  if(passage.foot){passage.foot=false;mixer.play('snow')}
  if(done){arrive();if(mode==='loading')return}
 }
 const ease=1-slide*slide*(3-2*slide);c.save()
 if(slide>0)slideUp?c.translate(0,-Math.round((1-ease)*H)):c.translate(Math.round((1-ease)*W)*(slideBack?-1:1),0)
 if(mode==='shop')shop.draw(c,tag)
 else if(mode==='passage')passage.draw(c)
 else draw()
 c.restore()
 if(slide>0){slideUp?c.drawImage(snap,0,Math.round(ease*H),W,H):c.drawImage(snap,-Math.round(ease*W)*(slideBack?-1:1),0,W,H);slide=Math.max(0,slide-dt/.6)}
 }
}
let lastVolume=mixer.options.music||30
mixer.init()
if(mixer.ctx){
 mixer.ctx.onstatechange=musicIcon
 // Autoplay may be suspended until the first user gesture.
 const unlock=e=>{
  // Any key or click wakes the sound again, in any screen. Browsers can suspend it on load, after full screen or after the tab sleeps.
  if(!e.target.closest?.('[data-go=theme]')&&mixer.ctx.state!=='running'&&mixer.ctx.state!=='closed')mixer.ctx.resume()
 }
 for(const type of ['pointerdown','click','keydown'])window.addEventListener(type,unlock,true)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.userActivation?.hasBeenActive&&mixer.ctx.state!=='running')mixer.ctx.resume()})
}
menu();requestAnimationFrame(frame)
// The voices follow the pictures, so they are ready before the first click.
addEventListener('load',()=>setTimeout(()=>captures.load(),600))
