// Lamp posts mark the way. Santa lights one by passing it, and returns there after losing a cookie.
import {paint} from './route.js'
const ink='#1d1022'
export function checkpoints(g){
 const p=g.player
 for(const k of g.checks){
  if(k.lit||Math.abs(p.x-k.x)>24||Math.abs(p.y-k.y)>34)continue
  k.lit=true;g.hp=Math.min(g.max,g.hp+1);g.check={x:k.x,y:k.y};g.event('lamp',k)
 }
}
export function drawChecks(c,g,t){
 const {rect,glow}=paint(c)
 for(const k of g.checks){
  const x=Math.round(k.x),{y}=k
  rect(x-8,y-5,16,5,ink);rect(x-7,y-4,14,3,'#7b86a8')
  rect(x-3,y-46,6,42,ink);for(let j=0;j<40;j+=8){rect(x-2,y-45+j,4,4,'#e8324a');rect(x-2,y-41+j,4,4,'#fff6ec')}
  if(k.lit)glow(x,y-56,44+3*Math.sin(t*8),'#ffcf5a99')
  rect(x-9,y-67,18,22,ink);rect(x-7,y-65,14,18,k.lit?'#ffdf7a':'#3a3552');rect(x-1,y-65,2,18,ink);rect(x-11,y-69,22,4,ink);rect(x-10,y-68,20,2,'#7b86a8');rect(x-4,y-73,8,5,ink)
  if(k.lit)rect(x-3,y-60,6,9,'#fff8d0')
 }
}
// Wooden signs teach the controls where they are needed.
export function drawSigns(c,g){
 const {rect}=paint(c)
 for(const {x:anchor,y=244,say} of g.level.signs||[]){
  c.font='bold 8px monospace';c.textAlign='center'
  const w=Math.max(...say.map(s=>c.measureText(s).width))+16,h=say.length*11+9,top=y-30-h
  let x=anchor
  for(const lamp of g.level.checks||[]){
   if(Math.abs(lamp.y-y)<65&&Math.abs(lamp.x-x)<w/2+16)x=lamp.x+Math.sign(x-lamp.x||1)*(w/2+16)
  }
  for(const q of [-w/2+9,w/2-14]){rect(x+q,top+h-2,6,32,ink);rect(x+q+1,top+h-2,4,32,'#7a4427')}
  rect(x-w/2-2,top-2,w+4,h+4,ink);rect(x-w/2,top,w,h,'#b8763c');rect(x-w/2,top,w,2,'#ffd27a');rect(x-w/2,top+h-2,w,2,'#7a4427')
  rect(x-w/2-3,top-5,w+6,5,'#eef3ff')
  rect(x-w/2,top+2,w,h-5,'#d18c4b')
  rect(x-w/2,top+3,w,1,'#edac67')
  for(const edge of [-1,1]){
   const nail=x+(w/2-4)*edge
   for(const row of [top+6,top+h-6]){
    rect(nail-1,row-1,2,2,'#4c291e');rect(nail-1,row-1,1,1,'#fbd378')
   }
  }
  say.forEach((s,i)=>{c.fillStyle='#2a1018';c.fillText(s,x,top+13+i*11)})
 }
}
