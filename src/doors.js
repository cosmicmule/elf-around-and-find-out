// The toy workshop is a maze. Every room fills one screen, and toy doors come in pairs: each pair shares a picture.
// A trick door hides a jack-in-the-box. It costs a heart and pays out hazard pay, which is all the elves are asking for.
import {paint} from './route.js'
import {pic,stamp} from './pics.js'
const ink='#1d1022'
export const ROOM=640
export const roomAt=(level,x)=>level.rooms?Math.min(level.rooms,Math.floor(x/ROOM)):0
// A one-way door drops Santa somewhere without a door to come back through.
export const ends=d=>d.to&&!d.oneway?[d,d.to]:[d]
const twin=(d,e)=>e===d?d.to:d
export function nearDoor(g){
 const p=g.player
 if(!g.level.doors||g.fight||g.cleared||g.ambush||!p.ground)return
 for(const d of g.level.doors)for(const e of ends(d))if(Math.abs(e.x-p.x)<20&&Math.abs(e.y-p.y)<4&&!(d.trick&&g.popped.has(d)))return {d,e}
}
// Returns true when Santa has gone through.
export function openDoor(g){
 const found=nearDoor(g)
 if(!found)return false
 const {d,e}=found,p=g.player
 if(d.trick){
  g.popped.set(d,g.time);g.event('boing')
  const hp=g.hp;g.hit=0
  g.hurt('HAZARD PAY! +10 CANDY')
  if(g.hp<hp)g.gear.candy+=10
  p.vy=-190;p.ground=false;p.vx=0
  return true
 }
 const to=twin(d,e)
 Object.assign(p,{x:to.x,y:to.y,vx:0,vy:0,on:null});g.rush=0;g.rally=null
 // A moment to look round before anybody can touch him.
 g.hit=Math.max(g.hit,1);g.shots=[];g.booms=[];g.baubles=[]
 for(const n of g.enemies)n.wind=n.rushAt=0
 g.event('door',{from:e,to});return true
}
export function stashes(g){
 const p=g.player
 g.stash=g.stash.filter(s=>{
  if(Math.abs(s.x-p.x)>22||Math.abs(s.y-p.y)>30)return true
  g.gear.candy+=10;g.event('candy');return false
 })
}
// Conveyor belts carry anyone standing on them. Tied elves ride to the end.
export const beltAt=(level,x,y)=>level.belts?.find(b=>y===(b.y??244)&&x>b.x&&x<b.x+b.w)

// Toy pictures for the doors, drawn around the middle of a 22-pixel plaque.
const toys={
 star(r){r(-1,-8,3,16,'#ffd548');r(-8,-2,17,4,'#ffd548');r(-5,-5,11,10,'#ffd548');r(-2,-5,2,4,'#fff6c8')},
 train(r){r(-8,-2,15,6,'#2f9a6a');r(-8,-8,6,7,'#e8324a');r(3,-7,3,5,'#ffd548');for(const x of [-7,-1,4]){r(x,4,4,4,ink);r(x+1,5,2,2,'#ffd548')}},
 drum(r){r(-7,-5,15,11,'#e8324a');r(-8,-6,17,2,'#ffd548');r(-8,5,17,2,'#ffd548');for(let i=0;i<4;i++)r(-6+i*4,-3+i%2*3,2,4,'#fff6ec')},
 duck(r){r(-7,-1,13,7,'#ffd548');r(1,-8,7,7,'#ffd548');r(8,-5,3,2,'#ff8a2e');r(4,-6,2,2,ink);r(-5,6,3,3,'#e8324a');r(3,6,3,3,'#e8324a')},
 ball(r){r(-4,-7,9,15,'#57c8ff');r(-7,-4,15,9,'#57c8ff');r(-7,-1,15,3,'#fff6ec');r(-1,-7,3,15,'#e8324a')},
 kite(r){for(let i=0;i<8;i++){r(-i,-9+i,i*2+1,1,i%3?'#d571ff':'#fff');r(-7+i,-1+i,15-i*2,1,'#8a4ad0')}r(0,7,1,3,'#fff')},
 moon(r){r(-5,-7,8,15,'#fff0a8');r(-7,-4,6,9,'#fff0a8');r(-1,-5,6,10,'#2c2350')},
 horse(r){r(-6,-2,12,6,'#fff6ec');r(3,-8,5,8,'#fff6ec');r(1,-8,3,6,'#b5672f');r(-5,4,2,4,'#fff6ec');r(4,4,2,4,'#fff6ec');r(-8,8,17,2,'#e8324a')},
 bear(r){r(-6,-5,13,11,'#b5783c');r(-8,-8,5,5,'#b5783c');r(4,-8,5,5,'#b5783c');r(-3,-1,7,5,'#f0cf98');r(-1,-1,3,2,ink);r(-4,-4,2,2,ink);r(3,-4,2,2,ink)}
}
export const colors={star:'#8f2740',train:'#1f6a5a',drum:'#31478f',duck:'#1d6a8e',ball:'#7a2f86',kite:'#2f7a3c',moon:'#3b3478',horse:'#a3542a',bear:'#6d3a1e'}
export function drawDoors(c,g,t){
 const {level}=g
 if(!level.doors)return
 const {rect,glow}=paint(c),at=roomAt(level,g.player.x)
 const near=nearDoor(g)?.e
 for(const s of g.stash){
  const y=s.y-3+Math.round(Math.sin(t*4+s.x)*2);glow(s.x,y-10,24,'#ff9ad066')
  if(stamp(c,'candy',0,0,22,18,s.x-11,y-16,22,18))continue
  rect(s.x-11,y-12,22,14,ink);rect(s.x-10,y-11,20,12,'#fff6ec');for(let i=0;i<4;i++)rect(s.x-9+i*5,y-11,3,12,'#e8324a');rect(s.x-11,y-16,22,5,ink);rect(s.x-10,y-15,20,3,'#ffd548')
 }
 for(const d of level.doors)for(const {x,y} of ends(d)){
  if(roomAt(level,x)!==at)continue
  const since=d.trick&&g.popped.has(d)?t-g.popped.get(d):null,lit=near&&near.x===x&&near.y===y
  // Trick doors rattle now and then, and a spring pokes out underneath.
  const shake=d.trick&&since===null&&t%2.6<.45?Math.round(Math.sin(t*60)*1.5):0
  if(lit||d.paws)glow(x,y-28,lit?52:40,lit?'#ffe37488':'#ffb85044')
  c.save();c.translate(x,y)
  const real=pic('home-doors')
  if(real||pic('doors')){
   // One painted cell per toy, then the open doorway, then the jack hanging out of it.
   const cell=since===null?Object.keys(toys).indexOf(d.toy):since<.12?9:10
   const x=-23+(since===null?shake:since<.7?Math.round(Math.sin(t*50)*2):0)
   // Codex's house doors are three times as fine, with the floor on the last row.
   real?stamp(c,'home-doors',cell*138,0,138,210,x,-70,46,70):stamp(c,'doors',cell*46,0,46,70,x,-69,46,70)
   c.restore();continue
  }
  // Round-topped frame like a toy block house.
  for(const [w,h,k] of [[23,66,ink],[21,64,'#e0a052'],[17,60,ink]]){c.fillStyle=k;c.beginPath();c.arc(0,-h+w,w,Math.PI,0);c.lineTo(w,0);c.lineTo(-w,0);c.fill()}
  for(let i=0;i<4;i++){const k=['#e8324a','#2f9a6a','#57c8ff','#ffd548'][i];rect(-21,-38+i*10,4,9,k);rect(17,-38+i*10,4,9,k)}
  if(since===null){
   c.translate(shake,0);c.fillStyle=colors[d.toy];c.beginPath();c.arc(0,-43,15,Math.PI,0);c.lineTo(15,0);c.lineTo(-15,0);c.fill()
   rect(-15,-19,30,1,'#00000040');rect(-15,-2,30,2,'#00000040');rect(-14,-42,1,40,'#ffffff30')
   rect(-12,-50,24,24,ink);rect(-11,-49,22,22,'#fff4d2');rect(-10,-48,20,20,colors[d.toy])
   c.save();c.translate(0,-38);toys[d.toy]((a,b,w,h,k)=>rect(a,b,w,h,k));c.restore()
   rect(8,-17,5,6,ink);rect(9,-16,3,4,'#ffe374')
   if(d.trick){for(let i=0;i<4;i++)rect(-9+i*5,-2+(i%2),4,3,i%2?'#c9ccdd':'#8f94b4')}
  }else{
   // The jack hangs out of the frame on its spring.
   const u=Math.min(1,since*9),sway=Math.sin(t*5)*Math.max(1,6-since*3)
   rect(-15,-58,30,58,'#1a0f1c')
   for(let i=0;i<7;i++){rect(-7+sway*i/7,-6-i*6*u,14,5,ink);rect(-6+sway*i/7,-5-i*6*u,12,3,i%2?'#ffd35b':'#e8324a')}
   const h=-52*u;c.translate(sway,h);rect(-9,-9,18,17,ink);rect(-8,-8,16,15,'#ffd9b8');rect(-5,-4,3,3,ink);rect(3,-4,3,3,ink);rect(-5,2,11,3,'#b5273c');rect(-2,-1,4,3,'#ff4a56');rect(-11,-16,9,9,'#2f9a6a');rect(3,-16,9,9,'#6a3b86');rect(-13,-18,4,4,'#ffd35b');rect(10,-18,4,4,'#ffd35b')
  }
  c.restore()
 }
}
// The bear walked this way. His prints lead to the door that goes on.
export function drawPaws(c,level,t){
 const {rect}=paint(c)
 for(const path of level.paws||[])for(let i=0;i<path.n;i++){
  const u=(i+.5)/path.n,x=Math.round(path.x+(path.to-path.x)*u),y=path.y??244,k=Math.sin(t*3-i*.7)>.6?'#ffe7a8':'#e8b25c',o=i%2?-3:0
  if(pic('paw')){if(k==='#ffe7a8')paint(c).glow(x,y+9,12,'#ffe7a888');stamp(c,'paw',0,0,16,14,x-8,y+3+o,16,14);continue}
  rect(x-7,y+3+o,14,13,'#2a1018');rect(x-5,y+9+o,10,6,k);for(const q of [-6,-2,3])rect(x+q,y+4+o,4,4,k)
 }
}
