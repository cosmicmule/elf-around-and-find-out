// The coal cellar, the first level. Placeholder scenery drawn in code until Codex paints the cellar
// (see "Art requests for Codex" in ROADMAP.md). Santa works down from the coal chute at the top to the floor.
import {paint} from './route.js'
import {cellar} from './levels.js'
import {W,H} from './view.js'
const ink='#1d1022',SIDE=(W-480)/2,FLOOR=244
const hash=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
function ledge(rect,l){
 const {x,y,w}=l
 if(l.brittle||l.crumble)return
 rect(x+8,y+9,w-16,4,ink)
 for(const u of [x+8,x+w-16]){rect(u,y+9,8,14,ink);rect(u+2,y+9,4,12,'#5a3a26')}
 rect(x-1,y,w+2,10,ink);rect(x,y+1,w,7,l.crumble?'#6b4a34':'#8a5a36')
 rect(x,y+1,w,2,l.crumble?'#9a7a5a':'#d9a35f')
 for(let u=x+14;u<x+w-6;u+=24)rect(u,y+3,1,5,ink)
 if(l.crumble)for(let u=x+9;u<x+w-6;u+=17)rect(u,y+4,4,1,'#2a1a14')
}
export function drawCellar(c,camY,time){
 const {rect,glow}=paint(c)
 const seen=(y,pad=60)=>y>camY-pad&&y<camY+H+pad
 rect(-SIDE,camY,W,H,'#1a1420')
 // Rough stone blocks, darker the deeper Santa goes.
 const r0=Math.floor((camY-20)/22),r1=Math.ceil((camY+H+20)/22)
 for(let r=r0;r<=r1;r++){
  const y=r*22,off=r%2?0:18
  for(let x=-SIDE-off;x<W-SIDE;x+=36){
   const k=hash(x,r),shade=Math.max(0,Math.min(1,(y+1100)/1400))
   rect(x,y,35,21,ink)
   rect(x+1,y+1,33,19,k<.33?'#3a3040':k<.66?'#332a3a':'#2e2636')
   rect(x+1,y+1,33,1,'#4c4256')
   if(k>.86)rect(x+8,y+6,6,4,'#251e2c')
   if(shade>.6&&k<.2)rect(x+20,y+12,8,3,'#1e1820')
  }
 }
 // Side walls: brick pillars with arches every so often.
 for(const x of [10,452])for(let y=Math.floor(camY/12)*12;y<camY+H;y+=12)rect(x,y,18,11,(y/12)%2?'#4a2a2a':'#53302e')
 for(let a=-1080;a<FLOOR;a+=240)if(seen(a,140)){
  c.save();c.globalAlpha=.55
  for(let i=0;i<14;i++){const ang=Math.PI+i*Math.PI/13;rect(240+Math.cos(ang)*170,a+40+Math.sin(ang)*60,10,8,'#4a2a2a')}
  c.restore()
 }
 // The coal chute Santa crashed down, with a heap of soot below it.
 if(seen(-1160,120)){
  rect(60,-1240,70,140,ink);rect(64,-1240,62,136,'#2a2230');for(let y=-1236;y<-1104;y+=10)rect(64,y,62,1,'#3d3248')
  for(let i=0;i<16;i++)rect(70+i*4,-1106-Math.abs(Math.sin(i))*8,5,8,'#141018')
 }
 // Pipes run along the walls and drip.
 for(const [py,x0,x1] of [[-1000,30,450],[-690,30,300],[-350,180,450],[-60,30,450]])if(seen(py)){
  rect(x0,py-1,x1-x0,9,ink);rect(x0,py,x1-x0,7,'#6c5a4a');rect(x0,py,x1-x0,2,'#a08a6a')
  for(let x=x0+30;x<x1;x+=70){rect(x-2,py-2,4,11,'#4a3c30');const d=(time*40+x)%80;if(d<60)rect(x,py+9+d,1,2,'#8fb8d8')}
 }
 // Jars of pickles on old shelves, barrels and crates.
 for(const [x,y] of [[300,-1150],[80,-930],[340,-700],[60,-470],[300,-260],[90,-120]])if(seen(y)){
  rect(x,y,90,3,'#5a3a26');for(let i=0;i<6;i++){rect(x+3+i*14,y-14,11,14,ink);rect(x+4+i*14,y-13,9,12,['#3d6b3a','#7a4a2a','#8a2a3a'][i%3]);rect(x+5+i*14,y-12,2,6,'#ffffff33')}
 }
 for(const [x,y] of [[400,-1100],[70,-800],[380,-500],[160,-320],[420,-20]])if(seen(y)){
  rect(x-12,y-30,26,30,ink);rect(x-11,y-29,24,28,'#6b4428');for(const u of [-24,-10])rect(x-11,y+u,24,3,'#3a2a20')
 }
 // The boiler, halfway down, that blows the steam.
 if(seen(-500,160)){
  rect(380,-600,90,160,ink);rect(383,-597,84,154,'#5a3030');rect(383,-597,84,4,'#8a4a40')
  for(let i=0;i<6;i++)rect(388+i*13,-580,4,4,'#b07050')
  rect(400,-520,46,30,ink);rect(403,-517,40,24,'#2a0a0a');glow(423,-505,30+3*Math.sin(time*8),'#ff7a2a88');rect(406,-506,34,10,'#ff9b3d')
 }
 // Coal heaps on the floor, where Cole lives.
 if(seen(FLOOR,80)){
  rect(-SIDE,FLOOR,W,40,'#120e16');rect(-SIDE,FLOOR,W,2,'#3d3650')
  for(let i=0;i<40;i++){const x=40+i*11,h=4+hash(i,3)*16*(i<8||i>32?1.6:.6);rect(x,FLOOR-h,10,h,ink);rect(x+1,FLOOR-h+1,8,h-1,i%2?'#2c2838':'#3d3650')}
 }
 for(const l of cellar.platforms)if(seen(l.y))ledge(rect,l)
 // Dust drifts down through the dark.
 for(let i=0;i<30;i++){const y=camY+((time*(8+i%5*3)+i*53)%H),x=-SIDE+(i*97)%W;rect(x,y,1,1,'#8a809a')}
}
// The dark: only a small circle of light around Santa, plus the lamp posts and the boiler.
export function drawCellarDark(c,g){
 const p=g.player,x=p.x,y=p.y-24
 c.save()
 const fog=c.createRadialGradient(x,y,40,x,y,135)
 fog.addColorStop(0,'rgba(6,3,10,0)');fog.addColorStop(.45,'rgba(6,3,10,.6)');fog.addColorStop(1,'rgba(6,3,10,.93)')
 c.fillStyle=fog;c.fillRect(x-700,y-600,1400,1200)
 c.globalCompositeOperation='lighter'
 {const w=c.createRadialGradient(x,y,4,x,y,70);w.addColorStop(0,'#ffcf6a26');w.addColorStop(1,'#00000000');c.fillStyle=w;c.fillRect(x-80,y-80,160,160)}
 for(const k of g.checks||[]){const lit=k.lit||k.on;const r=c.createRadialGradient(k.x,k.y-40,4,k.x,k.y-40,lit?70:36);r.addColorStop(0,lit?'#ffcf6a40':'#ffcf6a18');r.addColorStop(1,'#00000000');c.fillStyle=r;c.fillRect(k.x-80,k.y-120,160,160)}
 const r=c.createRadialGradient(423,-505,6,423,-505,90);r.addColorStop(0,'#ff7a2a40');r.addColorStop(1,'#00000000');c.fillStyle=r;c.fillRect(330,-600,190,190)
 c.restore()
}
