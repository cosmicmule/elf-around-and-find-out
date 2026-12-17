import {surfaceBelow} from './surfaces.js'
// All distances use the same 480 x 270 world units as Runner.
export function toys(){
 return [
  {x:2925,kind:'blocks',height:38},
  {x:3190,kind:'train',range:90},
  {x:4560,kind:'train',range:80},
  {x:600,kind:'blocks',height:38},
  {x:843,kind:'train',range:79},
  {x:1460,kind:'blocks',height:38},
  {x:1692,kind:'train',range:110},
  {x:1986,kind:'blocks',height:38},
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
   p.y=top;p.vy=0;p.ground=true;p.jumps=2
  }else p.x=toy.x+(oldX<toy.x?-30:30)
 }
}
export function hurt(g,msg){
 if(g.hit||g.rush||g.status!=='play')return
 g.hit=1.85
 g.event('hazard',msg)
 if(--g.hp===0)g.status='lost'
}
export function hazards(g,dt){
 const p=g.player
 for(const toy of g.toys){
  if(toy.kind==='train'&&Math.abs(p.x-trainX(toy,g.time))<24&&p.y>223)hurt(g,toy.skin?'Rolled flat!':'Express delivery!')
  if(toy.kind==='kettle'&&steam(toy,g.time)<1&&Math.abs(p.x-toy.x)<19&&p.y>toy.y-26&&p.y<=toy.y&&p.vy>-200){
   p.vy=-372;p.ground=false;p.jumps=1;g.event('boing')
  }
 }
 for(const d of g.fight?[]:g.level.drops||[]){
  const s=dropAt(g.level,d,g.time)
  if(s.y===null||d.broken===s.cycle)continue
  const shot=g.shots.find(b=>Math.hypot(b.x-d.x,b.y-s.y+10)<17),touch=Math.abs(p.x-d.x)<20&&s.y>p.y-46&&s.y<p.y+16
  if(!shot&&!touch)continue
  d.broken=s.cycle;g.pops.push({x:d.x,y:s.y-9,tint:1,start:g.time})
  if(shot)g.event('snow')
  else hurt(g,({book:'Heavy reading!',frame:'Art attack!',icicle:'An icicle! Ice try!',plate:'Plate on the pate!'})[d.skin]||'Snow on the noggin!')
 }
 g.throwDelay=Math.max(0,g.throwDelay-dt)
 for(const e of g.enemies){
  const distance=Math.abs(e.x-p.x)
  // Pip throws constantly. Squeaks and Noel lob one now and then.
  const jobs=g.level.jobs,pip=e.voice===1
  if(jobs&&(![1,2,5].includes(e.voice)||e.hopx||e.squat)){e.wind=0;continue}
  if(jobs&&!pip)e.lob=Math.max(0,(e.lob??2)-dt)
  if(e.help||e.flank||e.stun||e.carrying||distance>222){e.wind=0;continue}
  if(!e.wind){
   if(g.throwDelay||jobs&&!pip&&e.lob||distance<75||e.y<p.y-78||e.y>p.y+78)continue
   e.wind=.72;e.dx=p.x<e.x?-1:1;e.aim=p.x;e.tint=g.tosses++%4
   g.throwDelay=jobs?g.level.tall?2.3:1.6:p.x<960?2.9:1.8
  }
  e.wind-=dt
  if(e.wind>0)continue
  e.wind=0
  const flight=.91,x=e.x,y=e.y-48
  g.baubles.push({x,y,vx:(e.aim-x)/flight,vy:(p.y-18-y)/flight-198*flight,tint:e.tint,age:0})
  if(jobs&&!pip)e.lob=5.5
  g.event('dash')
 }
 g.baubles=g.baubles.filter(b=>{
  b.age+=dt
  b.x+=b.vx*dt;b.vy+=396*dt;b.y+=b.vy*dt
  const touch=Math.abs(p.x-b.x)<17&&b.y>p.y-48&&b.y<p.y+3
  const ribbon=g.shots.find(s=>Math.hypot(s.x-b.x,s.y-b.y)<12)
  if(!touch&&!ribbon&&b.y<241&&b.age<2)return true
  if(touch&&!ribbon)hurt(g,'Decked by a bauble!')
  if(ribbon)g.event('paper')
  g.pops.push({...b,start:g.time})
  return false
 })
 g.pops=g.pops.filter(b=>g.time-b.start<.32)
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
export function drawThrow(c,e,t){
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
    c.font='bold 12px monospace';c.fillStyle='#fff5bd';c.textAlign='center';c.fillText(k,x+9,y+13)
   }
   if(Math.abs(g.player.x-toy.x)<110&&g.player.y>211){
    c.fillStyle='#fff1b2';c.font='bold 9px monospace';c.textAlign='center'
    c.fillRect(-3,-45,6,3);c.fillRect(-1,-48,2,4)
   }
  }
  c.restore()
 }
 for(const b of g.baubles)orb(c,b.x,b.y,b.tint)
 for(const b of g.pops){
  const age=t-b.start
  for(let i=0;i<9;i++){
   c.fillStyle=i%2?'#fff38d':colors[b.tint]
   c.fillRect(b.x+age*85*Math.cos(i*7),b.y+age*85*Math.sin(i*7)+165*age*age,2,2)
  }
 }
}
