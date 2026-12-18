// The ways between rooms. A door or stairway opens once the boss is in the sack,
// then Santa walks through a short connecting scene straight into the next room.
import {paint,net,house,ready} from './route.js'
import {santa,elf} from './sprites.js'
import {wall,parlorRooms} from './rooms.js'
import {W,H} from './view.js'
const ink='#1d1022',wood='#7a4427',lit='#d99a55'
function arch(rect,x,y,w,h,inside){
 rect(x-w/2-6,y-h-7,w+12,h+7,ink);rect(x-w/2-5,y-h-6,w+10,h+6,wood);rect(x-w/2-5,y-h-6,w+10,2,lit)
 rect(x-w/2-1,y-h-1,w+2,h+1,ink);rect(x-w/2,y-h,w,h,inside)
}
export function drawExit(c,g,t){
 const e=g.level.exit
 if(!e||!g.linked)return
 const {rect,glow}=paint(c),{x,y}=e,open=g.cleared
 arch(rect,x,y,46,84,open?'#3a1d2b':'#24152a')
 if(open){
  glow(x,y-40,70,'#ffb85066')
  if(e.kind==='stairs')for(let i=0;i<7;i++){rect(x-23,y-6-i*9,46,10,i%2?'#8d5130':'#a35f36');rect(x-23,y-6-i*9,46,2,'#ffd27a');rect(x-9,y-5-i*9,18,9,'#a32036')}
  else{rect(x-23,y-60,46,60,'#6a3442');rect(x-23,y-18,46,18,'#a32036');for(const q of [-14,14]){rect(x+q-4,y-58,9,14,ink);rect(x+q-3,y-57,7,12,'#ffcf6a')}}
  const bob=Math.round(Math.sin(t*6)*3)
  for(let i=0;i<7;i++)rect(x-i,y-111-i+bob,i*2+1,1,'#ffe374')
  rect(x-2,y-124+bob,5,8,'#ffe374')
 }else{
  for(let i=0;i<4;i++){rect(x-23+i*12,y-84,11,84,'#5f2f2a');rect(x-23+i*12,y-84,1,84,'#8a4a3a')}
  for(const q of [-62,-20])rect(x-23,y+q,46,5,'#34283d')
  rect(x+12,y-42,6,9,ink);rect(x+13,y-41,4,5,'#ffce66')
 }
}
const FLOOR=292
// Height of the walking surface. Stairs climb between the two landings.
function ground(kind,x){
 if(kind!=='stairs')return FLOOR
 const n=Math.max(0,Math.min(17,Math.floor((x-150)/20)+1))
 return FLOOR-n*9
}
export class Passage{
 constructor(kind){this.kind=kind;this.t=0;this.x=-24;this.step=0}
 // Santa walks by himself. Holding run or pressing dash hurries him along.
 update(dt,keys){
  this.t+=dt
  const fast=keys.has('KeyD')||keys.has('ShiftLeft')||keys.has('ShiftRight')
  this.x+=dt*(fast?235:165)
  const step=Math.floor(this.x/48);if(step!==this.step){this.step=step;this.foot=true}
  return this.x>W+26
 }
 draw(c){
  const {rect,glow,piece}=paint(c),t=this.t,{kind}=this
  c.save();c.imageSmoothingEnabled=false
  const backdrop=wall(parlorRooms,kind==='stairs'?1:0)
  if(backdrop)c.drawImage(backdrop,0,0,W,H)
  else{
  rect(0,0,W,H,kind==='stairs'?'#4a2432':'#283f3c')
  for(let x=0;x<W;x+=12){rect(x,0,1,FLOOR,'#1a102455');rect(x+1,0,1,FLOOR,'#ffffff10')}
  rect(0,0,W,9,ink);rect(0,0,W,7,wood);rect(0,6,W,1,lit)
  if(house?.complete&&house.naturalWidth)[[624,487,33,47],[478,294,66,66],[665,471,34,42],[478,294,66,66],[624,487,33,47]].forEach(([sx,sy,sw,sh],i)=>{
   const w=sw*1.15,h=sh*1.15,x=56+i*132-w/2,y=kind==='stairs'?Math.max(34,ground(kind,x+w/2)-210):84
   glow(x+w/2,y+h/2,60,'#ffb14d30');rect(x-5,y-5,w+10,h+10,ink);rect(x-4,y-4,w+8,h+8,wood);rect(x-4,y-4,w+8,1,lit);c.drawImage(house,sx,sy,sw,sh,x,y,w,h)
  })
  }
  for(let x=0;x<W;x+=20){
   const y=ground(kind,x+1)
   if(!backdrop){rect(x,y-58,20,58,'#5b2b27');rect(x+2,y-52,16,46,'#743a2e');rect(x+2,y-52,16,1,'#a85c3b');rect(x,y-62,20,5,ink);rect(x,y-61,20,3,wood)};rect(x,y-61,20,1,lit)
   rect(x,y,20,H-y,'#3a1d22');rect(x,y,20,3,'#ffd27a');rect(x,y+3,20,7,'#a32036');rect(x,y+10,20,2,ink)
   if(y<FLOOR&&kind==='stairs')for(let j=y+14;j<H;j+=12)rect(x+1,j,18,10,j%24<12?'#57302a':'#4c2926')
  }
  if(!backdrop){
  if(ready(net))for(const x of [122,386])piece(net,293,0,38,60,x-13,kind==='stairs'?ground(kind,x)-128:150,28,46)
  for(const x of [122,386])glow(x,(kind==='stairs'?ground(kind,x)-128:150)+24,48+3*Math.sin(t*11+x),'#ffac3560')
  for(let x=0;x<W;x+=7){const y=14+11*Math.sin((x%120)/120*Math.PI);rect(x,y,8,4,'#265439');if(x%14===0){const k=['#ff4a56','#4ee06f','#57c8ff','#ffd24a'][x/14%4];rect(x+3,y+3,3,3,k);if(Math.sin(t*4+x)>0)glow(x+4,y+4,9,k+'99')}}
  }
  for(const q of [10,W-10]){const y=ground(kind,q);rect(q-12,y-92,24,92,ink);rect(q-9,y-89,18,89,'#e8913c55')}
  c.imageSmoothingEnabled=false
  const figure=(x,y,k,fn)=>{c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);fn();c.restore()}
  // Kevin is always one step ahead.
  const k=this.x*1.12+150
  if(k<W+30)figure(k,ground(kind,k),1.25,()=>elf(c,0,0,1,true,t,false,0))
  figure(this.x,ground(kind,this.x),1.32,()=>santa(c,0,0,1,0,true,t,'blaster'))
  c.restore()
 }
}
