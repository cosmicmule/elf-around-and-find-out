import {drawHazards,drawThrow} from './hazards.js'
import {Captures} from './elf-lines.js'
import {Runner} from './runner.js'
import {drawRoute} from './route.js'
import {drawRibbon,drawWrap,drawScoop} from './ribbons.js'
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
let run,mode,cam=0,last=performance.now(),grab=[],facing=1,notice='',until=0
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
 <div class="row menuSpace"><button data-go="help">Controls</button><button class="primary" data-go="start">▶ Ribbon Run</button><button data-go="theme">♫ Theme</button></div></section>`)
}
function info(paused){
 screen(paused?'pause':'help',`<section class="panel"><h1>${paused?'Delivery paused':'Ribbon Run'}</h1>
 <p>Take nine gifts to three trees. Watch out for pickpockets!</p>
 <div class="rule"><b>A / D</b>Run left or right</div>
 <div class="rule"><b>W or Space</b>Jump twice to reach the high shelves</div>
 <div class="rule"><b>S · Shift</b>Drop through a shelf · Dash</div>
 <div class="rule"><b>Arrow keys</b>Wrap elves with ribbons</div>
 <div class="rule"><b>E</b>Bag a wrapped elf or deliver at a tree</div>
 <p class="small">Jump over toys. Shoot baubles with ribbons. Bag three elves to heal.</p>
 <div class="row"><button data-go="menu">Title</button><button class="primary" data-go="${paused?'resume':'start'}">${paused?'Resume':'Start'}</button></div></section>`)
}
function event(sound,e){
 if(['taunt','swarm','rescue'].includes(sound)){
  captures.say(sound,e)
  if(sound==='swarm'){notice='ELF SWARM!';until=run.time+1.3}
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
 if(id==='start'){
 captures.reset();run=new Runner(event);grab=[];cam=0;until=0;facing=1
 mixer.theme('game')
 }
 if(id==='start'||id==='resume')screen('play','<div class="bar"></div><div class="hint"></div>')
}
ui.onclick=e=>{const id=e.target.closest('button')?.dataset.go;if(id)action(id)}
window.onkeydown=e=>{
 if(e.code==='Escape'&&!e.repeat){action(mode==='play'?'pause':mode==='pause'?'resume':'menu');return}
 if(mode!=='play'){
 if(!e.repeat&&e.code==='Enter'&&e.target.tagName!=='BUTTON')action(mode==='pause'?'resume':'start')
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
 x=clamp(x,cam+w/2+3,cam+477-w/2);y=clamp(y,41,231)
 c.fillStyle='#24152c';c.fillRect(x-w/2-1,y-11,w+2,16)
 c.fillStyle=paper?'#fff4d2':'#24152c';c.fillRect(x-w/2,y-10,w,14)
 c.fillStyle=paper?'#24152c':'#ffdb79';c.fillText(text,x,y)
}
function figure(x,y,k,fn){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);fn();c.restore()
}
function draw(){
 const {time:t,player:p}=run
 c.save();c.translate(-cam,0)
 drawRoute(c,cam,t,run.trees)
 drawHazards(c,run)
 for(let item of run.items){
 figure(item.x,item.y,1.45,()=>gift(c,0,0))
 tag('GIFT',item.x,item.y-26)
 }
 for(let e of run.enemies){
 if(e.x<cam-45||e.x>cam+525)continue
 figure(e.x,e.y,1.25,()=>elf(c,0,0,e.dx,!e.stun&&!e.wind,t,e.carrying,e.voice))
 drawThrow(c,e,t)
 if(e.stun)drawWrap(c,e.x,e.y,e.color,t)
 if(e.help&&!e.stun){
  const x=e.x-19,y=e.y-49
  c.fillStyle='#24152c';c.fillRect(x,y,38,6)
  c.fillStyle='#ffcb4a';c.fillRect(x+1,y+1,36*e.progress/.88,4)
  tag('UNTYING!',e.x,e.y-53)
 }else if(e.flank&&e.go>t&&!e.stun)tag('!',e.x,e.y-46)
 if(e.carrying)tag('THIEF!',e.x,e.y-46)
 }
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
 const target=missing||run.trees.find(t=>t.count<3)
 const guide=target?(target.x<p.x-40?'◀ ':target.x>p.x+40?'▶ ':target.y<p.y-37?'▲ ':'▼ ')+(missing?'Gift':'Tree'):''
 const text='<div><span class="health">'+'♥'.repeat(run.hp)+'</span></div><div>SACK <b>'+run.carried+'</b></div><div>ELVES <b>'+run.bagged+'</b></div><div><b>'+run.delivered+'/9</b> DELIVERED</div><button data-go="pause">Ⅱ</button>'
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
 const dest=clamp(p.x-240+facing*63,0,1920)
 cam=clamp(cam+(dest-cam)*(1-Math.exp(-6*dt)),Math.max(0,p.x-389),Math.min(1920,Math.max(0,p.x-91)))
 hud()
 if(run.status!=='play'){
 mixer.theme('title')
 screen('end','<section class="panel"><h1>'+(run.status==='won'?'Christmas saved!':'Out of cookies!')+'</h1><p>'+run.delivered+' gifts delivered · '+run.bagged+' elves sent to North Pole jail</p><div class="row"><button data-go="menu">Title</button><button class="primary" data-go="start">Play again</button></div></section>')
 }
 }
 draw()
 }
 requestAnimationFrame(frame)
}
menu();requestAnimationFrame(frame)
