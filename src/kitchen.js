// The kitchen backdrop reuses the approved house concept, cropped piece by piece.
import {net,parlor,house,ready,paint,drawTrees} from './route.js'
import {W,CEILING} from './view.js'
import {kitchen,floor} from './levels.js'
import {steam,trainX} from './hazards.js'
import {fakeGift} from './sprites.js'

const ink='#1d1022',S=.79,TOP=89
const cache=[]
// Crop coordinates are measured from the kitchen's top left corner in house.png.
function bake(i){
 const cv=document.createElement('canvas')
 cv.width=960;cv.height=(270-CEILING)*2
 const c=cv.getContext('2d');c.scale(2,2);c.translate(0,-CEILING)
 const {rect,glow,piece}=paint(c),left=i*480
 const cut=(sx,sy,sw,sh,x,y,flip=false,k=S)=>{
  c.save()
  if(flip){c.translate(x+sw*k,0);c.scale(-1,1);x=0}
  c.drawImage(house,148+sx,470+sy,sw,sh,x,y,sw*k,sh*k)
  c.restore()
 }
 const framed=(sx,sy,sw,sh,x,y,flip)=>{
  const w=sw*S,h=sh*S
  rect(x-5,y-5,w+10,h+10,ink);rect(x-4,y-4,w+8,h+8,'#6b3a25');rect(x-4,y-4,w+8,1,'#d99a55');rect(x-1,y-1,w+2,h+2,ink)
  cut(sx,sy,sw,sh,x,y,flip)
 }
 // Cut round an object so its old background does not show.
 const outline=(points,sx,sy,sw,sh,x,y)=>{
  c.save();c.beginPath();for(const [a,b] of points)c.lineTo(x+a*S,y+b*S)
  c.closePath();c.clip();cut(sx,sy,sw,sh,x,y);c.restore()
 }
 const lamp=x=>{
  rect(x+39,CEILING+6,2,46-CEILING,ink);glow(x+39,86,50,'#ffd06a44')
  outline([[47,0],[53,0],[56,10],[63,25],[82,42],[81,48],[59,55],[41,55],[19,48],[18,42],[36,25],[44,10]],195,0,118,84,x,46)
 }
 // Green plank wall with a tiled splashback.
 rect(0,CEILING,480,270-CEILING,'#26352c')
 for(let x=0;x<480;x+=16){
  rect(x,CEILING,1,244-CEILING,'#14201d');rect(x+1,CEILING,1,244-CEILING,'#3a4d38');rect(x+9,CEILING+(x*31)%70,1,26,'#1a282388')
  rect(x+7,(x*53)%170,1,34,'#1a282388');rect(x+11,(x*29)%190,1,20,'#31443488')
 }
 for(let y=146;y<190;y+=9)for(let x=-((y-146)/9%2)*9;x<480;x+=18){
  rect(x,y,18,9,'#5a3328');rect(x+1,y+1,16,7,(x*7+y*3)%5<2?'#a8653b':'#94542f');rect(x+1,y+1,16,1,'#c98550')
 }
 rect(0,143,480,3,ink);rect(0,144,480,1,'#8b5a3a')
 // Snowy windows above the counters.
 for(const x of i%2?[190]:[14,372]){
  rect(x-3,27,96,82,ink);piece(parlor,182,0,123,101,x-1,29,92,78,i===2)
  rect(x-6,26,102,5,ink);rect(x-5,27,100,3,'#b8793f')
  rect(x-6,105,102,6,ink);rect(x-5,106,100,3,'#7d4a2c');rect(x-5,106,100,1,'#d99a55')
 }
 // Cupboards run along the floor. Walkable counters are repainted in front.
 for(let x=-4;x<480;x+=94)cut(4,135,120,60,x,floor-61+2,(x/94|0)%2===1)
 c.fillStyle='#120b1f70';c.fillRect(0,183,480,61)
 // Hanging cabinets, hood, shelves and lamp.
 const decor=[
  ()=>{framed(5,4,93,95,124,62);framed(326,3,89,74,272,58)},
  ()=>{outline([[21,0],[69,0],[69,28],[90,58],[90,70],[1,70],[1,58],[21,28]],103,0,92,72,145,86);rect(163,CEILING,38,88-CEILING,ink);rect(165,CEILING,34,88-CEILING,'#50455e');rect(168,CEILING,3,88-CEILING,'#7c6d89');for(const y of [-60,-10])rect(163,y,38,3,'#7c6d89');framed(326,3,89,74,18,58);framed(5,4,93,95,390,62)},
  ()=>{lamp(112);lamp(330)},
  ()=>{framed(326,3,89,74,24,58);framed(5,4,93,95,318,62,true)}
 ]
 decor[i%4]()
 // A high plate rail fills the taller wall.
 rect(0,-14,480,9,ink);rect(0,-13,480,5,'#6b3a25');rect(0,-13,480,1,'#d99a55')
 for(let n=0;n<5;n++){const x=14+n*96;if(i%4===1&&n===1||i%4===1&&n===2)continue;if((n+i)%2)cut(5,4,93,38,x,-13-30);else cut(326,3,58,74,x+12,-13-59)}
 for(let x of [0,472]){
  rect(x,CEILING,8,244-CEILING,ink);rect(x+1,CEILING,6,244-CEILING,'#6b3a25');rect(x+2,CEILING,1,244-CEILING,'#b06a3c')
  for(let y of [-40,21,135,220]){rect(x,y,8,6,ink);rect(x,y+1,8,3,'#e2a354')}
 }
 // Ceiling beam and garland.
 rect(0,CEILING,480,8,ink);rect(0,CEILING,480,6,'#6b3a25');rect(0,CEILING+5,480,1,'#b06a3c')
 for(let x=0;x<480;x+=7){
  const y=CEILING+9+10*Math.sin((x%120)/120*Math.PI)
  rect(x,y,8,4,'#122833');rect(x+1,y-1,6,4,'#2d6341');rect(x+2,y,2,1,'#9ebe48')
 }
 // Checkerboard tiles.
 rect(0,244,480,26,ink)
 for(let j=0;j<3;j++)for(let x=0;x<480;x+=20){
  const light=(x/20+j)%2===0
  rect(x,247+j*8,19,7,light?'#d9b48a':'#8c3434');rect(x,247+j*8,19,1,light?'#f6dcae':'#b54a42')
 }
 rect(0,244,480,3,'#ecab50');rect(0,244,480,1,'#ffe598')
 rect(0,CEILING,480,186-CEILING,'#0f081d40')
 for(const l of kitchen.platforms.filter(l=>l.counter&&l.x<left+480&&l.x+l.w>left)){
  const x=l.x-left
  c.save();c.beginPath();c.rect(x,l.y,l.w,57);c.clip()
  const start=x+(l.w%95)/2-95
  for(let n=0;n<l.w/95+2;n++)cut(4,124,120,72,start+n*95,l.y+1,n%2===1)
  c.restore()
  rect(x,l.y+8,1,49,ink);rect(x+l.w-1,l.y+8,1,49,ink)
 }
 if(i===1){cut(122,122,71,75,164,187);glow(192,222,34,'#ff9a3a66')}
 for(const l of kitchen.platforms.filter(l=>l.x<left+480&&l.x+l.w>left))ledge(rect,l,l.x-left)
 for(const [a,b] of kitchen.ice)if(a<left+480&&b>left){puddle(rect,a-left,b-a)}
 return cv
}
const sweets=['#ff4f7b','#51d6c0','#ffd35b','#c27bff']
function ledge(rect,l,x){
 if(!l.counter){
  rect(x+4,l.y+6,l.w-8,8,ink);rect(x+6,l.y+7,l.w-12,5,'#6b3a25')
  for(const u of [x+10,x+l.w-18]){rect(u,l.y+12,8,9,ink);rect(u+2,l.y+12,4,7,'#8d5130')}
 }
 rect(x-1,l.y,l.w+2,10,ink)
 rect(x,l.y+1,l.w,7,l.counter?'#b97a52':'#a7472b')
 if(!l.ice){rect(x,l.y+1,l.w,2,'#ffe585');rect(x+2,l.y+3,l.w-4,1,'#ec8040');return}
 rect(x,l.y+1,l.w,5,'#ffd9ea');rect(x,l.y,l.w,2,'#ffffff')
 for(let u=3;u<l.w-5;u+=11){
  const d=3+(u*7)%6
  rect(x+u-1,l.y+6,7,d,'#b65f87');rect(x+u,l.y+5,5,d,'#ffd9ea');rect(x+u,l.y+5,1,d,'#fff')
  rect(x+u+7,l.y+3,2,2,sweets[(u/11|0)%4])
 }
}
function puddle(rect,x,w){
 rect(x-5,245,w+10,7,'#b65f87');rect(x-4,244,w+8,7,'#ffd9ea');rect(x-1,244,w+2,2,'#fff')
 for(let u=6;u<w-8;u+=17){rect(x+u,250,10,3+(u%3),'#ffd9ea');rect(x+u+4,247,2,2,sweets[(u/17|0)%4])}
}
export function drawKitchen(c,cameraX,time,trees){
 const {rect,glow}=paint(c)
 const loaded=ready(house)&&ready(net)&&ready(parlor)
 c.save();c.imageSmoothingEnabled=true
 for(let i=Math.max(0,Math.floor(cameraX/480));i<6&&i*480<cameraX+W;i++){
  c.save();c.translate(i*480,0)
  if(loaded)c.drawImage(cache[i]??=bake(i),0,CEILING,480,270-CEILING)
  else{rect(0,CEILING,480,270-CEILING,'#26352c');rect(0,244,480,26,'#cd7252')}
  for(let x=3;x<480;x+=14){
   const y=CEILING+13+10*Math.sin(((x-3)%120)/120*Math.PI)
   if(Math.sin(time*3+x)>.1){rect(x,y-1,2,2,'#fff9ad');glow(x+1,y,6,'#ffc040b8')}
  }
  if(i===1)glow(192,224,26+3*Math.sin(time*9),'#ffa23e55')
  if(i%4===2)for(const x of [152,370])glow(x,88,40+2*Math.sin(time*2),'#ffd06a30')
  c.restore()
 }
 // Moving glints make the slippery surfaces easy to spot.
 const slick=[...kitchen.platforms.filter(l=>l.ice).map(l=>[l.x,l.w,l.y]),...kitchen.ice.map(([a,b])=>[a,b-a,floor])]
 for(const [x,w,y] of slick)for(let j=0;j<w/70;j++){
  const u=x+(time*34+j*70)%w
  rect(u,y,Math.min(7,x+w-u),1,'#8ff5ff');rect(u+2,y-3,1,5,'#ffffffcc')
 }
 drawTrees(c,cameraX,time,trees)
 c.restore()
}
export function drawProps(c,g){
 const t=g.time,{rect}=paint(c)
 const box=(x,y,w,h,k)=>{rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,k);rect(x,y,w,1,'#ffffff77')}
 for(const toy of g.toys){
  c.save();c.translate(Math.round(toy.kind==='train'?trainX(toy,t):toy.x),toy.y??floor)
  if(toy.kind==='blocks'){
   for(const [x,y,k,trim] of [[-20,-18,'#c93648','#ffe08a'],[1,-18,'#1d7d86','#ffe9c4'],[-10,-37,'#2c8a4d','#ffd35b']]){
    box(x,y,19,18,k);rect(x-1,y+3,21,2,trim)
    rect(x+5,y+7,9,8,'#8a4b25');rect(x+6,y+7,7,7,'#e3a05c');rect(x+7,y+9,2,2,'#5a2c1c');rect(x+10,y+11,2,2,'#5a2c1c')
   }
  }else if(toy.kind==='train'){
   // A rolling pin with grain bands that move as it turns.
   box(-27,-11,8,6,'#c4373f');box(19,-11,8,6,'#c4373f')
   box(-19,-17,38,16,'#dca063');rect(-19,-4,38,3,'#a0643a')
   const roll=toy.range*Math.sin(1.8*t)*.5
   for(let i=0;i<3;i++){const y=((i*5+roll)%15+15)%15;rect(-17,-16+y,34,1,'#b97843')}
   rect(-14,-15,12,2,'#ffe2ac')
   for(let i=0;i<4;i++)rect(-22+i*13+3*Math.sin(t*9+i),-1-(i%2),3,1,'#fff6e0')
  }else{
   const s=steam(toy,t),blow=s<1,warn=s>2.7,shake=blow||warn?Math.round(Math.sin(t*50)):0
   c.translate(shake,0)
   rect(-13,-3,26,3,ink);rect(-11,-2,22,2,'#ff8a2e')
   box(-12,-13,24,11,'#d8483a');rect(-12,-5,24,3,'#93283a');rect(-9,-12,4,6,'#ff9a78')
   box(-17,-11,4,4,'#3c2a3c');box(13,-11,4,4,'#3c2a3c')
   const lid=blow?-5:warn?-Math.abs(shake)*2:0
   box(-13,-16+lid,26,3,'#f0a94a');box(-2,-19+lid,4,3,'#ffe08a')
   if(blow)for(let i=0;i<16;i++){
    const f=(i/16+s*1.7)%1,w=6+f*16
    c.globalAlpha=(1-f)*.75;rect(-w/2+Math.sin(i*5+t*9)*5*f,-18-f*88,w,7,i%3?'#fff':'#cfe9f5')
   }else if(warn){c.globalAlpha=.8;rect(-3,-27-((t*30)%8),5,4,'#fff')}
   c.globalAlpha=1
  }
  c.restore()
 }
 for(const f of g.fakes){
  c.save();c.translate(Math.round(f.x),f.y);c.scale(1.45,1.45)
  c.rotate(Math.sin(f.age*9)*.09);fakeGift(c,0,0);c.restore()
 }
}
// Signals above and around elves that are about to use their job.
export function drawTell(c,e,t){
 const {rect}=paint(c),x=Math.round(e.x),y=Math.round(e.y)
 if(e.rev>0||e.charge>0||e.voice===6&&e.carrying)for(let i=0;i<4;i++){
  const f=(i/4+t*3)%1
  c.globalAlpha=1-f;rect(x-e.dx*(10+f*20),y-4-f*7-i%2*2,4+f*4,3+f*3,'#fff1dc');c.globalAlpha=1
 }
 if(e.call>0)for(let i=0;i<3;i++){
  const r=((t*38+i*13)%39)
  c.globalAlpha=1-r/39;c.strokeStyle='#ffe374';c.lineWidth=2
  c.beginPath();c.arc(x+e.dx*12,y-25,r,-.7+(e.dx<0?Math.PI:0),.7+(e.dx<0?Math.PI:0));c.stroke();c.globalAlpha=1
 }
 if(e.slip>0)for(let i=0;i<4;i++){
  const a=t*5+i*Math.PI/2
  rect(x+Math.cos(a)*15,y-35+Math.sin(a)*4,3,3,'#ffe374')
 }
 if(e.stun&&Math.abs(e.slide||0)>25)for(let i=1;i<5;i++)rect(x-Math.sign(e.slide)*(12+i*6),y-3-i%2*5,7,1,'#fff')
}
