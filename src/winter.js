import {picture} from './picture.js'
import {aurora} from './aurora.js'
import {elf,santa} from './sprites.js'
// Title scene in the same 640 by 360 coordinates as the game.
const valley=new Image()
valley.src=picture('moonlit')
let start=0,flight=null
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const motionKey='elf-menu-motion'
let choice
try{choice=localStorage.getItem(motionKey)}catch{}
// A shared animation link opts this browser in once. Later settings still win.
const page=new URL(location.href)
if(page.searchParams.get('motion')==='on'){
 choice='on'
 try{localStorage.setItem(motionKey,choice)}catch{}
 page.searchParams.delete('motion')
 history.replaceState(history.state,'',page)
}
export const animated=()=>choice==null?!reduced.matches:choice==='on'
function syncMotion(){
 document.documentElement.classList.toggle('winter-motion',animated())
}
export function toggleMotion(){
 choice=animated()?'off':'on'
 try{localStorage.setItem(motionKey,choice)}catch{}
 syncMotion()
}
reduced.addEventListener('change',syncMotion)
syncMotion()
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function sparkle(c,x,y,r,color){
 c.fillStyle=color
 c.beginPath()
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,d=i%2?r*.26:r
  c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))
 }
 c.closePath();c.fill()
}
export function winter(c,now){
 if(!valley.naturalWidth)return
 const t=animated()?now/1000:0
 c.save()
 c.imageSmoothingEnabled=true
 c.globalAlpha=1
 c.globalCompositeOperation="copy"
 c.drawImage(valley,0,0,640,360)
 c.globalCompositeOperation='lighter'
 for(const [x,y] of [[149,250],[476,258],[100,258],[548,263],[586,264],[182,270],[454,269]]){
  glow(c,x,y,14+2*Math.sin(t*3+x)+Math.cos(t*7+y),'#ff8e2899')
 }
 aurora(c,t)
 for(let i=0;i<38;i++){
  const x=65+i*157%515,y=5+i*61%90
  sparkle(c,x,y,3.8*Math.pow(.5+.5*Math.sin(t*2+i),6),'#fffbd8')
 }
 const layer=document.querySelector('.skyFlight')
 if(layer!==flight){flight=layer;start=t}
 const elapsed=Math.max(0,t-start)
 const pass=(elapsed+3.5)%19
 if(flight){
  flight.hidden=animated()&&pass>=12
  if(!flight.hidden)drawFlight(c,pass)
 }
 c.globalAlpha=1
 c.globalCompositeOperation='source-over'
 if(flight&&animated()&&pass>=12)chase(c,pass-12,Math.floor((elapsed+3.5)/19))
 c.fillStyle='#fff'
 for(let i=0;i<205;i++){
  const s=.45+i%5*.27
  c.globalAlpha=.35+s*.35
  c.fillRect((i*137+t*4+9*Math.sin(t+i)+640)%640,(i*73+t*s*18)%360,s,s)
 }
 c.restore()
}

// Keep the chase in the foreground strip below the menu.
function chase(c,t,cycle){
 const dir=cycle%2?-1:1
 const lead=(t%9-.25)*142-40
 if(lead<-35||lead>830)return
 c.save()
 c.globalAlpha=1
 c.imageSmoothingEnabled=false
 for(const thief of [true,false]){
  const x=dir===1?lead:640-lead
  const px=x-(thief?0:dir*118)
  const y=351-4*Math.cos(px/60)
  c.fillStyle='#34488867'
  c.beginPath();c.ellipse(px,y,thief?14:20,3,0,0,7);c.fill()
  if(thief)elf(c,px,y,dir,true,t,true,1+cycle%6)
  else santa(c,px,y,dir,0,true,t,'blaster')
  for(let i=0;i<6;i++){
   const f=(i/6+t*3)%1
   c.fillStyle='#fff'
   c.fillRect(px-dir*(10+22*f),y-10*f*(1-f)*3,3-f*2,2)
  }
 }
 c.restore()
}

// One foreground image owns the entire silhouette. Only sparks touch the canvas.
function drawFlight(c,pass){
 const x=animated()?pass*75-100:325
 const altitude=u=>56+13*Math.sin((u-325)*.017)+3*Math.sin(u*.056)
 flight.style.transform=`translate(${(x-68)/136*100}%,${(altitude(x)-22)/44*100}%) rotate(${.09*Math.cos((x-325)*.017)}rad)`
 for(let i=0;i<20;i++){
  const u=x-61-i*2.4,y=altitude(u+61)+14+Math.sin(i*8+pass*4)*i*.24
  c.globalAlpha=1-i/20
  sparkle(c,u,y,i%7?1.3:3.6,'#ffda65')
  if(!(i%7))glow(c,u,y,8,'#ffa530aa')
 }
}
