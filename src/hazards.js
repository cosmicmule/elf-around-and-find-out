import {surfaceBelow} from './surfaces.js'
import {soak} from './tub.js'
import {noise} from './sleep.js'
// All distances use the same 480 x 270 world units as Runner.
export function toys(){
 return [
  {x:4560,kind:'train',range:80},
  {x:600,kind:'blocks',height:38},
  {x:1460,kind:'blocks',height:38},
  {x:2160,kind:'train',range:65}
 ]
}
// Snow shakes loose as a warning, then falls to the next ledge.
export function dropAt(level,d,t){
 const s=(t+d.offset)/d.period,cycle=Math.floor(s),age=(s-cycle)*d.period-.8
 if(age<0)return {cycle,warn:age>-.75,y:null}
 const y=d.y+210*age*age,end=surfaceBelow(level,d.x,d.y+1).y
 return {cycle,warn:false,y:y<end?y:null}
}
// Below 1 the kettle is blowing. Above 2.7 its lid rattles as a warning.
export function steam(toy,t){return (t+toy.offset)%3.4}
export function trainX(toy,t){return toy.x+toy.range*Math.sin(1.8*t)}
export function blockMovement(g,oldX,oldY){
 const p=g.player
 for(const toy of g.toys){
  if(toy.kind!=='blocks'||Math.abs(p.x-toy.x)>=30)continue
  const top=244-toy.height
  if(p.y<=top)continue
  if(oldY<=top){
   p.y=top;p.vy=0;p.ground=true;p.jumps=g.jumps
  }else p.x=toy.x+(oldX<toy.x?-30:30)
 }
}
export function hurt(g,msg){
 if(g.hit||g.rush||g.status!=='play'||g.sleep?.look>0)return
 noise(g,'ouch')
 g.hit=1.85*g.mode.grace
 g.event('hazard',msg)
 if(--g.hp===0)g.status='lost'
}
export function hazards(g,dt){
 const p=g.player
 for(const toy of g.toys){
  if(toy.kind==='train'&&Math.abs(p.x-trainX(toy,g.time))<24&&p.y>223)hurt(g,toy.skin?'Rolled flat!':'Express delivery!')
  if(toy.kind==='kettle'&&steam(toy,g.time)<1&&Math.abs(p.x-toy.x)<19&&p.y>toy.y-26&&p.y<=toy.y&&p.vy>-200){
   p.vy=-372;p.ground=false;p.jumps=g.jumps-1;g.event('boing')
  }
 }
 for(const d of g.fight?[]:g.level.drops||[]){
  const s=dropAt(g.level,d,g.time)
  if(s.y===null||d.broken===s.cycle)continue
  const shot=g.shots.find(b=>Math.hypot(b.x-d.x,b.y-s.y+10)<17),touch=Math.abs(p.x-d.x)<20&&s.y>p.y-46&&s.y<p.y+16
  if(!shot&&!touch)continue
  d.broken=s.cycle;g.pops.push({x:d.x,y:s.y-9,tint:1,start:g.time})
  if(shot)g.event('snow')
  else hurt(g,({book:'Heavy reading!',frame:'Art attack!',icicle:'An icicle! Ice try!',plate:'Plate on the pate!',coal:'Coal on the noggin!',roll:'Wrapped in loo roll!'})[d.skin]||'Snow on the noggin!')
 }
 g.throwDelay=Math.max(0,g.throwDelay-dt)
 for(const e of g.enemies){
  const distance=Math.abs(e.x-p.x)
  // Pip throws constantly. Squeaks and Noel lob one now and then.
  const jobs=g.level.jobs,pip=e.voice===1||!!e.weapon
  if(jobs&&!e.weapon&&(![1,2,5].includes(e.voice)||e.hopx||e.squat)){e.wind=0;continue}
  if(jobs&&!pip)e.lob=Math.max(0,(e.lob??2)-dt)
  if(e.rushAt||e.help||e.daze>0||e.stun||e.carrying||distance>222){e.wind=0;continue}
  if(!e.wind){
   if(e.weapon&&(e.vy||Math.abs(e.y-p.y)>(e.weapon==='bow'?18:115)))continue
   if(g.throwDelay||jobs&&!pip&&e.lob||distance<75||(!e.weapon&&Math.abs(e.y-p.y)>78))continue
   e.wind=e.weapon?.85:.72;e.aimY=p.y;e.dx=p.x<e.x?-1:1;e.aim=p.x;e.tint=g.tosses++%4
   g.throwDelay=(jobs?g.level.tall?2.3:1.6:p.x<960?2.9:1.8)*g.mode.throws
  }
  e.wind-=dt
  if(e.wind>0)continue
  e.wind=0
  // Lock the target during the warning so a dodge actually works.
  const kind=e.weapon,x=e.x
  if(kind==='bow'){
   g.baubles.push({kind,x:x+e.dx*18,y:e.y-21,vx:e.dx*205,vy:0,gravity:0,tint:0,age:0})
  }else{
   const snow=kind==='snow',flight=snow?1.13:.91,y=e.y-48
   const gravity=snow?535:396,target=snow?e.aimY:p.y
   g.baubles.push({kind,x,y,vx:(e.aim-x)/flight,vy:(target-18-y)/flight-gravity*flight/2,gravity,tint:snow?1:e.tint,age:0,floor:target})
  }
  if(jobs&&!pip)e.lob=5.5
  g.event('dash')
 }
 g.baubles=g.baubles.filter(b=>{
  b.age+=dt
  // Ornaments are bombs: they land, fizz and burst. A ribbon wraps one up before it goes off.
  if(!b.kind){
   if(b.lit===undefined){
    const old=b.y
    b.x+=b.vx*dt;b.vy+=(b.gravity??396)*dt;b.y+=b.vy*dt
    // It only settles on the ledge Santa stood on, never on one it passes over.
    const s=surfaceBelow(g.level,b.x,Math.max(old,(b.floor??old)-1)-1)
    if(soak(g,b,old))return false
    if(b.tub||b.vy>0&&b.y>=s.y){if(!b.tub)b.y=s.y-6;b.lit=BOMB.fuse*(g.mode.fuse??1);b.fuse=b.lit;g.event('dash')}
   }
   const ribbon=g.shots.find(s=>Math.hypot(s.x-b.x,s.y-b.y)<(b.lit===undefined?12:15))
   if(ribbon){g.event('paper');g.pops.push({...b,start:g.time,bow:true});return false}
   const touch=b.lit===undefined&&Math.abs(p.x-b.x)<17&&b.y>p.y-48&&b.y<p.y+3
   if(b.lit!==undefined)b.fuse-=dt
   if(!touch&&(b.lit===undefined||b.fuse>0))return b.age<4&&b.y<floorOf(g)+40
   blast(g,b);return false
  }
  b.x+=b.vx*dt;b.vy+=(b.gravity??396)*dt;b.y+=b.vy*dt
  const touch=Math.abs(p.x-b.x)<17&&b.y>p.y-48&&b.y<p.y+3
  const ribbon=g.shots.find(s=>Math.hypot(s.x-b.x,s.y-b.y)<12)
  if(!touch&&!ribbon&&b.y<241&&b.age<2)return true
  if(touch&&!ribbon)hurt(g,b.kind==='bow'?'Peppermint sting!':b.kind==='snow'?'Snow in my beard!':'Decked by a bauble!')
  if(ribbon)g.event('paper')
  g.pops.push({...b,start:g.time})
  return false
 })
 g.pops=g.pops.filter(b=>g.time-b.start<(b.boom?.5:.32))
}
export const BOMB={fuse:1,radius:36}
export const DAZE=1.4
const floorOf=g=>g.level.tall?g.player.y+300:244
// Everyone inside the ring gets it: Santa loses a heart, elves see stars for a moment. Only Santa's ribbons tie an elf (Manny, 2026-12-20).
function blast(g,b){
 const p=g.player,r=BOMB.radius
 g.pops.push({x:b.x,y:b.y,tint:b.tint,start:g.time,boom:true})
 g.event('thud');noise(g,'bomb')
 if(Math.hypot(p.x-b.x,p.y-20-b.y)<r+14){const before=g.hp;hurt(g,'Ka-boom! Tinsel everywhere!');if(g.hp<before){p.vy=-170;p.ground=false;p.vx=Math.sign(p.x-b.x||1)*120}}
 for(const e of g.enemies)if(!e.stun&&Math.hypot(e.x-b.x,e.y-15-b.y)<r+10&&!e.hopx&&!e.vy){e.daze=DAZE;e.wind=e.rushAt=e.rev=e.charge=e.squat=0}
}
const colors=['#ff3157','#2fe2bc','#ffab18','#d571ff']
function orb(c,x,y,tint){
 c.save();c.translate(Math.round(x),Math.round(y))
 c.fillStyle='#311631';c.fillRect(-3,-10,6,5)
 c.fillStyle='#ffdc6d';c.fillRect(-2,-9,4,4)
 for(const [r,col] of [[7,'#30142d'],[6,colors[tint]]]){
  c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=col;c.fill()
 }
 c.fillStyle='#5b184a88';c.fillRect(-4,3,9,2)
 c.fillStyle='#ffe57f';c.fillRect(-6,0,12,1.5)
 c.fillStyle='white';c.fillRect(-3,-4,3,3)
 c.restore()
}
function snowball(c,x,y){
 c.save();c.translate(Math.round(x),Math.round(y))
 for(const [r,k] of [[8,'#142045'],[7,'#67caff'],[5.5,'#f4ffff']]){
  c.fillStyle=k;c.beginPath();c.arc(0,r===5.5?-1:0,r,0,7);c.fill()
 }
 c.fillStyle='#9bdfff';c.fillRect(-4,0,3,2);c.fillRect(1,-4,2,2)
 c.restore()
}
function dart(c,x,y,dx){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(Math.sign(dx),1)
 c.fillStyle='#321331';c.fillRect(-11,-3,21,6)
 c.fillStyle='#fff7df';c.fillRect(-10,-2,19,4)
 c.fillStyle='#ec2145'
 for(let i=-9;i<8;i+=6){c.fillRect(i,-2,3,2);c.fillRect(i-1,0,3,2)}
 c.fillStyle='#ffd548';c.fillRect(7,-4,3,8);c.fillRect(10,-2,3,4);c.restore()
}
export function drawThrow(c,e,t){
 if(e.weapon){
  if(e.stun||e.carrying||e.help||e.rushAt)return
  const dir=e.dx||1,x=e.x+dir*16,y=e.y-21
  if(e.weapon==='snow'){
   snowball(c,x,e.y-(e.wind?48+Math.sin(t*20):18))
  }else{
   c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
   c.strokeStyle='#fff5c6';c.lineWidth=1.5;c.beginPath();c.moveTo(-3,-14)
   c.lineTo(e.wind?-12:-4,0);c.lineTo(-3,14);c.stroke()
   for(let i=-7;i<=7;i++){
    const u=5-Math.round(i*i*.17)
    c.fillStyle='#341334';c.fillRect(u-1,i*2-1,6,4)
    c.fillStyle=i%2?'#ff2844':'#fff7db';c.fillRect(u,i*2,4,2)
   }
   c.restore()
   if(e.wind)dart(c,x,y,dir)
  }
  return
 }
 if(!e.wind)return
 const x=e.x+e.dx*8,y=e.y-48+Math.sin(t*22)
 orb(c,x,y,e.tint)
 c.fillStyle='#ffde53';c.fillRect(x+10,y-10,3,7);c.fillRect(x+10,y-2,3,3)
}
export function drawHazards(c,g){
 const t=g.time
 for(const toy of g.toys){
  if(toy.skin)continue
  c.save()
  const train=toy.kind==='train'
  c.translate(Math.round(train?trainX(toy,t):toy.x),244)
  function box(x,y,w,h,color){
   c.fillStyle='#28142a';c.fillRect(x-1,y-1,w+2,h+2)
   c.fillStyle=color;c.fillRect(x,y,w,h)
   c.fillStyle='#ffffff66';c.fillRect(x,y,w,1)
  }
  if(train){
   if(Math.cos(t*1.8)<0)c.scale(-1,1)
   box(-21,-11,42,6,'#ed3834');box(-17,-25,15,15,'#da2239')
   box(-20,-28,21,4,'#1c866e');box(-14,-22,9,8,'#ffcb53')
   box(8,-22,5,10,'#222642');box(6,-24,9,4,'#ffb92f')
   box(-1,-18,19,9,'#178378');box(17,-16,4,6,'#fff57c')
   for(const x of [-14,0,13]){
    box(x-4,-8,8,7,'#443350');c.fillStyle='#ffc067';c.fillRect(x-1,-5+Math.sin(t*24),3,2)
   }
   for(let i=0;i<3;i++){
    const f=(i/3+t*1.4)%1
    c.fillStyle='rgba(255,246,230,'+(1-f)+')';c.fillRect(9-f*12,-27-f*13,3+f*4,3+f*4)
   }
  }else{
   for(const [x,y,k,color] of [[-20,-18,'T','#de4040'],[1,-18,'O','#147d93'],[-9,-37,'Y','#269054']]){
    box(x,y,18,17,'#ffce79');box(x+2,y+2,14,13,color)
    c.font='bold 12px Fredoka,sans-serif';c.fillStyle='#fff5bd';c.textAlign='center';c.fillText(k,x+9,y+13)
   }
   if(Math.abs(g.player.x-toy.x)<110&&g.player.y>211){
    c.fillStyle='#fff1b2';c.font='bold 9px Fredoka,sans-serif';c.textAlign='center'
    c.fillRect(-3,-45,6,3);c.fillRect(-1,-48,2,4)
   }
  }
  c.restore()
 }
 for(const b of g.baubles){
  if(!b.kind&&b.lit!==undefined){fizz(c,b,t);continue}
  if(b.kind==='bow')dart(c,b.x,b.y,b.vx)
  else if(b.kind==='snow')snowball(c,b.x,b.y)
  else orb(c,b.x,b.y,b.tint)
 }
 for(const b of g.pops){
  const age=t-b.start
  if(b.boom){boom(c,b,age);continue}
  if(b.bow){bowPop(c,b,age);continue}
  if(b.frost){ // A snowball burst: a white puff and a ring of flakes.
   const k=Math.min(1,age/.32),r=6+k*28
   c.save();c.globalAlpha=1-k*.8;c.fillStyle='#eaf6ff'
   c.beginPath();c.ellipse(b.x,b.y-8,r,r*.55,0,0,7);c.fill()
   c.fillStyle='#a9d8ff';for(let i=0;i<12;i++)c.fillRect(Math.round(b.x+Math.cos(i*.52)*r*1.1),Math.round(b.y-8+Math.sin(i*.52)*r*.7),2,2)
   c.restore();continue
  }
  for(let i=0;i<9;i++){
   c.fillStyle=i%2?'#fff38d':colors[b.tint]
   c.fillRect(b.x+age*85*Math.cos(i*7),b.y+age*85*Math.sin(i*7)+165*age*age,2,2)
  }
 }
}

// A lit ornament sits on the floor with a spitting fuse. The ring shows how far the blast reaches and flashes faster near the end.
function fizz(c,b,t){
 const left=Math.max(0,b.fuse/b.lit),rate=4+18*(1-left),on=Math.sin(t*rate*Math.PI)>0
 c.save()
 c.strokeStyle=on?'#ff3157':'#ffde6d';c.globalAlpha=.55+.35*(1-left);c.lineWidth=1.5
 c.setLineDash([4,3]);c.lineDashOffset=-t*20
 c.beginPath();c.ellipse(b.x,b.y+5,BOMB.radius,BOMB.radius*.28,0,0,7);c.stroke()
 c.globalAlpha=.12+.2*(1-left);c.fillStyle='#ff3157';c.fill()
 c.restore()
 orb(c,b.x+Math.sin(t*60)*(1-left)*1.5,b.y,b.tint)
 // Sparks from the cap.
 for(let i=0;i<4;i++){
  const a=t*17+i*1.7
  c.fillStyle=i%2?'#fff38d':'#ff9d37'
  c.fillRect(b.x+Math.cos(a)*4,b.y-12+Math.sin(a)*3-((t*9+i)%1)*5,1.5,1.5)
 }
}
function boom(c,b,age){
 const k=age/.5,r=BOMB.radius*(.4+.8*k)
 c.save()
 c.globalAlpha=1-k
 c.fillStyle='#ff8a1f';c.beginPath();c.arc(b.x,b.y-4,r*.95*(1-k*.4),0,7);c.fill()
 c.fillStyle='#ffd552';c.beginPath();c.arc(b.x,b.y-4,r*.7*(1-k*.5),0,7);c.fill()
 c.fillStyle='#fffbe6';c.beginPath();c.arc(b.x,b.y-4,r*.4*(1-k),0,7);c.fill()
 c.strokeStyle='#fff3b0';c.lineWidth=2
 for(let i=0;i<10;i++){const a=i*.63+1;c.beginPath();c.moveTo(b.x+Math.cos(a)*r*.6,b.y-4+Math.sin(a)*r*.6);c.lineTo(b.x+Math.cos(a)*r*1.3,b.y-4+Math.sin(a)*r*1.3);c.stroke()}
 c.strokeStyle=colors[b.tint];c.lineWidth=3*(1-k)+1;c.beginPath();c.arc(b.x,b.y-4,r,0,7);c.stroke()
 for(let i=0;i<16;i++){
  const a=i*.39+b.tint
  c.fillStyle=i%2?'#ffe57f':colors[(i+b.tint)%4]
  c.fillRect(b.x+Math.cos(a)*r*1.1,b.y-4+Math.sin(a)*r*.9+60*age*age,2.5,2.5)
 }
 c.restore()
}
// A defused ornament wraps up in a bow.
function bowPop(c,b,age){
 const k=age/.32
 c.save();c.globalAlpha=1-k;c.translate(b.x,b.y-4-k*8)
 c.fillStyle='#ff3157'
 c.beginPath();c.moveTo(0,0);c.lineTo(-8,-5);c.lineTo(-8,5);c.closePath();c.fill()
 c.beginPath();c.moveTo(0,0);c.lineTo(8,-5);c.lineTo(8,5);c.closePath();c.fill()
 c.fillStyle='#ffe57f';c.fillRect(-2,-2,4,4)
 c.restore()
}
