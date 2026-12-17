import {drawHazards,drawThrow} from './hazards.js'
import {Captures} from './elf-lines.js'
import {Runner} from './runner.js'
import {drawRoute} from './route.js'
import {drawRibbon,drawWrap,drawScoop} from './ribbons.js'
import {kitchen,parlor,chimney} from './levels.js'
import {drawKitchen,drawProps,drawTell} from './kitchen.js'
import {drawChimney,drawClimb} from './chimney.js'
import {crew} from './jobs.js'
import {santa,elf,gift} from './sprites.js'
import {Mixer} from './audio.js'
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
const keys=new Set()
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
function screen(id,content){
 keys.clear();mode=id;ui.innerHTML=content;ui.className=id==='play'?'hud':id==='title'?'':'dim'
}
function menu(){
 run=null;captures.reset();mixer.theme('title')
 screen('title',`<section class="story"><h1>Season’s Beatings</h1>
 <div>’Twas the night before Christmas, and down in the hall,<br>
 Nine gifts for three trees… and the elves want them all!</div>
 <div class="row"><button class="primary" data-go="parlor">▶ Ribbon Run</button><button class="primary" data-go="kitchen">▶ Kitchen Caper</button><button class="primary" data-go="chimney">▲ Chimney Climb</button></div>
 <div class="row small"><button data-go="help">Controls</button><button data-go="theme">♫ Theme</button></div></section>`)
}
function brief(){
 const cards=[
  ['Kevin','Sprints at you. He slips on icing.'],['Pip','Throws ornaments all day. Shoot them down.'],
  ['Squeaks','Bounces between shelves and lobs ornaments.'],['Holly','Calls swarms. Tie her first.'],
  ['Ivy','Unties her friends in a flash.'],['Noel','Lobs ornaments and leaves pink fake gifts.']
 ].map(([n,d])=>`<div class="rule"><b>${n}</b>${d}</div>`).join('')
 screen('brief',`<section class="panel"><h1>${level.name}</h1><p>Deliver nine gifts and bag one of each elf.</p>${cards}
 <p class="small">${level.tall?'Climb from the hearth to the roof. Jump into warm air to float up. Ride the baskets. Watch for falling snow.':'Icing is slippery. Knock a tied elf along it to bowl over the others. Steaming pots launch Santa.'}</p>
 <div class="row"><button data-go="menu">Title</button><button class="primary" data-go="start">Start</button></div></section>`)
}
function info(paused){
 screen(paused?'pause':'help',`<section class="panel"><h1>${paused?'Delivery paused':'How to play'}</h1>
 <p>Take nine gifts to three trees. Watch out for pickpockets!</p>
 <div class="rule"><b>A / D</b>Run left or right</div>
 <div class="rule"><b>W or Space</b>Jump twice to reach the high shelves</div>
 <div class="rule"><b>S · Shift</b>Drop through a shelf · Dash</div>
 <div class="rule"><b>Arrow keys</b>Wrap elves with ribbons</div>
 <div class="rule"><b>E</b>Bag a wrapped elf or deliver at a tree</div>
 <p class="small">Jump over toys. Shoot baubles with ribbons. Bag three elves to heal.</p>
 <div class="row"><button data-go="menu">Title</button><button class="primary" data-go="${paused?'resume':'parlor'}">${paused?'Resume':'Start'}</button></div></section>`)
}
function event(sound,e){
 if(['taunt','swarm','rescue'].includes(sound)){
  captures.say(sound,e)
  if(sound==='swarm')captures.santa('swarm',true)
  if(sound==='swarm'){notice=level.jobs?'HOLLY IS CALLING A SWARM!':'ELF SWARM!';until=run.time+1.3}
  return
 }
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
function action(id){
 mixer.init();captures.load();mixer.ctx?.resume()
 if(id==='theme'){mixer.theme('title');ui.querySelector('[data-go=theme]').textContent='♫ Playing'}
 if(id==='menu')menu()
 if(id==='help')info(false)
 if(id==='pause'){info(true);mixer.ctx?.suspend()}
 if(id==='kitchen'||id==='chimney'){level=levels[id];brief();return}
 if(id==='parlor'){level=parlor;id='start'}
 if(id==='start'){
 captures.reset();run=new Runner(event,level);grab=[];cam=camY=0;until=0;facing=1;hearts=run.hp
 captures.santa('start',true)
 mixer.theme('game')
 }
 if(id==='start'||id==='resume')screen('play','<div class="bar"></div><div class="hint"></div>')
}
ui.onclick=e=>{const id=e.target.closest('button')?.dataset.go;if(id)action(id)}
window.onkeydown=e=>{
 if(e.code==='Escape'&&!e.repeat){action(mode==='play'?'pause':mode==='pause'?'resume':'menu');return}
 if(mode!=='play'){
 if(!e.repeat&&e.code==='Enter'&&e.target.tagName!=='BUTTON')action(mode==='pause'?'resume':mode==='title'||mode==='help'?'parlor':'start')
 return
 }
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
 keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{if(mode==='play')action('pause')}
function tag(text,x,y,paper=false){
 c.font='bold 8px monospace';c.textAlign='center'
 let w=c.measureText(text).width+10
 x=clamp(x,cam+w/2+3,cam+477-w/2);y=clamp(y,camY+41,camY+231)
 c.fillStyle='#24152c';c.fillRect(x-w/2-1,y-11,w+2,16)
 c.fillStyle=paper?'#fff4d2':'#24152c';c.fillRect(x-w/2,y-10,w,14)
 c.fillStyle=paper?'#24152c':'#ffdb79';c.fillText(text,x,y)
}
function figure(x,y,k,fn){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);fn();c.restore()
}
function draw(){
 const {time:t,player:p}=run
 c.save();c.translate(-cam,-Math.round(camY*3)/3)
 if(level.tall){drawChimney(c,Math.round(camY*3)/3,t,run.trees);drawClimb(c,run);drawProps(c,run)}
 else if(level.jobs){drawKitchen(c,cam,t,run.trees);drawProps(c,run)}
 else drawRoute(c,cam,t,run.trees)
 drawHazards(c,run)
 for(let item of run.items){
 figure(item.x,item.y,1.45,()=>gift(c,0,0))
 if(item.y>camY&&item.y<camY+300)tag('GIFT',item.x,item.y-26)
 }
 for(let e of run.enemies){
 if(e.x<cam-45||e.x>cam+525||e.y<camY-20||e.y>camY+330)continue
 const still=e.stun||e.wind||e.squat||e.call||e.slip
 figure(e.x,e.y+(e.squat?4:0),1.25,()=>{if(e.squat)c.scale(1.12,.84);elf(c,0,0,e.dx,!still,e.rev||e.charge?t*2:t,e.carrying,e.voice)})
 drawThrow(c,e,t)
 if(level.jobs)drawTell(c,e,t)
 if(e.stun)drawWrap(c,e.x,e.y,e.color,t)
 if(e.help&&!e.stun){
  const x=e.x-19,y=e.y-49
  c.fillStyle='#24152c';c.fillRect(x,y,38,6)
  c.fillStyle='#ffcb4a';c.fillRect(x+1,y+1,36*e.progress/.88,4)
  tag('UNTYING!',e.x,e.y-53)
 }else if(e.flank&&e.go>t&&!e.stun)tag('!',e.x,e.y-46)
 if(e.carrying)tag('THIEF!',e.x,e.y-46)
 else if(e.slip)tag('WHOOPS!',e.x,e.y-46)
 else if(run.intro?.e===e&&t<run.intro.until&&captures.speaker!==e)tag(crew[e.voice].name+' · '+crew[e.voice].job,e.x,e.y-56)
 }
 for(const f of run.fakes)if(Math.abs(f.x-run.player.x)<120&&Math.abs(f.y-run.player.y)<90)tag('GIFT?',f.x,f.y-26)
 for(let s of run.shots)drawRibbon(c,s,t)
 if(run.hit&&Math.floor(t*12)%2)c.globalAlpha=.5
 figure(p.x,p.y,1.32,()=>santa(c,0,0,p.dx,p.dy,p.moving||!p.ground,t,'blaster'))
 c.globalAlpha=1
 grab=grab.filter(e=>t-e.start<1.45)
 for(let e of grab){
 const u=(t-e.start)/1.45,x=e.x+(p.x-26*(p.dx<0?-1:1)-e.x)*u,y=e.y+(p.y-21-e.y)*u-57*Math.sin(u*Math.PI)
 figure(x,y,1.25*(1-u*u),()=>{elf(c,0,0,e.dx,false,t,false,e.voice);drawWrap(c,0,0,e.color,t)})
 drawScoop(c,x,y,u,e.color)
 }
 const target=run.nearElf()||run.nearTree()
 const voice=captures.speaker
 if(captures.subtitle)tag(captures.subtitle,voice?.x??p.x,voice?voice.y-81:p.y-91,true)
 if(target)tag(target.stun?'E  BAG ELF':run.carried?'E  DELIVER':'RECOVER GIFTS',p.x,p.y-68)
 else if(t<until&&!captures.subtitle)tag(notice,p.x,p.y-68,true)
 c.restore()
}
let lastHud=''
function hud(){
 const p=run.player
 const missing=run.items[0]||run.enemies.find(e=>e.carrying)
 const tree=run.trees.find(t=>t.count<3),target=missing||tree||run.wanted()
 const gap=target?target.y-p.y:0
 const guide=target?(level.tall&&Math.abs(gap)>50?gap<0?'▲ ':'▼ ':target.x<p.x-40?'◀ ':target.x>p.x+40?'▶ ':target.y<p.y-37?'▲ ':'▼ ')+(missing?'Gift':tree?'Tree':crew[target.voice].name):''
 const text='<div><span class="health">'+'♥'.repeat(run.hp)+'</span></div><div>SACK <b>'+run.carried+'</b></div><div>'+(level.jobs?'CREW <span class="crew">'+crew.map((k,i)=>'<i class="'+(run.caught.has(i)?'got':'')+'">'+k.name[0]+'</i>').join('')+'</span>':'ELVES <b>'+run.bagged+'</b>')+'</div><div><b>'+run.delivered+'/9</b> DELIVERED</div><button data-go="pause">Ⅱ</button>'
 let bar=ui.firstChild
 if(lastHud!==text||!bar.innerHTML){bar.innerHTML=text;lastHud=text}
 ui.lastChild.textContent='A/D Run · Space ×2 Jump · Arrows Wrap · E Bag / Deliver   '+guide
}
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(!run){
 if(roof.complete&&roof.naturalWidth)c.drawImage(roof,0,roof.height*.13,roof.width,roof.height*.87,0,0,480,270)
 c.fillStyle='#fffbda';for(let i=0;i<70;i++)c.fillRect((i*71+Math.sin(i+now/900)*5)%480,(i*109+now*.015)%270,1,1)
 }else{
 if(mode==='play'){
 run.update(dt,keys)
 if(captures.speaker?.stun||captures.speaker&&!run.enemies.includes(captures.speaker))captures.stop()
 const p=run.player
 if(p.moving)facing=p.facing
 const dest=clamp(p.x-240+facing*63,0,level.width-480)
 cam=clamp(cam+(dest-cam)*(1-Math.exp(-6*dt)),Math.max(0,p.x-389),Math.min(level.width-480,Math.max(0,p.x-91)))
 // Tall levels follow Santa up and down, keeping more room above him.
 if(level.tall){
  const y=clamp(p.y-172,level.top,0)
  camY=clamp(camY+(y-camY)*(1-Math.exp(-5*dt)),clamp(p.y-232,level.top,0),clamp(p.y-84,level.top,0))
 }
 if(run.hp<hearts)captures.santa('hurt')
 hearts=run.hp
 hud()
 if(run.status!=='play'){
 if(run.status==='won'){captures.reset();captures.santa('win',true)}
 mixer.theme('title')
 screen('end','<section class="panel"><h1>'+(run.status==='won'?'Christmas saved!':'Out of cookies!')+'</h1><p>'+run.delivered+' gifts delivered · '+run.bagged+' elves sent to North Pole jail'+(run.strikes?' · '+run.strikes+' bowled over':'')+'</p><div class="row"><button data-go="menu">Title</button>'+(run.status==='won'&&level!==chimney?'<button data-go="start">Play again</button><button class="primary" data-go="'+(level===parlor?'kitchen':'chimney')+'">Next: '+(level===parlor?'the kitchen':'the chimney')+' ▶</button>':'<button class="primary" data-go="start">Play again</button>')+'</div></section>')
 }
 }
 draw()
 }
 requestAnimationFrame(frame)
}
menu();requestAnimationFrame(frame)
