// The coal cellar, the first level. Santa works down from the coal chute at the top to the floor.
// Codex painted art/rooms/cellar.png and art/cellar/. The older code drawings remain as loading fallbacks.
import {alive} from './moves.js'
import {cellarMoves} from './alive-rooms.js'
import {picture} from './picture.js'
import {paint} from './route.js'
import {cellar,blowing} from './levels.js'
import {dropAt} from './hazards.js'
import {drawClimb} from './chimney.js'
import {W,H} from './view.js'
const ink='#1d1022',SIDE=(W-480)/2,FLOOR=244
const hash=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
const art={}
if(typeof Image!=='undefined')for(const name of ['cole','ledges','pile','lumps','warning','lift','chain','grate','steam','fall-room','fall-santa','fall-arm-l','fall-arm-r','fall-sack','fall-lamp','fall-pile','fall-lumps','wall']){
 art[name]=new Image();art[name].src=picture(name==='wall'?'rooms/cellar':'cellar/'+name)
}
export const cellarArt=Object.values(art)
// Codex's cellar pictures by name, or null while one is still loading.
export const sprite=name=>art[name]?.complete&&art[name].naturalWidth?art[name]:null
// Rows of ledges.png: 0 sound, 1 crumbling, 2 to 5 the boss shelves as they wear out. Cells are 32 source pixels, drawn at half size.
export function plank(c,l,row,dx=0){
 const im=sprite('ledges')
 if(!im)return false
 const x=Math.round(l.x+dx),cell=(col,sw,a,b=l.y)=>c.drawImage(im,col*32,row*32,sw,32,a,b,sw/2,16)
 c.save();c.imageSmoothingEnabled=false
 if(row<5)for(const u of [x+3,x+l.w-17])cell(3,32,u,l.y+8)
 for(let u=16;u<l.w-16;u+=16)cell(1,Math.min(16,l.w-16-u)*2,x+u)
 cell(0,32,x);cell(2,32,x+l.w-16);c.restore()
 return true
}
function ledge(rect,l,c){
 const {x,y,w}=l
 if(l.brittle||l.crumble||plank(c,l,0))return
 rect(x+8,y+9,w-16,4,ink)
 for(const u of [x+8,x+w-16]){rect(u,y+9,8,14,ink);rect(u+2,y+9,4,12,'#5a3a26')}
 rect(x-1,y,w+2,10,ink);rect(x,y+1,w,7,l.crumble?'#6b4a34':'#8a5a36')
 rect(x,y+1,w,2,l.crumble?'#9a7a5a':'#d9a35f')
 for(let u=x+14;u<x+w-6;u+=24)rect(u,y+3,1,5,ink)
 if(l.crumble)for(let u=x+9;u<x+w-6;u+=17)rect(u,y+4,4,1,'#2a1a14')
}
// The painted shaft is 480 wide. Its own brick edges are mirrored to fill the sides of the view.
function drawWall(c,camY,time,im){
 const {rect,glow}=paint(c),seen=(y,pad=60)=>y>camY-pad&&y<camY+H+pad
 const sy=Math.max(0,(camY-cellar.top)*2),h=Math.min(H,FLOOR-camY),sh=Math.min(h*2,im.naturalHeight-sy)
 c.save();c.imageSmoothingEnabled=false
 rect(-SIDE,camY,W,H,'#140f24')
 c.drawImage(im,0,sy,960,sh,0,camY,480,sh/2)
 for(const [edge,sx] of [[0,0],[960,960-SIDE*2]]){c.save();c.translate(edge,0);c.scale(-1,1);c.drawImage(im,sx,sy,SIDE*2,sh,edge?480-SIDE:0,camY,SIDE,sh/2);c.restore()}
 alive(c,im,cellarMoves,time,{k:2,top:cellar.top,up:camY,down:camY+H})
 rect(-SIDE,camY,SIDE,H,'#0b0718a8');rect(480,camY,SIDE,H,'#0b0718a8')
 // Paving below the floor line, where the painting stops.
 if(camY+H>FLOOR){
  rect(-SIDE,FLOOR,W,30,ink);rect(-SIDE,FLOOR,W,2,'#a678d0')
  for(let j=0;j<3;j++)for(let x=-SIDE-j%2*22;x<W-SIDE;x+=44){rect(x,FLOOR+2+j*11,43,10,hash(x,j)<.5?'#3a2c66':'#33265a');rect(x,FLOOR+2+j*11,43,1,'#57448c')}
 }
 if(seen(-333,90))glow(382,-333,60+4*Math.sin(time*8),'#ff8a2a44')
 // What Cole wants, on the sign over his workbench.
 if(seen(-180)){
  c.font='bold 11px Fredoka,sans-serif';c.textAlign='center'
  for(const [text,y] of [['TALLER STOOLS',-182],['OR NO COAL!',-169]]){c.fillStyle='#2a120c';c.fillText(text,175,y+1);c.fillStyle='#ffe0a0';c.fillText(text,174,y)}
 }
 for(const l of cellar.platforms)if(seen(l.y))ledge(rect,l,c)
 for(let i=0;i<30;i++){const y=camY+((time*(8+i%5*3)+i*53)%H),x=-SIDE+(i*97)%W;rect(x,y,1,1,'#b9a8e0')}
 c.restore()
}
// The coal lift, the steam vent and falling coal.
export function drawCellarProps(c,g){
 const lift=sprite('lift'),chain=sprite('chain'),grate=sprite('grate'),steam=sprite('steam'),lumps=sprite('lumps'),warning=sprite('warning')
 if(!lift||!chain||!grate||!steam||!lumps||!warning){drawClimb(c,g);return}
 const t=g.time
 c.save();c.imageSmoothingEnabled=false
 for(const d of g.level.drafts){
  const mid=d.x+d.w/2
  if(blowing(d,t)){
   const f=Math.floor(t*8)%4
   // Wisps stack to the top of the draft and drift upward as they fade.
   c.save();c.beginPath();c.rect(d.x-4,d.top,d.w+8,d.bottom-d.top);c.clip()
   for(let i=-1,y=d.bottom-64;y>d.top-64;y-=56,i++){c.globalAlpha=Math.max(.25,.95-i*.25);c.drawImage(steam,((f+i+4)%4)*72,0,72,128,mid-18,Math.round(y-(t*60)%8),36,64)}
   c.restore()
  }else if((t+d.offset)%4.4>3.7){c.globalAlpha=.6;c.drawImage(steam,Math.floor(t*10)%4*72,80,72,48,mid-18,d.bottom-24,36,24);c.globalAlpha=1}
  c.drawImage(grate,mid-18,d.bottom-3,36,8)
 }
 for(const l of g.lifts){
  for(const u of [l.x+5,l.x+l.w-11])for(let y=l.y-12;y>l.low-l.range*2-70;y-=12)c.drawImage(chain,u,Math.round(y),6,12)
  c.drawImage(lift,l.x,Math.round(l.y),64,18)
 }
 for(const d of g.fight?[]:g.level.drops){
  const s=dropAt(g.level,d,t)
  if(s.warn)c.drawImage(warning,Math.floor(t*10)%4*48,0,48,32,d.x-12,d.y+2,24,16)
  else if(s.y!==null&&d.broken!==s.cycle)c.drawImage(lumps,(s.cycle%3+3)%3*20,0,20,16,d.x-12,Math.round(s.y-19),24,19)
 }
 c.restore()
}
export function drawCellar(c,camY,time){
 if(sprite('wall')){drawWall(c,camY,time,sprite('wall'));return}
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
 for(const l of cellar.platforms)if(seen(l.y))ledge(rect,l,c)
 // Dust drifts down through the dark.
 for(let i=0;i<30;i++){const y=camY+((time*(8+i%5*3)+i*53)%H),x=-SIDE+(i*97)%W;rect(x,y,1,1,'#8a809a')}
}
// The dark. Santa carries a circle of light. The painted wall lamps, the boiler, lit lamp posts and Cole's helmet open smaller ones.
const sconces=[[38,-1098],[443,-1098],[38,-813],[443,-813],[38,-468],[443,-468],[38,-147],[443,-147]]
let dark=null
export function drawCellarDark(c,g,camY){
 const p=g.player,t=g.time
 if(!dark){dark=document.createElement('canvas');dark.width=W;dark.height=H}
 const d=dark.getContext('2d')
 d.globalCompositeOperation='source-over';d.clearRect(0,0,W,H);d.fillStyle='rgba(6,3,14,.8)';d.fillRect(0,0,W,H)
 d.globalCompositeOperation='destination-out'
 const light=(x,y,r,k,core=.25)=>{
  x+=SIDE;y-=camY
  if(y<-r||y>H+r)return
  const f=d.createRadialGradient(x,y,r*core,x,y,r);f.addColorStop(0,'rgba(0,0,0,'+k+')');f.addColorStop(1,'rgba(0,0,0,0)')
  d.fillStyle=f;d.fillRect(x-r,y-r,r*2,r*2)
 }
 light(p.x,p.y-24,138,1,.3)
 sconces.forEach(([x,y],i)=>light(x,y,50+2*Math.sin(t*7+i*2),.62,.1))
 light(382,-333,82+4*Math.sin(t*8),.8)
 for(const k of g.checks||[])light(k.x,k.y-50,k.lit?78:30,k.lit?.85:.4)
 const b=g.fight
 if(b&&b.kind==='cole')light(b.x,b.y-(b.state==='burrow'?10:40),52,.75)
 c.drawImage(dark,-SIDE,camY,W,H)
 // A little warmth around Santa.
 c.save();c.globalCompositeOperation='lighter'
 const w=c.createRadialGradient(p.x,p.y-24,4,p.x,p.y-24,70);w.addColorStop(0,'#ffcf6a1c');w.addColorStop(1,'#00000000');c.fillStyle=w;c.fillRect(p.x-70,p.y-94,140,140)
 c.restore()
}
