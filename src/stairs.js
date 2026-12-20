// The grand staircase. One tall picture from the front hall up to the glass dome.
// Codex painted the five walls, stacked from the bottom up. The stairs, landings and lamps are always drawn here.
import {alive} from './moves.js'
import {stairsMoves} from './alive-rooms.js'
import {picture} from './picture.js'
import {paint,ready} from './route.js'
import {stairs,floor} from './levels.js'
import {W,H} from './view.js'
import {shopArt} from './workshop.js'
const ink='#1d1022',SIDE=(W-480)/2,top=stairs.top,TOP=stairs.arena.y
const load=url=>{if(typeof Image==='undefined')return null;const im=new Image();im.src=picture(url);return im}
const gallery=load('rooms/gallery'),walls=[]
// Top edge and height of each wall, from the front hall to the glass dome.
const stack=[[-36,306],[-336,300],[-816,480],[-1266,450],[-1538,272]]
export function fetchStairs(){for(let i=walls.length;i<5;i++)walls.push(load('rooms/stairs-'+i));return [...walls,gallery]}
fetchStairs.drop=()=>{walls.length=0;if(cache){cache.width=cache.height=0;cache=null}}
// Each part of the stairwell has its own paper and pictures.
const zones=[
 {y:270,k:'#24483a',m:'#2f5a48',wood:'#6a3524'},
 {y:deck(2)-40,k:'#6b1f30',m:'#7d2a3c',wood:'#5a2a20'},
 {y:deck(5)+20,k:'#1c3566',m:'#274680',wood:'#5a3524'},
 {y:deck(9)+20,k:'#46296a',m:'#573580',wood:'#4a2a38'},
 {y:TOP+50,k:'#101a4a',m:'#18255c',wood:'#3a2a48'}
]
function deck(i){return floor-120*i}
let cache=null
// The flights cut across the walls in thin steps, so that nothing behind one is bent.
const solid=[...stairs.platforms,...stairs.runs.flatMap(f=>Array.from({length:24},(_,i)=>({x:Math.min(f.x1,f.x2)+Math.abs(f.x2-f.x1)*i/24,w:Math.abs(f.x2-f.x1)/24,y:f.y1+(f.y2-f.y1)*(f.x2>f.x1?i+.5:23.5-i)/24})))]
function bake(){
 const cv=document.createElement('canvas');cv.width=W*2;cv.height=(270-top)*2
 const c=cv.getContext('2d');c.scale(2,2);c.translate(SIDE,-top)
 const {rect,glow}=paint(c),box=(x,y,w,h,k,lit)=>{rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,k);if(lit)rect(x,y,w,2,lit)}
 const painted=walls.every(ready);cv.painted=painted
 if(painted){c.imageSmoothingEnabled=true;stack.forEach(([y,h],i)=>c.drawImage(walls[i],-SIDE,y,W,h));c.imageSmoothingEnabled=false;rect(-SIDE,top,W,270-top,'#0d061a33')
  // The pillars cast a shadow on the house wall. It hides the straight cut where the painted side panels begin.
  for(const [x,d] of [[0,-1],[480,1]]){const g=c.createLinearGradient(x,0,x+d*34,0);g.addColorStop(0,'#0d061af2');g.addColorStop(.35,'#0d061ab0');g.addColorStop(1,'#0d061a00');rect(Math.min(x,x+d*34),top,34,270-top,g)
   rect(x-1.5,top,3,270-top,ink)}
 }
 else{
 zones.forEach((z,i)=>{
  const end=zones[i+1]?.y??top
  rect(-SIDE,end,W,z.y-end,z.k)
  // Damask, one shape for each floor of the house.
  for(let y=Math.ceil(end/22)*22;y<z.y;y+=22)for(let x=-SIDE+(Math.abs(y/22)%2)*14;x<480+SIDE;x+=28){if(i===4){rect(x,y,1,1,'#dfe6ff');continue}rect(x-1,y-6,3,12,z.m);rect(x-4,y-2,9,3,z.m);if(i%2)rect(x-3,y+4,7,2,z.m);else rect(x-3,y-5,7,2,z.m)}
  box(-SIDE,end,W,9,'#8d5130','#ffd27a')
 })
 // Pictures and windows from the approved paintings.
 c.imageSmoothingEnabled=true
 const art=(im,sx,sy,sw,sh,x,y,k)=>{if(ready(im)){const w=sw*k,h=sh*k;rect(x+3,y+4,w,h,'#0d061a66');c.drawImage(im,sx,sy,sw,sh,x,y,w,h)}}
 const frame=(im,sx,sy,sw,sh,x,y,k)=>{box(x-5,y-5,sw*k+10,sh*k+10,'#a8642f','#ffd27a');art(im,sx,sy,sw,sh,x,y,k)}
 art(gallery,282,200,252,294,66,deck(3)-104,.26);art(gallery,576,172,320,342,326,deck(3)+26,.26);art(gallery,934,142,356,376,66,deck(5)+24,.26)
 frame(shopArt,170,190,245,310,205,deck(1)-70,.24);frame(shopArt,1262,190,245,310,334,deck(7)-64,.24);frame(shopArt,170,190,245,310,90,deck(8)-40,.24)
 for(const [x,y] of [[110,deck(11)+30],[320,deck(12)+36]]){
  // Round stained-glass windows.
  glow(x,y,64,'#9fd0ff44');for(const [r,k] of [[31,ink],[29,'#c98a34'],[26,ink]]){c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  for(let i=0;i<8;i++){c.fillStyle=['#e8324a','#2f9a6a','#57c8ff','#ffd548'][i%4];c.beginPath();c.moveTo(x,y);c.arc(x,y,24,i*.785+.05,i*.785+.74);c.fill()}
  c.fillStyle='#fff6c8';c.beginPath();c.arc(x,y,7,0,7);c.fill()
 }
 // The dome: glass ribs over the night sky, with the moon behind.
 glow(370,TOP-110,70,'#bcd4ff77');c.fillStyle='#f4f0d8';c.beginPath();c.arc(370,TOP-110,20,0,7);c.fill()
 for(let i=0;i<70;i++)rect(i*89%W-SIDE,top+i*53%150,i%6?1:2,i%6?1:2,'#fff')
 c.strokeStyle=ink;c.lineWidth=7;for(const r of [0,1]){for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(240,top-40);c.quadraticCurveTo(240+i*60,top+30,240+i*92,TOP+44);c.stroke()}c.strokeStyle='#b8863c';c.lineWidth=3}
 c.imageSmoothingEnabled=false
 }
 // Lamps on both walls light every landing.
 for(let i=0;i<13;i++){const x=i%2?432:48,y=deck(i)-62;glow(x,y,62,'#ffb04a66');rect(x-2,y,4,18,ink);rect(x-1,y,2,17,'#d58b45');c.fillStyle='#ffe7a0';c.beginPath();c.moveTo(x-6,y-12);c.lineTo(x+6,y-12);c.lineTo(x+10,y);c.lineTo(x-10,y);c.fill()}
 // Flights: the far banister first, then treads, risers and a red runner.
 for(const f of stairs.flights){
  const at=x=>f.y1+(f.y2-f.y1)*(x-f.x1)/(f.x2-f.x1),l=Math.max(f.l,110),r=Math.min(f.r,370),up=Math.sign(f.x2-f.x1)
  for(let x=l+6;x<r;x+=13){const y=at(x);if(y<TOP+34)continue;rect(x,y-30,3,32,ink);rect(x+1,y-30,1,32,'#e0a052')}
  for(let x=l;x<r;x++){const y=Math.round(at(x));if(y<TOP+50)continue;rect(x,y-34,1,6,ink);rect(x,y-33,1,3,'#b5652f');rect(x,y-33,1,1,'#ffd27a')}
  for(let x=l;x<r;x+=13){
   const w=Math.min(13,r-x),y=Math.round(Math.min(at(x),at(x+w)))
   rect(x-1,y-1,w+2,20,ink);rect(x,y,w,17,'#7a3f28');rect(x,y,w,3,'#ffd27a');rect(x,y+3,w,5,'#a32036');rect(x,y+8,w,1,'#5a1420')
   rect(up>0?x:x+w-2,y+3,2,13,'#00000044')
  }
  for(const x of [f.l>110?f.l:null,f.r<370?f.r:null])if(x!==null){const y=Math.round(at(x));for(let i=0;i<4;i++)rect(x-3+i*2,y+3+i*5,4,4,'#c98343')}
 }
 for(const l of stairs.platforms.filter(l=>!l.brittle)){
  const {x,y,w}=l
  rect(x-1,y-1,w+2,16,ink);rect(x,y,w,13,'#7a3f28');rect(x,y,w,3,'#ffd27a');rect(x,y+3,w,4,'#a32036');for(let u=x+4;u<x+w-4;u+=12)rect(u,y+9,6,2,'#c98343')
  if(w>300)for(let u=x+10;u<x+w;u+=16){if(u>90&&u<390&&Math.abs(u-240)<130)continue;rect(u,y-26,3,26,ink);rect(u+1,y-26,1,26,'#e0a052')}
 }
 // Newel posts with brass balls.
 for(let i=0;i<14;i++)for(const x of i?[i%2?374:106]:[106]){const y=deck(i);if(i===13)continue;rect(x-5,y-42,10,42,ink);rect(x-4,y-41,8,41,'#8d5130');rect(x-4,y-41,2,41,'#d99a55');c.fillStyle=ink;c.beginPath();c.arc(x,y-47,7,0,7);c.fill();c.fillStyle='#e0a43a';c.beginPath();c.arc(x,y-47,5,0,7);c.fill();rect(x-3,y-50,2,2,'#fff3b0')}
 // The twins' own banisters sweep down to the top landing.
 const a=stairs.arena
 for(const s of [-1,1]){const x0=s<0?a.x+22:a.x+a.w-22;for(let i=0;i<=60;i++){const k=i/60,e=k*k*(1.6-.6*k),x=x0-s*88*k,y=a.y-112*(1-e);if(i%6===0){rect(x-1,y,4,a.y-y,ink);rect(x,y,2,a.y-y,'#c98343')}rect(x-3,y-1,7,7,ink)}for(let i=0;i<=60;i++){const k=i/60,e=k*k*(1.6-.6*k),x=x0-s*88*k,y=a.y-112*(1-e);rect(x-2,y,5,3,'#e0a052');rect(x-2,y,5,1,'#fff0b0')}box(x0-14,a.y-112,28,7,'#8d5130','#ffd27a');rect(x0-2,a.y-105,5,105,ink)}
 // Outside the stairwell the house is thick, dark wall. The paintings have their own.
 if(!painted){
 for(const x of [-SIDE,480]){rect(x,top,SIDE,270-top,'#140c1ae0');for(let y=top;y<270;y+=14)for(let u=-(Math.abs(y/14|0)&1)*13;u<SIDE;u+=26){const l=Math.max(0,u),r=Math.min(SIDE,u+25);if(r>l)rect(x+l,y+1,r-l,12,'#33202a88')}}
 for(const x of [0,456]){rect(x,top,24,270-top,ink);rect(x+1,top,22,270-top,'#6b3a25');rect(x+3,top,3,270-top,'#a8653b');rect(x+17,top,3,270-top,'#4a2418')}
 }
 rect(0,floor,480,26,ink);for(let x=0;x<480;x+=24)for(let j=0;j<2;j++)rect(x,floor+1+j*12,23,11,(x/24+j)%2?'#e8dcc8':'#6a2a3a');rect(0,floor,480,2,'#ffe598')
 const shade=c.createLinearGradient(0,0,480,0);shade.addColorStop(0,'#0d061a77');shade.addColorStop(.3,'#0d061a22');shade.addColorStop(.7,'#0d061a22');shade.addColorStop(1,'#0d061a77');rect(0,top,480,270-top,shade)
 return cv
}
export function drawStairs(c,camY,t){
 const {rect,glow}=paint(c)
 c.save();c.imageSmoothingEnabled=true;fetchStairs()
 if([shopArt,gallery].every(ready)&&walls.every(w=>w.complete)){if(!cache||!cache.painted&&walls.every(ready))cache=bake();c.drawImage(cache,0,(camY-top)*2,W*2,H*2,-SIDE,camY,W,H);if(cache.painted)alive(c,cache,stairsMoves,t,{k:2,x:-SIDE,top,solid,up:camY,down:camY+H})}
 else rect(-SIDE,camY,W,H,'#24483a')
 c.restore()
 for(let i=0;i<13;i++){const y=deck(i)-62;if(y>camY-60&&y<camY+H+60)glow(i%2?432:48,y,34+3*Math.sin(t*7+i),'#ffc45a55')}
 // A garland with lights follows each whole flight.
 stairs.runs.forEach((f,i)=>{
  if(f.y2>camY+H+40||f.y1<camY-60)return
  for(let x=114;x<366;x+=7){
   if(!stairs.flights.some(q=>q.y1===f.y1&&x>q.l&&x<q.r))continue
   const y=Math.round(f.y1+(f.y2-f.y1)*(x-f.x1)/(f.x2-f.x1)-27+5*Math.sin((x%42)/42*Math.PI));if(y<TOP+18)continue;rect(x,y,7,4,'#1f5a3c');rect(x+1,y,4,1,'#4a9a5a')
   if(x%3===0){const k=['#ff4a56','#4ee06f','#57c8ff','#ffd24a'][(x+i)%4];rect(x+2,y+3,3,3,k);if(Math.sin(t*4+x)>0)glow(x+3,y+4,7,k+'88')}
  }
 })
}
