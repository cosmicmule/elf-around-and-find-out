// The runaway bathtub. It drifts through the flooded bathroom by itself, and the view goes with it.
// The tub is one of the moving lifts, so Santa stands on it like any other lift.
import {pic,stamp,tile} from './pics.js'
import {floor} from './surfaces.js'
import {hurt} from './hazards.js'
import {paint} from './route.js'
const ink='#1d1022',clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const DECK=floor-22,HALF=66
export const startRide=level=>level.ride?{v:0,done:new Set(),wait:0,fetch:null}:null
export const tub=g=>g.lifts.find(l=>l.tub)
export const makeTub=level=>({tub:true,x:level.ride.from-HALF,home:level.ride.from-HALF,w:HALF*2,y:DECK,low:DECK+2,range:2,rate:2.1,phase:0,slide:0})
const mid=l=>l.home+HALF
// Left edge of the view. Nobody can leave it while the tub is moving.
export const rideView=g=>{const l=tub(g);return l?clamp(mid(l)-250,0,(g.level.boss?g.level.arena.x+80:g.level.width)-640):0}
// Where the floor is dry: the tiled bank at the end.
const dry=(g,x)=>x>g.level.arena.x-105
// Move the tub before Santa, so he is carried along.
export function drift(g,dt){
 const r=g.ride,l=tub(g),p=g.player,{level}=g
 if(!r||!l)return
 const end=level.arena.x-105-HALF
 if(g.fight||g.cleared){l.home=end-HALF;r.v=0;return}
 // After a big jump in place, such as a lamp post, the tub comes along.
 if(Math.abs(p.x-mid(l))>460){l.home=clamp(p.x,HALF,end)-HALF;r.fetch=null}
 const stop=level.ride.stops.find(s=>!r.done.has(s)&&Math.abs(s-mid(l))<2)
 if(stop){r.done.add(stop);r.wait=9;g.event('dock')}
 if(r.wait>0)r.wait-=dt
 const goal=r.wait>0||mid(l)>=end||g.time<1.6?0:level.ride.speed*(g.mode.tide??1)
 r.v+=clamp(goal-r.v,-150*dt,60*dt)
 const before=l.home
 l.home=Math.min(end-HALF,l.home+r.v*dt)
 const step=l.home-before
 for(const e of g.enemies)if(e.aboard)e.x+=step
 for(const b of g.baubles)if(b.tub)b.x+=step
 for(const i of g.items)if(i.tub)i.x+=step
}
// After Santa has moved: the edges of the view, and falling in.
export function splash(g,dt){
 const r=g.ride,l=tub(g),p=g.player
 if(!r||!l||g.fight||g.cleared)return
 const cam=rideView(g);p.x=clamp(p.x,cam+16,cam+624)
 if(r.fetch){
  // A rubber duck throws him back into the tub.
  const f=r.fetch;f.t+=dt;const u=Math.min(1,f.t/.55)
  p.x=f.x+(mid(l)-f.x)*u;p.y=f.y+(l.y-2-f.y)*u-70*Math.sin(u*Math.PI);p.vy=0;p.vx=0;p.ground=false;p.jumps=g.jumps-1
  if(u===1)r.fetch=null
  return
 }
 if(p.ground&&p.y===floor&&!dry(g,p.x)){
  hurt(g,'Man overboard! Brrr!')
  if(g.status!=='play')return
  g.hit=Math.max(g.hit,1);g.rush=0
  r.fetch={x:p.x,y:p.y,t:0};g.pops.push({x:p.x,y:floor-6,start:g.time,frost:true});g.event('boing')
 }
}
// Floating elves climb aboard when the tub reaches them. Whoever drifts out of view behind is gone.
export function crewAboard(g,dt){
 const r=g.ride,l=tub(g)
 if(!r||!l||g.fight||g.cleared)return
 const cam=rideView(g),x=mid(l)
 for(const e of g.enemies){
  if(e.aboard&&(e.hopx||e.home!==DECK&&e.home!==floor)){e.aboard=false;continue}
  // A thief leaps overboard with the gift.
  if(e.aboard&&e.carrying&&!e.stun){
   e.loot=(e.loot??1.3)-dt
   if(e.loot<0){e.aboard=false;e.loot=null;e.home=floor;e.vy=-230;e.dx=e.x<x?-1:1;e.hopx=e.dx*150}
   else{e.home=DECK;e.left=x-HALF+12;e.right=x+HALF-12}
   continue
  }
  if(!e.aboard&&!e.hopx&&!e.carrying&&e.home===floor&&Math.abs(e.x-x)<HALF+5&&e.y>DECK-20&&!dry(g,e.x)){
   e.aboard=true;e.vy=-150;e.y=Math.min(e.y,DECK);e.rushAt=0;e.charge=e.rev=0;if(Math.abs(e.x-g.player.x)<200)g.event('boing')
  }
  if(!e.aboard)continue
  if(e.home!==DECK){e.home=DECK;if(!e.vy)e.y=DECK}
  e.left=x-HALF+12;e.right=x+HALF-12;e.x=clamp(e.x,e.left-6,e.right+6)
 }
 g.enemies=g.enemies.filter(e=>{
  if(e.x>cam-70)return true
  // The gift floats after the tub.
  if(e.carrying)g.items.push({x:cam-20,y:floor-4,base:floor-3,vy:-60})
  return false
 })
 g.fakes=g.fakes.filter(f=>f.x>cam-60)
 for(const i of g.items){
  if(i.tub){i.x=clamp(i.x,x-HALF+14,x+HALF-14);continue}
  if(i.x<cam-10&&i.base<floor-3){i.base=floor-3;i.x=cam-10}
  if(i.base<floor-3)continue
  i.base=floor-3
  if(dry(g,i.x))continue
  if(Math.abs(i.x-x)<HALF-4){i.tub=true;i.base=DECK;i.y=Math.min(i.y,DECK);continue}
  i.x+=Math.sign(x-i.x)*(r.v+75)*dt
 }
}
// Ornament bombs stay lit in the tub and go out in the water. Returns true when one fizzles.
export function soak(g,b,old){
 const l=tub(g)
 if(!g.ride||!l||g.fight)return false
 if(b.vy>0&&Math.abs(b.x-mid(l))<HALF&&old<=l.y&&b.y>=l.y-6){b.y=l.y-6;b.tub=true;return false}
 if(b.y>=floor-6&&!dry(g,b.x)){g.pops.push({x:b.x,y:floor-6,start:g.time,frost:true});return true}
 return false
}
export function drawTubBack(c,g){
 const l=tub(g)
 if(!g.ride||!l||g.fight||g.cleared)return
 const {rect}=paint(c),x=Math.round(l.x),y=Math.round(l.y)
 // Taps, shower pole and a flag at the stern.
 rect(x-3,y-13,HALF*2+6,14,ink);rect(x-1,y-11,HALF*2+2,11,'#cfd8ee')
 rect(x+1,y-62,5,52,ink);rect(x+2,y-61,3,50,'#e0a43a');rect(x+5,y-60,26,17,ink);rect(x+6,y-59,24,15,'#e8324a');rect(x+12,y-56,10,9,'#fff6ec');rect(x+14,y-53,2,2,ink);rect(x+18,y-53,2,2,ink)
 const r=g.ride
 if(r.wait>0)for(let i=0;i<Math.ceil(r.wait);i++)rect(x+20+i*10,y-24,7,6,i<3?'#ff4a56':'#ffdf7a')
}
export function drawTubFront(c,g){
 const l=tub(g)
 if(!g.ride||!l||g.fight||g.cleared)return
 const {rect}=paint(c),x=Math.round(l.x),y=Math.round(l.y),w=HALF*2,t=g.time
 // White enamel with brass feet. Foam spills over the rim.
 if(!stamp(c,'tub',0,0,440,160,x+HALF-220/3,y-5)){
 rect(x-5,y-5,w+10,8,ink);rect(x-4,y-4,w+8,6,'#fff');rect(x-4,y,w+8,2,'#b9c6e4')
 for(let j=0;j<24;j+=4){const q=Math.round(j*j/44);rect(x+q-2,y+3+j,w+4-q*2,5,ink);rect(x+q,y+3+j,w-q*2,4,j>15?'#c3cfe8':'#eef3ff');rect(x+q,y+3+j,5,4,'#fff')}
 rect(x+w/2-12,y+8,24,11,'#e0a43a');rect(x+w/2-10,y+10,20,7,'#b5273c');rect(x+w/2-6,y+12,12,2,'#ffe08a')
 }
 for(let i=0;i<13;i++){const u=x+4+i*10.4,q=4+Math.sin(t*2+i*1.9)*1.5;c.fillStyle='#8fb6e055';c.beginPath();c.arc(u,y-2,q+1.4,0,7);c.fill();c.fillStyle=i%4?'#fff':'#ffe3f0';c.beginPath();c.arc(u,y-3,q,0,7);c.fill()}
}
// The water lies in front of the tub and the floating elves.
export function drawWater(c,g,cam){
 if(!g.ride)return
 const {rect,glow}=paint(c),t=g.time,end=g.level.arena.x-105
 if(pic('water')){c.save();c.globalAlpha=.86;tile(c,'water',640,96,cam-8,Math.min(end,cam+648),floor-9+Math.round(Math.sin(t*2.2)*5)/3,t*9);c.restore()}
 else for(let x=Math.floor((cam-8)/8)*8;x<Math.min(end,cam+648);x+=8){
  const h=Math.round(Math.sin(t*2.2+x*.045)*2+Math.sin(t*3.4+x*.11)),w=Math.min(8,end-x)
  rect(x,floor-4+h,w,40,'#2f8fc4b8');rect(x,floor-4+h,w,3,'#a9ecff');rect(x,floor+8+h,w,30,'#1f6aa088')
 }
 for(let i=0;i<26;i++){const x=cam+((i*53-cam*1+t*9)%680+680)%680-20;if(x<end-6){const q=2+i%4;c.fillStyle='#ffffffcc';c.beginPath();c.arc(x,floor-3+Math.sin(t*2.2+x*.045)*2,q,0,7);c.fill()}}
 const l=tub(g)
 if(l&&g.ride.v>5)for(let i=0;i<7;i++){const u=(t*1.6+i*.31)%1;rect(l.x-8-u*46,floor-6-Math.sin(u*3.1)*9,4,3,'#eafaff')}
}
// Elves on the water sit in rubber ducks.
export function drawDuck(c,e,t){
 const {rect}=paint(c),s=e.dx>0?1:-1
 c.save();c.translate(Math.round(e.x),Math.round(e.y+Math.sin(t*2.4+e.x*.05)*1.5));c.scale(s,1)
 if(pic('duck')){c.scale(-1,1);stamp(c,'duck',Math.floor(t*3+e.x*.02)%2*144,0,144,108,-27,-29);c.restore();return}
 const oval=(x,y,a,b,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()}
 oval(0,-6,20,9,ink);oval(0,-6,18,7.5,'#ffcf33');oval(-3,-8,12,3.5,'#ffe98a')
 oval(17,-17,8.5,8.5,ink);oval(17,-17,7,7,'#ffcf33');rect(23,-17,9,5,ink);rect(23,-16,8,3,'#ff8a2e');rect(18,-20,3,3,ink);rect(18,-20,1,1,'#fff')
 c.restore()
}
