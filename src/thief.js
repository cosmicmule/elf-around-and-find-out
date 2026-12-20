// A thief runs for a little hatch in the wall and hands the present to Kevin. Once he has it, it is gone (Manny, 2026-12-19).
import {places,route,travel,together,land} from './rescue.js'
import {settle} from './jobs.js'
import {walls} from './surfaces.js'
import {elf,flap,gift} from './sprites.js'
import {gloats} from './gloats.js'
import {spoken} from './speech.js'
// Seconds from the theft to the hand-over, and how much of that is the hand-over itself.
const total=g=>({easy:8.5,hard:5}[g.gear.mode]??6.5)
export const handover=g=>g.gear.mode==='easy'?4.6:g.gear.mode==='hard'?2.7:3.6
const pace=g=>105*g.mode.pace
// The bathtub and the sleigh have their own thieves, who jump overboard or fly off.
const usual=g=>!g.level.ride&&!g.sleigh
function plan(g,e){
 // The hatch opens close to the thief, where the player can watch Kevin take the present (Manny, 2026-12-20).
 const speed=pace(g),goal=130/speed,reach=240,p=g.player,near=Math.abs(e.x-p.x)<320&&Math.abs(e.y-p.y)<170
 let best=null
 for(const s of places(g.level,e.x)){
  if(s.flight||s.r-s.l<40||s.r<e.x-reach||s.l>e.x+reach)continue
  for(const u of [.1,.5,.9]){
   const x=Math.max(e.x-reach,Math.min(e.x+reach,s.l+14+(s.r-s.l-28)*u))
   if(x<s.l+10||x>s.r-10||near&&(Math.abs(x-p.x)>265||Math.abs(s.y-p.y)>(g.level.tall?120:230)))continue
   const way=route(g,e,{x,home:s.y,gang:e.gang},speed,goal+.5)
   if(!way)continue
   // As far as there is time for, and not straight past Santa.
   const past=(x-p.x)*(e.x-p.x)<0&&Math.abs(s.y-p.y)<60
   const score=Math.abs(goal-way.time)+(past?3:0)
   if(!best||score<best.score)best={score,x,y:s.y,way}
  }
 }
 return best
}
// Returns true when it has moved the elf this step.
export function thieve(g,e,dt){
 if(!e.carrying||!usual(g))return false
 if(!e.out){
  if(e.hopx||e.y!==e.home||e.vy||g.time<(e.look??0))return false
  e.look=g.time+.7
  const to=plan(g,e)
  if(!to)return false
  // The elf stands beside the hatch, so nothing hides it.
  const [west,east]=walls(g.level,to.x),side=to.x+72>east?-1:to.x-72<west?1:Math.sign(to.x-e.x)||1
  e.out={x:to.x,y:to.y,hx:to.x+side*43,side,since:g.time};e.path=to.way.hops;e.handing=0
  // A short run means a longer hand-over, so there is always time to catch it.
  e.need=Math.max(handover(g),total(g)-to.way.time);e.flee=to.way.time+e.need
  g.event('hatch',e)
  e.rushAt=e.wind=e.rev=e.charge=e.squat=e.slip=0
 }
 e.flee=Math.max(e.need-e.handing,e.flee-dt)
 if(e.hopx){
  if(e.y===e.home&&!e.vy){land(e);settle(g,e)}else e.x+=e.hopx*dt
  return true
 }
 if(!travel(g,e,dt,pace(g)))return true
 const to={x:e.out.x,home:e.out.y,gang:e.gang},d=to.x-e.x
 if(!together(g,e,to)){ // Pushed or carried somewhere else, so it needs another way out.
  const way=route(g,e,to,pace(g),9)
  if(way?.hops.length)e.path=way.hops;else forget(e)
  return true
 }
 if(Math.abs(d)>3){e.dx=Math.sign(d);e.x+=e.dx*Math.min(Math.abs(d),dt*pace(g));return true}
 e.dx=e.out.side;e.handing+=dt
 if(e.handing>=e.need){
  e.carrying=false;g.lost++
  // Kevin has something to say, unless he is still busy with the last one. No line comes round twice until all have been used.
  const busy=g.shutting?.some(o=>o.say&&o.until>g.time)||g.rally
  const say=busy?null:nextGloat()
  const hatch={...e.out,say,from:g.time,until:g.time+(say?(spoken(say,'kevin')?.seconds??1.2+say.length*.045)+.5:.9)}
  g.shutting=[...g.shutting||[],hatch];g.event('gone',hatch);forget(e);e.cool=2;settle(g,e)
 }
 return true
}
// The order carries on from level to level, so every line is heard once before any comes back.
let deck=[]
function nextGloat(){
 if(!deck.length)deck=gloats.map(s=>[Math.random(),s]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])
 return deck.pop()
}
export function forget(e){e.out=null;e.path=null;e.handing=0;e.flee=0}
// The hand-over in three parts: the elf knocks, Kevin pops out, and the present goes from one to the other.
const KNOCK=.42,GRAB=.68
export const part=e=>e.handing?e.handing/e.need:0
export const reaching=e=>!!e.out&&part(e)>GRAB
const ease=u=>u*u*(3-2*u)
const span=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)))
const AT=38 // How high the middle of the hatch is above the ledge.
export function drawHatches(c,g,t){
 const one=(o,open,holds,talk)=>{
  const grow=Math.min(1,(g.time-o.since)*5),q=-o.side,knock=o.knock&&Math.sin(t*38)>.2?1:0
  c.save();c.translate(o.hx+knock*o.side,o.y-AT);c.scale(grow,grow)
  const disc=(r,color)=>{c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,7);c.fill()}
  c.globalAlpha=.25+.15*Math.sin(t*7);disc(32,'#ff4a56');c.globalAlpha=1
  disc(25,'#24152a');disc(23.5,'#c98a3c');disc(20.5,'#24152a');disc(19,'#4a2138')
  for(let j=0;j<8;j++){const x=Math.cos(j*Math.PI/4)*22,y=Math.sin(j*Math.PI/4)*22;c.fillStyle='#60321d';c.fillRect(x-1,y-1,2,2);c.fillStyle='#ffe8a3';c.fillRect(x-1,y-1,1.5,1)}
  // Kevin leans out over the rim, towards the thief.
  if(open){c.save();c.beginPath();c.rect(-40,-60,80,60);c.arc(0,0,19,0,Math.PI);c.clip();c.translate(q*3*open,19+(1-open)*38);c.scale(1.12,1.12);elf(c,0,0,q,false,t,holds,0,flap(talk));c.restore()}
  if(open<1){ // Shutters slide to both sides.
   c.save();c.beginPath();c.arc(0,0,19,0,7);c.clip()
   for(const s of [-1,1]){const x=s<0?-19-open*20:open*20;c.fillStyle='#7d3b2c';c.fillRect(x-1,-20,21,40);for(let y=-19;y<18;y+=7){c.fillStyle='#45212a';c.fillRect(x,y,18,1);c.fillStyle='#a85c3b';c.fillRect(x,y+1,18,3)}c.fillStyle='#ffca62';c.fillRect(x+(s<0?14:3),-2,2,5)}
   c.restore()
  }
  c.restore()
 }
 for(const e of g.enemies)if(e.out&&e.carrying){const u=e.stun?0:part(e);one({...e.out,knock:u>0&&u<KNOCK},span(u,KNOCK,KNOCK+.12),false,u>KNOCK)}
 if(g.shutting){g.shutting=g.shutting.filter(o=>o.until>g.time);for(const o of g.shutting)one(o,Math.min(1,(o.until-g.time)*3),true,!!o.say)}
}
// The present on its way from the elf's hands to Kevin's. Both pull at it for a moment. Drawn over the elves.
export function drawGrab(c,g,t){
 for(const e of g.enemies)if(e.carrying&&!e.stun&&reaching(e)){
  const u=span(part(e),GRAB,1),s=e.out.side,tug=u<.55?Math.sin(t*30)*2:0,k=u<.55?.35*ease(u/.55):.35+.65*ease((u-.55)/.45)
  const x0=e.x+s*11,y0=e.y-8,x1=e.out.hx-s*9,y1=e.out.y-AT+9
  gift(c,x0+(x1-x0)*k+tug,y0+(y1-y0)*k-Math.sin(k*Math.PI)*7)
 }
}
