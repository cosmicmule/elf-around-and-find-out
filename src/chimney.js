// Chimney Climb scenery. One tall painting runs from the hearth to the rooftop.
import {net,house,ready,paint,drawTrees} from './route.js'
import {W,H} from './view.js'
import {chimney,floor,blowing} from './levels.js'
import {dropAt} from './hazards.js'

const SIDE=(W-480)/2
const ink='#1d1022',top=chimney.top,ATTIC=-296,ROOF=-628
const sweets=['#ff4f7b','#51d6c0','#ffd35b','#c27bff']
let cache=null
const mix=(a,b,k)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join(',')+')'
function bake(){
 const cv=document.createElement('canvas')
 cv.width=W*2;cv.height=(270-top)*2
 const c=cv.getContext('2d');c.scale(2,2);c.translate(SIDE,-top)
 const {rect,glow,piece}=paint(c)
 // Copy a piece of the house painting, optionally cut to a path.
 const cut=(sx,sy,sw,sh,x,y,k,path)=>{
  c.save()
  if(path){c.beginPath();path(c);c.clip()}
  c.drawImage(house,sx,sy,sw,sh,x,y,sw*k,sh*k);c.restore()
 }
 // Night sky.
 const sky=c.createLinearGradient(0,top,0,ROOF+30)
 sky.addColorStop(0,'#080d38');sky.addColorStop(1,'#1c2a78')
 rect(-SIDE,top,W,ROOF+60-top,sky)
 for(let i=0;i<120;i++){const x=i*97%W-SIDE,y=top+i*61%(ROOF-top);rect(x,y,i%9?1:2,i%9?1:2,i%4?'#cdd8ff':'#fff')}
 glow(392,top+92,70,'#7fb2ff55')
 cut(1500,14,94,94,348,top+48,.95,c=>c.arc(392.5,top+92.5,42.5,0,7))
 // Distant snowy roofs.
 for(let i=0;i<12;i++){
  const x=i*62-SIDE-30,h=30+i*37%34
  c.beginPath();c.moveTo(x,ROOF+20);c.lineTo(x+34,ROOF-h);c.lineTo(x+68,ROOF+20);c.fillStyle='#303b7d';c.fill()
  c.beginPath();c.moveTo(x-2,ROOF+22);c.lineTo(x+34,ROOF-h-4);c.lineTo(x+70,ROOF+22);c.lineTo(x+64,ROOF+22);c.lineTo(x+34,ROOF-h+6);c.lineTo(x+4,ROOF+22);c.fillStyle='#8fa4e8';c.fill()
  rect(x+30,ROOF-h+17,7,8,'#1a2050');rect(x+31,ROOF-h+18,5,6,'#ffc55a')
 }
 // Attic planks and beams.
 rect(0,ROOF,480,ATTIC-ROOF,'#43232b')
 for(let y=ROOF;y<ATTIC;y+=15){
  rect(0,y,480,1,'#24111c');rect(0,y+1,480,1,'#5d3434')
  for(let x=(y*7%90+90)%90;x<480;x+=90){rect(x,y,1,15,'#24111c');rect(x+4,y+6,18,1,'#33192488')}
 }
 for(const x of [112,352]){rect(x,ROOF,16,ATTIC-ROOF,ink);rect(x+1,ROOF,14,ATTIC-ROOF,'#7a4427');rect(x+2,ROOF,2,ATTIC-ROOF,'#b8713f')}
 for(const y of [-560,-430]){rect(0,y,480,11,ink);rect(0,y+1,480,9,'#7a4427');rect(0,y+1,480,2,'#b8713f')}
 for(const [x,y] of [[240,-502],[240,-370]]){
  glow(x,y,62,'#86b8ff30')
  cut(782,118,104,104,x-44,y-44,.85,c=>c.arc(x,y,43,0,7))
 }
 cut(596,210,94,39,34,ATTIC-34,.85);cut(612,180,66,30,44,ATTIC-59,.85);cut(697,209,108,40,370,ATTIC-34,.85)
 const bear=(x,y)=>cut(885,167,60,63,x,y,.85,c=>{c.ellipse(x+27,y+17,19,18,0,0,7);c.closePath();c.ellipse(x+25,y+38,25,16,0,0,7)})
 bear(396,ATTIC-87);cut(596,210,94,39,20,-594,.85);cut(697,209,108,40,366,-594,.85)
 // Chimney bricks get sootier on the way up.
 for(let y=ATTIC;y<270;y+=12){
  const k=Math.min(1,Math.max(0,(244-y)/540)),row=Math.round((y-ATTIC)/12)
  rect(0,y,480,12,mix([44,17,27],[17,12,24],k))
  for(let x=-(row%2)*14;x<480;x+=28){
   const n=((x*13+row*31)%7+7)%7/7
   rect(x+1,y+1,26,10,mix([118+n*34,52+n*14,42],[48+n*12,36+n*9,48+n*8],k))
   rect(x+1,y+1,26,1,mix([188,96,66],[78,62,80],k))
  }
 }
 const shade=c.createLinearGradient(0,0,480,0)
 shade.addColorStop(0,'#0d061add');shade.addColorStop(.25,'#0d061a44');shade.addColorStop(.75,'#0d061a44');shade.addColorStop(1,'#0d061add')
 rect(0,ATTIC,480,270-ATTIC,shade)
 rect(0,ATTIC,480,12,ink);rect(0,ATTIC+1,480,9,'#7a4427');rect(0,ATTIC+1,480,2,'#d99a55')
 glow(240,220,190,'#ff7a2a3c')
 piece(net,174,261,367,139,159,149,162,95)
 // Beyond the shaft the house is cut away to thick walls.
 for(const x of [-SIDE,480]){
  rect(x,ROOF,SIDE,270-ROOF,'#160d19')
  for(let y=ROOF;y<270;y+=12)for(let u=-(y/12&1)*12;u<SIDE;u+=24){const l=Math.max(0,u),r=Math.min(SIDE,u+23);if(r>l){rect(x+l,y+1,r-l,10,y<ATTIC?'#2f1e24':'#33202a');rect(x+l,y+1,r-l,1,'#4a2d35')}}
 }
 // Side walls: brick below, beams in the attic.
 for(const side of [0,1]){
  const x=side?456:0
  rect(x,ATTIC,24,270-ATTIC,ink)
  for(let y=ATTIC;y<250;y+=16){rect(x+1,y+1,22,14,(y/16|0)%2?'#6d3530':'#7d4036');rect(x+1,y+1,22,1,'#b3674c')}
  rect(x,ROOF,24,ATTIC-ROOF,ink);rect(x+1,ROOF,22,ATTIC-ROOF,'#6b3a25');rect(x+3,ROOF,2,ATTIC-ROOF,'#a8653b')
 }
 // Snowy roof edge between the attic and the sky.
 rect(-SIDE,ROOF-10,W,16,ink);rect(-SIDE,ROOF-4,W,9,'#7a4427')
 for(let x=-SIDE;x<W-SIDE;x+=8){const h=9+4*Math.sin(x*.07)+(x+80)*5%4;rect(x,ROOF-12-h/2,8,h+8,'#dfe8ff');rect(x,ROOF-12-h/2,8,3,'#fff');if(x%24===0)rect(x+2,ROOF+3,3,8+(x+80)%7,'#bcd0ff')}
 rect(0,247,480,23,ink)
 for(let j=0;j<3;j++)for(let x=-j%2*20;x<480;x+=40){rect(x,247+j*8,39,7,'#7a4a4a');rect(x,247+j*8,39,1,'#c08468')}
 rect(0,244,480,3,'#ecab50');rect(0,244,480,1,'#ffe598')
 // Santa's sleigh waits on the roof.
 const roofY=-712,k=.62,sx=74,sy=roofY-66
 cut(1067,8,172,107,sx,sy,k,c=>{
  for(const [a,b] of [[0,37],[15,30],[17,14],[23,0],[54,0],[60,18],[66,11],[94,11],[103,27],[128,33],[128,59],[135,61],[160,55],[167,65],[160,77],[170,87],[167,104],[153,107],[7,107],[0,94],[17,88],[17,55],[0,45]])c.lineTo(sx+a*k,sy+b*k)
 })
 for(const l of chimney.platforms)ledge(rect,l)
 return cv
}
function ledge(rect,l){
 const {x,y,w}=l
 if(l.snow){
  rect(x-1,y,w+2,17,ink)
  for(let u=0;u<w;u+=14){rect(x+u,y+7,Math.min(13,w-u),4,'#93493d');rect(x+u,y+12,Math.min(13,w-u),4,'#7b382f')}
  rect(x-2,y,w+4,7,'#dfe8ff');rect(x-2,y,w+4,2,'#fff')
  for(let u=4;u<w-4;u+=13)rect(x+u,y+6,5,3+u%5,'#dfe8ff')
  return
 }
 rect(x+6,y+9,w-12,5,ink)
 for(const u of [x+10,x+w-18]){rect(u,y+9,8,10,ink);rect(u+2,y+9,4,8,'#8d5130')}
 rect(x-1,y,w+2,10,ink);rect(x,y+1,w,7,'#a7472b')
 if(!l.ice){rect(x,y+1,w,2,'#ffe585');rect(x+2,y+3,w-4,1,'#ec8040');return}
 rect(x,y,w,6,'#bfe9ff');rect(x,y,w,2,'#fff')
 for(let u=4;u<w-5;u+=12){rect(x+u,y+5,4,4+u%6,'#bfe9ff');rect(x+u,y+5,1,4+u%6,'#fff')}
}
export function drawChimney(c,camY,time,trees){
 const {rect,glow}=paint(c)
 c.save();c.imageSmoothingEnabled=true
 if(ready(house)&&ready(net)){
  cache??=bake()
  c.drawImage(cache,0,(camY-top)*2,W*2,H*2,-SIDE,camY,W,H)
 }else rect(-SIDE,camY,W,H,'#2c111b')
 const seen=(y,pad=70)=>y>camY-pad&&y<camY+H+pad
 if(seen(220)){
  glow(240,223,50+3*Math.sin(time*10),'#ff922c70')
  for(let j=0;j<11;j++)glow(211+j*6,226-8*Math.sin(j+time*8),7,'#ffbc434b')
 }
 // Embers drift up the chimney. Snow falls outside.
 for(let i=0;i<26;i++){
  const y=244-((time*(16+i%5*5)+i*83)%540),x=40+i*67%400+Math.sin(time+i)*9
  if(seen(y,0)){c.globalAlpha=Math.max(0,(y-ATTIC)/540);rect(x,y,i%3?1:2,i%3?1:2,i%2?'#ffb13d':'#ff6a35')}
 }
 c.globalAlpha=1
 for(let i=0;i<60;i++){
  const y=top+((time*(14+i%6*4)+i*47)%(ROOF-top-8)),x=(i*83+Math.sin(time*.7+i)*14+W)%W-SIDE
  if(seen(y,0))rect(x,y,i%4?1:2,i%4?1:2,'#fff')
 }
 for(let i=0;i<12;i++){const x=20+i*40,y=ATTIC+14+3*Math.sin(i*2);if(seen(y)){rect(x,y,2,3,'#fff3a0');glow(x+1,y+1,7+Math.sin(time*3+i),'#ffc040a0')}}
 for(const l of chimney.platforms)if(l.ice&&seen(l.y)){
  const u=l.x+(time*34)%(l.w-7);rect(u,l.y,7,1,'#8ff5ff');rect(u+2,l.y-3,1,5,'#ffffffcc')
 }
 drawTrees(c,-SIDE,time,trees.filter(t=>seen(t.y,130)))
 c.restore()
}
export function drawClimb(c,g){
 const {rect}=paint(c),t=g.time
 // Warm air is drawn as rising wisps between two grates.
 for(const d of g.level.drafts){
  const h=d.bottom-d.top
  const on=blowing(d,t)
  rect(d.x-2,d.bottom-4,d.w+4,5,ink);for(let u=0;u<d.w;u+=6)rect(d.x+u,d.bottom-3,4,3,on||t*8%2<1&&(t+d.offset)%4.4>3.7?'#ffb13d':'#7a3a22')
  if(!on)continue
  c.fillStyle='#ffb45f1c';c.fillRect(d.x,d.top,d.w,h)
  for(let i=0;i<h/13;i++){
   const y=d.bottom-((t*120+i*13*1.7)%h),x=d.x+6+(i*17)%(d.w-12)+Math.sin(t*4+i)*3
   c.globalAlpha=.35+.3*Math.sin(i*3)**2
   rect(x,y,2,9,'#ffe2ae');rect(x+1,y-5,1,5,'#fff6dd')
  }
  c.globalAlpha=1
  for(let i=0;i<3;i++){const y=d.bottom-24-((t*46+i*34)%Math.min(104,h-30)),x=d.x+d.w/2;rect(x-5,y+3,3,2,'#fff4cc');rect(x-2,y,4,2,'#fff4cc');rect(x+2,y+3,3,2,'#fff4cc')}
 }
 // Toy baskets on ropes.
 for(const l of g.lifts){
  for(const u of [l.x+5,l.x+l.w-7]){rect(u-1,l.low-l.range*2-70,4,l.y-l.low+l.range*2+70,ink);rect(u,l.low-l.range*2-70,2,l.y-l.low+l.range*2+70,'#d9a861')}
  rect(l.x-1,l.y,l.w+2,17,ink);rect(l.x,l.y+1,l.w,4,'#ffe08a')
  for(let u=0;u<l.w;u+=8)for(let j=0;j<2;j++)rect(l.x+u,l.y+6+j*5,7,4,(u/8+j)%2?'#c98343':'#a8632f')
  for(let u=3;u<l.w-3;u+=12)rect(l.x+u,l.y+2,2,2,sweets[(u/12|0)%4])
 }
 for(const d of g.fight?[]:g.level.drops){
  const s=dropAt(g.level,d,t)
  if(s.warn){for(let i=0;i<5;i++)rect(d.x-9+i*4,d.y+2+((t*70+i*9)%22),2,2,'#eaf2ff');rect(d.x-11,d.y-2+Math.round(Math.sin(t*50)),22,7,'#dfe8ff')}
  else if(s.y!==null&&d.broken!==s.cycle){
   rect(d.x-11,s.y-19,22,18,ink);rect(d.x-13,s.y-15,26,11,ink)
   rect(d.x-10,s.y-18,20,16,'#dfe8ff');rect(d.x-12,s.y-14,24,9,'#dfe8ff');rect(d.x-7,s.y-17,9,4,'#fff');rect(d.x-6,s.y-5,15,3,'#9db5ee')
  }
 }
}
