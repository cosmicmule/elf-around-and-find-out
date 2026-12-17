import {drawHazards,drawThrow} from './hazards.js'
import {Captures} from './elf-lines.js'
import {Runner} from './runner.js'
import {drawRoute} from './route.js'
import {drawRibbon,drawWrap,drawScoop} from './ribbons.js'
import {kitchen,parlor,chimney} from './levels.js'
import {drawKitchen,drawProps,drawTell} from './kitchen.js'
import {drawChimney,drawClimb} from './chimney.js'
import {crew,catchable} from './jobs.js'
import {santa,elf,gift,flail,flap} from './sprites.js'
import {Passage,drawExit} from './passage.js'
import {drawRoof} from './roof.js'
import {Mixer} from './audio.js'
import {drawKevin,beat} from './kevin.js'
import {W,H,CEILING} from './view.js'
import {drawBoss,drawGate,shouting} from './boss-art.js'
import {Shop,stock,drawDoor,drawCookie} from './shop.js'
import {stages,house,caveIn} from './stages.js'
const c=document.querySelector('canvas').getContext('2d'), ui=document.querySelector('#ui')
c.scale(3,3);c.imageSmoothingEnabled=false
const roof=new Image()
roof.src='./art/concepts/roof.png'
const mixer=new Mixer({music:30,effects:54,voices:100})
mixer.externalVoices=true
const captures=new Captures(mixer)
mixer.theme('title')
const levels={parlor,kitchen,chimney}
let hearts=5,level=parlor,run,mode,cam=0,camY=0,last=performance.now(),grab=[],facing=1,notice='',until=0
// A journey lasts until the cookies run out. Practice rounds use the same rules for one level.
let trip=null,shop=null,passage=null
// The last picture of one place slides away as the next slides in.
const snap=document.createElement('canvas');snap.width=c.canvas.width;snap.height=c.canvas.height
let slide=0,slideUp=false
function pan(up=false){snap.getContext('2d').drawImage(c.canvas,0,0);slide=1;slideUp=up}
const fresh=(stage,story)=>({stage,story,cookies:3,cleared:new Set(),gear:{candy:0,perks:new Set()}})
const next=()=>stages.findIndex((s,i)=>s.level&&!trip.cleared.has(i))
const keys=new Set()
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
function screen(id,content){
 keys.clear();mode=id;ui.innerHTML=content;ui.className=['play','shop','passage'].includes(id)?'hud':id==='title'?'':'dim'
}
function menu(){
 run=null;trip=null;shop=null;passage=null;slide=0;captures.reset();mixer.theme('title')
 screen('title',`<section class="story"><h1>Season’s Beatings</h1>
 <div>’Twas the night before Christmas, and down in the hall,<br>
 Nine gifts for three trees… and the elves want them all!</div>
 <div class="row"><button class="primary" data-go="story">▶ Start the night</button><button data-go="help">Controls</button><button data-go="theme">♫ Theme</button><button data-go="full">⛶ Full screen</button></div>
 <div class="row small">Practise <button data-go="parlor">Living room</button><button data-go="kitchen">Kitchen</button><button data-go="chimney">Chimney</button></div></section>`)
}
function map(){
 const s=stages[trip.stage]
 screen('map',`<section class="panel mapPanel"><h1>${trip.stage+1} · ${s.room}</h1>${house(trip.stage,trip.cleared,true)}
 <p><b>${s.style}</b> · Boss: <b>${s.boss}</b><br><span class="small">Elf demand: “${s.demand}”</span></p>
 <div class="row"><button data-go="menu">Title</button><span class="lives">🍪 × ${trip.cookies}</span><button class="primary" data-go="enter">Go in ▶</button></div></section>`)
}
// Walk out of one room, through the house and into the next without a break.
function leave(){
 const {kind}=level.exit,held=[...keys]
 trip.cleared.add(trip.stage);trip.stage=next()
 passage=new Passage(kind);pan(kind==='stairs')
 screen('passage',house(trip.stage,trip.cleared));held.forEach(k=>keys.add(k))
}
function arrive(){
 const held=[...keys]
 pan();passage=null;level=levels[stages[trip.stage].level]
 action('start');held.forEach(k=>keys.add(k))
}
const banner=()=>{const s=stages[trip.stage];return '<div class="banner"><b>'+(trip.stage+1)+' · '+s.room+'</b><span>Deliver nine gifts'+(level.jobs?' · Bag one of each elf':'')+'</span></div>'}
function finish(){
 const won=run.status==='won',s=stages[trip.stage]
 if(won&&run.cleared){leave();return}
 mixer.theme('title')
 if(won){
  captures.reset();captures.santa('win',true)
  trip.cleared.add(trip.stage);trip.cookies=Math.min(5,trip.cookies+1)
  const more=trip.story&&next()>=0
  screen('end',`<section class="panel"><h1>${s.boss} is in the sack!</h1><p>${run.bagged} elves bagged${run.strikes?' · '+run.strikes+' bowled over':''}<br>+1 cookie · +10 candy canes</p>
  ${trip.story&&!more?'<p>The rest of the house is still being built. Kevin is waiting on the roof…</p>':'<p class="small">Kevin slipped away through the walls.</p>'}
  <div class="row"><button data-go="menu">Title</button><button class="primary" data-go="${more?'onward':trip.story?'story':'again'}">${more?'Next room ▶':'Play again'}</button></div></section>`)
 }else if(--trip.cookies>0)screen('lost',`<section class="panel"><h1>Cookie lost!</h1><p class="lives">🍪 × ${trip.cookies}</p><p>${run.fight?'Back to the boss.':'Back to your last finished tree.'}</p>
  <div class="row"><button data-go="menu">Title</button><button class="primary" data-go="retry">Try again</button></div></section>`)
 else screen('end',`<section class="panel"><h1>Out of cookies!</h1><p>${trip.story?'Kevin has the megaphone, the sack and a very long list.':run.delivered+' gifts delivered · '+run.bagged+' elves bagged'}</p>
  <div class="row"><button data-go="menu">Title</button><button class="primary" data-go="${trip.story?'demands':'again'}">${trip.story?'Face the elves ▶':'Start over'}</button></div></section>`)
}
// Losing the night means Santa caves in and promises three random demands, one at a time.
let caved=[],spoken=0
function caving(){
 const done=spoken>=caved.length
 screen('caving',`<section class="panel"><h1>Santa caves in</h1><p class="speech">“${spoken?caved[spoken-1].cave:caveIn}”</p>
 <p>${caved.slice(0,spoken).map(s=>'✍ '+s.demand).join('<br>')||'&nbsp;'}</p>
 <div class="row">${done?'<button data-go="menu">Title</button><button class="primary" data-go="story">Try the night again</button>':'<button class="primary" data-go="cave">…</button>'}</div></section>`)
 const now=spoken
 captures.cave(now?stages.indexOf(caved[now-1])+1:0,()=>{
  if(mode==='caving'&&spoken===now&&now<caved.length)setTimeout(()=>{if(mode==='caving'&&spoken===now)action('cave')},450)
 })
}
function brief(){
 const cards=[
  ['Barry','Sprints at you. He slips on icing.'],['Pip','Throws ornaments all day. Shoot them down.'],
  ['Squeaks','Bounces between shelves and lobs ornaments.'],['Holly','Calls swarms. Tie her first.'],
  ['Ivy','Unties her friends in a flash.'],['Noel','Lobs ornaments and leaves pink fake gifts.']
 ].map(([n,d])=>`<div class="rule"><b>${n}</b>${d}</div>`).join('')
 screen('brief',`<section class="panel"><h1>${level.name}</h1><p>Deliver nine gifts and bag one of each elf. Kevin is stirring them up!</p>${cards}
 <p class="small">${level.tall?'Climb from the hearth to the roof. Jump into warm air to float up. Ride the baskets. Watch for falling snow.':'Icing is slippery. Knock a tied elf along it to bowl over the others. Steaming pots launch Santa.'}</p>
 <div class="row"><button data-go="menu">Title</button><button class="primary" data-go="start">Start</button></div></section>`)
}
function info(paused){
 screen(paused?'pause':'help',`<section class="panel"><h1>${paused?'Delivery paused':'How to play'}</h1>
 <p>Deliver nine gifts, then tie up the boss. Cookies are lives!</p>
 <div class="rule"><b>A / D</b>Run left or right</div>
 <div class="rule"><b>W or Space</b>Jump twice to reach the high shelves</div>
 <div class="rule"><b>S · Shift</b>Drop through a shelf · Dash</div>
 <div class="rule"><b>Arrow keys</b>Wrap elves with ribbons</div>
 <div class="rule"><b>F</b>Full screen on or off</div>
 <div class="rule"><b>E</b>Bag an elf, deliver at a tree or enter a shop</div>
 <p class="small">Shoot baubles with ribbons. Bag three elves to heal. Elves and gifts earn candy canes to spend in the red-door shops.</p>
 <div class="row"><button data-go="menu">Title</button><button class="primary" data-go="${paused?'resume':'story'}">${paused?'Resume':'Start'}</button></div></section>`)
}
function event(sound,e){
 if(['taunt','swarm','rescue'].includes(sound)){
  // Kevin holds the floor while he is chanting.
  if(!run?.rally){captures.say(sound,e);if(sound==='swarm')captures.santa('swarm',true)}
  if(sound==='swarm'){notice=level.jobs?'HOLLY IS CALLING A SWARM!':'ELF SWARM!';until=run.time+1.3}
  return
 }
 if(sound==='chant'){captures.kevin(e.i,e.who);return}
 if(run?.rally&&(sound==='theft'||sound==='delivery')){mixer.play(sound);notice=sound==='theft'?'Gift stolen! Wrap the thief!':'Special delivery!';until=run.time+1.7;return}
 if(sound==='megaphone'){mixer.play('boing');return}
 if(sound==='shop'){
  shop=new Shop(trip.gear,stock(trip.gear,trip.cookies));screen('shop','<div class="bar"></div><div class="hint"></div>');lastHud=''
  return
 }
 if(sound==='life'){trip.cookies=Math.min(9,trip.cookies+1);notice='Secret cookie! Extra life!';until=run.time+2;mixer.play('cookie');return}
 if(sound==='ready'){
  mixer.play('level');ui.querySelector('.banner')?.remove()
  ui.insertAdjacentHTML('beforeend','<div class="banner"><b>'+(level.tall?'▲ Boss on the roof! ▲':'Boss gate open! ▶')+'</b><span>'+(level.tall?'Climb to the top to face ':'Run right to face ')+stages[trip.stage].boss+'</span></div>')
  ui.append(ui.querySelector('.hint'))
  return
 }
 if(sound==='boss'){ui.querySelector('.banner')?.remove();mixer.play('theft');return}
 if(sound==='cleared'){
  trip.cookies=Math.min(5,trip.cookies+1);grab.push({x:e.x,y:e.y,dx:1,color:e.color??0,boss:e,start:run.time})
  notice=e.name+' is in the sack! +1 cookie';until=run.time+3;captures.reset();captures.santa('win',true);mixer.play('level');mixer.play('cookie');return
 }
 if(sound==='tied'){notice='Bag the boss!';until=run.time+2;mixer.play('level');return}
 if(sound==='panic'){mixer.play('boing');return}
 if(sound==='freed'){mixer.play('paper');notice='Ribbon undone!';until=run.time+1;return}
 if(sound==='hazard'){notice=e;until=run.time+1.2;mixer.play('snow');return}
 if(sound==='scoop'){
 grab.push({...e,start:run.time})
 captures.scoop(e)
 return
 }
 if(sound==='theft'||sound==='delivery'){
 captures.santa(sound)
 notice=sound==='theft'?'Gift stolen! Wrap the thief!':'Special delivery!'
 until=run.time+1.7
 }
 mixer.play(sound)
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen?.().then(()=>navigator.keyboard?.lock?.(['Escape'])).catch(()=>{})
}
// Browsers may leave full screen on Escape without telling the game, so pause then too.
document.onfullscreenchange=()=>{if(!document.fullscreenElement&&mode==='play'&&!leaving)action('pause');leaving=false}
let leaving=false
function action(id){
 if(id==='full'){leaving=!!document.fullscreenElement;fullscreen();return}
 mixer.init();captures.load();mixer.ctx?.resume()
 if(id==='theme'){mixer.theme('title');ui.querySelector('[data-go=theme]').textContent='♫ Playing'}
 if(id==='menu')menu()
 if(id==='help')info(false)
 if(id==='demands'){caved=[...stages].map(s=>[Math.random(),s]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);spoken=0;caving();return}
 if(id==='cave'){spoken++;caving();return}
 if(id==='pause'){info(true);mixer.ctx?.suspend()}
 if(id==='kitchen'||id==='chimney'){level=levels[id];trip=fresh(stages.findIndex(s=>s.level===id),false);brief();return}
 if(id==='parlor'){level=parlor;trip=fresh(0,false);id='start'}
 if(id==='story'){run=null;trip=fresh(0,true);map();return}
 if(id==='onward'){run=null;trip.stage=next();map();return}
 if(id==='enter'){level=levels[stages[trip.stage].level];id='start'}
 if(id==='again'){trip=fresh(trip.stage,false);id='start'}
 if(id==='retry'){run.revive();hearts=run.hp;mixer.theme('game');id='resume'}
 if(id==='start'){
 captures.reset();run=new Runner(event,level,trip.gear);run.linked=trip.story&&stages.some((s,i)=>s.level&&i!==trip.stage&&!trip.cleared.has(i));grab=[];cam=level.tall?(480-W)/2:0;camY=CEILING;lastHud='';until=0;facing=1;hearts=run.hp
 run.quiet=()=>!captures.active&&!captures.waiting.length
 captures.santa('start',true)
 mixer.theme('game')
 }
 if(id==='start'||id==='resume')screen('play','<div class="bar"></div>'+house(trip.stage,trip.cleared)+(id==='start'?banner():'')+'<div class="hint"></div>')
}
ui.onclick=e=>{const id=e.target.closest('button')?.dataset.go;if(id)action(id)}
window.onkeydown=e=>{
 if(e.code==='KeyF'&&!e.repeat&&!e.metaKey&&!e.ctrlKey){action('full');return}
 if(mode==='shop'){if(e.code==='Escape'){if(!e.repeat){shop=null;action('resume')}}else keys.add(e.code);return}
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
window.onblur=()=>{if(mode==='play')action('pause')}
function tag(text,x,y,paper=false){
 c.font='bold 9px monospace';c.textAlign='center'
 let w=c.measureText(text).width+10
 const left=shop?0:cam,up=shop?0:camY
 x=clamp(x,left+w/2+3,left+W-3-w/2);y=clamp(y,up+44,up+322)
 c.fillStyle='#24152c';c.fillRect(x-w/2-1,y-11,w+2,16)
 c.fillStyle=paper?'#fff4d2':'#24152c';c.fillRect(x-w/2,y-10,w,14)
 c.fillStyle=paper?'#24152c':'#ffdb79';c.fillText(text,x,y)
}
function figure(x,y,k,fn){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);fn();c.restore()
}
// A bouncing arrow points through the open boss gate.
function drawWay(t){
 if(!run.ready||run.fight||run.cleared||level.tall)return
 const x=level.arena.x-34+Math.round(Math.sin(t*7)*5)
 for(const [k,g] of [['#24152c',2],['#ffe374',0]]){c.fillStyle=k;c.fillRect(x-26-g,168-g,24+g*2,12+g*2);for(let i=0;i<14+g;i++)c.fillRect(x-2+i,160-g+i,1.5,28+g*2-i*2)}
}
function draw(){
 const {time:t,player:p}=run
 c.save();c.translate(-cam,-Math.round(camY*3)/3)
 if(level.tall){drawChimney(c,Math.round(camY*3)/3,t,run.trees);drawClimb(c,run);drawProps(c,run)}
 else if(level.jobs){drawKitchen(c,cam,t,run.trees);drawProps(c,run)}
 else drawRoute(c,cam,t,run.trees)
 drawKevin(c,run,t);drawWay(t);drawDoor(c,run);drawCookie(c,run,t);drawGate(c,run);drawExit(c,run,t)
 drawHazards(c,run)
 for(let item of run.items){
 figure(item.x,item.y,1.45,()=>gift(c,0,0))
 if(item.y>camY&&item.y<camY+H)tag('GIFT',item.x,item.y-26)
 }
 for(let e of run.enemies){
 if(e.x<cam-45||e.x>cam+W+45||e.y<camY-20||e.y>camY+H+60)continue
 const yelling=e.stun>1.3&&e.panic
 const talks=yelling||captures.active&&captures.speaker===e||run.rally&&!e.stun&&e.vy!==undefined&&beat(run.rally)?.[0]==='+'&&Math.abs(e.x-run.rally.spot.x)<300&&Math.abs(e.y-run.rally.spot.y)<290
 const still=e.stun||e.wind||e.squat||e.call||e.slip
 figure(e.x,e.y+(e.squat?4:0),1.25,()=>{if(e.squat)c.scale(1.12,.84);elf(c,0,0,e.dx,!still,e.rev||e.charge?t*2:t,e.carrying,e.voice,flap(talks))})
 drawThrow(c,e,t)
 if(level.jobs)drawTell(c,e,t)
 if(e.stun)drawWrap(c,e.x,e.y,e.color,t)
 if(yelling){
  figure(e.x,e.y,1.25,()=>flail(c,0,0,e.dx,t,e.voice))
  if(captures.speaker!==e)tag(e.panic,e.x+Math.round(Math.sin(t*40)),e.y-58,true)
 }
 if(e.help&&!e.stun){
  const x=e.x-19,y=e.y-49
  c.fillStyle='#24152c';c.fillRect(x,y,38,6)
  c.fillStyle='#ffcb4a';c.fillRect(x+1,y+1,36*e.progress/.88,4)
  tag('UNTYING!',e.x,e.y-53)
 }else if(e.flank&&e.go>t&&!e.stun)tag('!',e.x,e.y-46)
 if(e.carrying)tag('THIEF!',e.x,e.y-46)
 else if(e.slip)tag('WHOOPS!',e.x,e.y-46)
 else if(!yelling&&run.intro?.e===e&&t<run.intro.until&&captures.speaker!==e)tag(crew[e.voice].name+' · '+crew[e.voice].job,e.x,e.y-56)
 }
 for(const f of run.fakes)if(Math.abs(f.x-run.player.x)<120&&Math.abs(f.y-run.player.y)<90)tag('GIFT?',f.x,f.y-26)
 for(let s of run.shots)drawRibbon(c,s,t)
 drawBoss(c,run)
 if(run.hit&&Math.floor(t*12)%2)c.globalAlpha=.5
 figure(p.x,p.y,1.32,()=>santa(c,0,0,p.dx,p.dy,p.moving||!p.ground,t,'blaster',flap(captures.santaTalks)))
 c.globalAlpha=1
 grab=grab.filter(e=>t-e.start<1.45)
 for(let e of grab){
 const u=(t-e.start)/1.45,x=e.x+(p.x-26*(p.dx<0?-1:1)-e.x)*u,y=e.y+(p.y-21-e.y)*u-57*Math.sin(u*Math.PI)
 if(e.boss){c.save();c.translate(x,y);c.scale(1-u*u,1-u*u);c.translate(-e.boss.x,-e.boss.y);drawBoss(c,{...run,time:t,level,fight:e.boss,bolts:[]});c.restore();drawScoop(c,x,y,u,e.color);continue}
 figure(x,y,1.25*(1-u*u),()=>{elf(c,0,0,e.dx,false,t,false,e.voice,flap(captures.active&&!captures.santaTalks&&!captures.speaker));drawWrap(c,0,0,e.color,t)})
 drawScoop(c,x,y,u,e.color)
 }
 const target=run.nearElf()||run.nearTree()
 const b=run.fight
 if(b&&shouting(b,t))tag(b.demand,b.x,b.y-b.h-18)
 const voice=captures.speaker,chant=run.rally&&beat(run.rally)
 if(chant&&(voice!==run.rally.who||!captures.subtitle)){
  const all=chant[0]==='+',e=all?run.rally.crowd:run.rally.who
  if(e)tag(all?chant.slice(1):'KEVIN: '+chant,e.x,all?e.y-62:e.y-5,!all)
 }
 if(captures.subtitle)tag(captures.subtitle,voice?.x??p.x,voice?voice.y-81:p.y-91,true)
 if(run.nearBoss())tag('E  BAG THE BOSS',p.x,p.y-68)
 else if(target)tag(target.stun?'E  BAG ELF':run.carried?'E  DELIVER':'RECOVER GIFTS',p.x,p.y-68)
 else if(level.boss&&!run.ready&&!run.cleared&&(level.tall?p.y<=level.arena.y+2:p.x>level.arena.x-130&&p.y>200)){
  tag(level.tall?'SOOTY IS HIDING!':'BOSS GATE LOCKED',p.x,p.y-84);tag(remaining(),p.x,p.y-66,true)
 }
 else if(run.nearShop())tag('E  ENTER SHOP',p.x,p.y-68)
 else if(t<until&&!captures.subtitle)tag(notice,p.x,p.y-68,true)
 c.restore()
}
// What still has to be done before the boss will appear.
function remaining(){
 const gifts=9-run.delivered,left=level.jobs?catchable.filter(i=>!run.caught.has(i)).map(i=>crew[i].name):[]
 return [gifts?gifts+(gifts>1?' GIFTS':' GIFT')+' TO DELIVER':'',left.length?'BAG '+left.join(', '):''].filter(Boolean).join(' · ')
}
let lastHud=''
function hud(){
 const p=run.player
 const missing=!run.cleared&&run.items[0]||run.enemies.find(e=>e.carrying)
 const tree=run.trees.find(t=>t.count<3),target=run.cleared?{exit:true,...level.exit}:missing||tree||run.wanted()||(run.ready&&!run.fight?{boss:true,x:level.tall?p.x:level.arena.x+40,y:level.arena.y}:null)
 const gap=target?target.y-p.y:0
 const guide=target?(level.tall&&Math.abs(gap)>50?gap<0?'▲ ':'▼ ':target.x<p.x-40?'◀ ':target.x>p.x+40?'▶ ':target.y<p.y-37?'▲ ':'▼ ')+(missing?'Gift':tree?'Tree':target.exit?'Next room':target.boss?'Boss':crew[target.voice].name):''
 const text='<div><span class="health">'+'♥'.repeat(run.hp)+'<em>'+'♥'.repeat(Math.max(0,run.max-run.hp))+'</em></span></div><div>🍪 <b>'+trip.cookies+'</b></div><div><span class="cane">CANDY</span> <b>'+trip.gear.candy+'</b></div><div>SACK <b>'+run.carried+'</b></div><div>'+(level.jobs?'CREW <span class="crew">'+catchable.map(i=>'<i class="'+(run.caught.has(i)?'got':'')+'">'+crew[i].name[0]+'</i>').join('')+'</span>':'ELVES <b>'+run.bagged+'</b>')+'</div><div><b>'+run.delivered+'/9</b> DELIVERED</div><button data-go="pause">Ⅱ</button>'
 let bar=ui.firstChild
 if(lastHud!==text||!bar.innerHTML){bar.innerHTML=text;lastHud=text}
 const b=run.fight
 ui.querySelector('.house').classList.toggle('away',!!b)
 ui.lastChild.innerHTML=b?b.tied?'<b>Press E to bag '+b.name+'</b>':'<b>'+b.name+'</b><progress value="'+b.wrapped+'" max="'+b.max+'"></progress>'+b.tip:'A/D Run · Space ×2 Jump · Arrows Wrap · E Bag / Deliver   '+guide
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(!run){
 if(roof.complete&&roof.naturalWidth)drawRoof(c,roof,now)
 c.fillStyle='#fffbda';for(let i=0;i<70;i++)c.fillRect((i*71+Math.sin(i+now/900)*5)%W,(i*109+now*.015)%H,1,1)
 }else{
 if(mode==='shop'){
  const got=shop.update(dt,keys)
  if(got==='leave'){shop=null;action('resume')}
  else if(got){if(got==='cookie')trip.cookies++;if(got==='heart'){run.max++;run.hp++;hearts=run.hp}mixer.play('coin')}
  if(shop){ui.firstChild.innerHTML='<div>🍪 <b>'+trip.cookies+'</b></div><div>MRS. CLAUS’S CUPBOARD</div><div><span class="cane">CANDY</span> <b>'+trip.gear.candy+'</b></div>';ui.lastChild.textContent='A/D Walk · E Buy or leave'}
 }
 if(mode==='play'){
 run.update(dt,keys)
 if(captures.speaker?.stun||captures.speaker&&!run.enemies.includes(captures.speaker)&&captures.speaker.voice)captures.stop()
 const p=run.player
 if(p.moving)facing=p.facing
 const end=run.ready&&level.end||level.width
 let low=0,high=Math.max(0,end-W)
 if(level.tall)low=high=(480-W)/2
 else if(run.fight||run.cleared)low=high=level.arena.x
 const dest=clamp(p.x-W/2+facing*70,low,high),ease=1-Math.exp(-(run.fight?3:6)*dt)
 cam+=(dest-cam)*ease
 if(!run.fight&&!run.cleared)cam=clamp(cam,clamp(p.x-W+110,low,high),clamp(p.x-110,low,high))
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
  const done=passage.update(dt,keys)
  if(passage.foot){passage.foot=false;mixer.play('snow')}
  if(done)arrive()
 }
 const ease=1-slide*slide*(3-2*slide);c.save()
 if(slide>0)slideUp?c.translate(0,-Math.round((1-ease)*H)):c.translate(Math.round((1-ease)*W),0)
 if(mode==='shop')shop.draw(c,tag)
 else if(mode==='passage')passage.draw(c)
 else draw()
 c.restore()
 if(slide>0){slideUp?c.drawImage(snap,0,Math.round(ease*H),W,H):c.drawImage(snap,-Math.round(ease*W),0,W,H);slide=Math.max(0,slide-dt/.6)}
 }
 requestAnimationFrame(frame)
}
menu();requestAnimationFrame(frame)
