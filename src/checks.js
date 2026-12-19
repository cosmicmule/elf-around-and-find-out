// Lamp posts mark the way. Santa lights one by passing it, and returns there after losing a cookie.
import {inView} from './view.js'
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
// Planks with a wavy grain and knots, painted once for each size of sign.
const boards=new Map()
function board(w,h,seed){
 const key=[w,h,seed].join();if(boards.has(key))return boards.get(key)
 const im=document.createElement('canvas');im.width=w*3;im.height=h*3;boards.set(key,im)
 const c=im.getContext('2d'),rnd=i=>{const s=Math.sin((i+seed)*91.7)*43758.5;return s-Math.floor(s)};c.scale(3,3)
 const rows=Math.max(1,Math.round(h/15)),tall=h/rows
 for(let r=0;r<rows;r++){
  const top=r*tall;c.save();c.beginPath();c.rect(0,top,w,tall);c.clip()
  c.fillStyle=['#cf8a49','#c88243','#d6934f'][Math.floor(rnd(r)*3)];c.fillRect(0,top,w,tall)
  const kx=w*((r+seed)%2?.05:.95),ky=top+tall*(.3+.4*rnd(r+9)),size=2+rnd(r+3)*1.2
  for(let i=0;i<9;i++){ // The lines bend round the knot.
   const y=top+(i+.3+rnd(r*20+i)*.5)*tall/9,away=y<ky?-1:1
   c.strokeStyle=i%3===1?'#e9b06e88':i%3?'#8f542a66':'#7a442499';c.lineWidth=i%3?.5:.8;c.beginPath()
   for(let x=0;x<=w;x+=2){const d=(x-kx)/9,q=y+Math.sin(x/17+r*2+i*.35)*.8+away*size*1.1*Math.exp(-d*d)*Math.max(0,1-Math.abs(y-ky)/6);x?c.lineTo(x,q):c.moveTo(x,q)}
   c.stroke()
  }
  c.fillStyle='#6b3a1f';c.beginPath();c.ellipse(kx,ky,size,size*.62,0,0,7);c.fill()
  c.strokeStyle='#a9683a';c.lineWidth=.5;c.beginPath();c.ellipse(kx,ky,size*.55,size*.3,0,0,7);c.stroke()
  c.fillStyle='#efb573aa';c.fillRect(0,top,w,.7);c.fillStyle='#5d311bcc';c.fillRect(0,top+tall-.8,w,.8)
  c.restore()
 }
 return im
}
// Wooden signs teach the controls where they are needed.
export function drawSigns(c,g){
 const {rect}=paint(c)
 for(const {x:anchor,y=244,say} of g.level.signs||[]){
  if(!inView(anchor-130,y-90,260,100,90))continue
  c.font='bold 8px Fredoka,sans-serif';c.textAlign='center'
  const w=Math.ceil(Math.max(...say.map(s=>c.measureText(s).width))+16),h=say.length*11+9,top=y-30-h
  let x=anchor
  for(const lamp of g.level.checks||[]){
   if(Math.abs(lamp.y-y)<65&&Math.abs(lamp.x-x)<w/2+16)x=lamp.x+Math.sign(x-lamp.x||1)*(w/2+16)
  }
  for(const q of [-w/2+9,w/2-14]){rect(x+q,top+h-2,6,32,ink);rect(x+q+1,top+h-2,4,32,'#7a4427')}
  rect(x-w/2-2,top-2,w+4,h+4,ink);rect(x-w/2,top,w,h,'#b8763c');rect(x-w/2,top,w,2,'#ffd27a');rect(x-w/2,top+h-2,w,2,'#7a4427')
  rect(x-w/2-3,top-5,w+6,5,'#eef3ff')
  c.drawImage(board(w,h,Math.round(anchor)%97),x-w/2,top,w,h)
  for(const edge of [-1,1]){
   const nail=x+(w/2-4)*edge
   for(const row of [top+6,top+h-6]){
    rect(nail-1,row-1,2,2,'#4c291e');rect(nail-1,row-1,1,1,'#fbd378')
   }
  }
  say.forEach((s,i)=>{c.fillStyle='#ffdfa08c';c.fillText(s,x,top+13.7+i*11);c.fillStyle='#24100f';c.fillText(s,x,top+13+i*11)})
 }
}
