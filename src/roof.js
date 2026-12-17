// The living title picture. All positions are pixels of art/concepts/roof.png.
import {W,H} from './view.js'
const TOP=122.33,TALL=818.67
// Clouds only show above this skyline, so they pass behind towers and trees.
const skyline=[0,165,30,175,66,138,100,180,125,190,150,165,207,98,262,165,275,175,290,170,332,98,375,170,390,200,395,235,430,232,441,165,452,232,470,235,498,176,505,138,520,138,522,172,578,165,582,120,612,120,614,170,640,205,650,185,667,185,672,225,682,215,692,142,704,215,718,215,720,205,738,205,742,240,800,250,835,235,842,190,851,110,861,190,868,235,885,250,893,200,900,245,960,262,985,255,995,195,1003,255,1020,220,1027,250,1045,240,1052,200,1068,185,1083,75,1097,185,1113,235,1122,220,1130,150,1140,220,1158,235,1166,200,1174,240,1195,250,1228,245,1236,205,1244,250,1262,230,1273,165,1284,230,1290,150,1326,30,1362,150,1364,235,1400,225,1413,140,1427,230,1450,238,1495,215,1517,215,1520,203,1545,203,1548,230,1565,232,1600,230,1672,215]
const candles=[[123,750],[142,742],[830,757],[878,757],[1084,888],[1095,892],[1127,887],[1138,887],[1466,622],[1509,622],[1466,843],[1517,843],[1625,843],[1668,843]]
const panes=[[165,745,75],[855,745,62],[1110,875,70],[1488,620,58],[1494,830,75],[1650,830,75],[585,925,60],[815,925,60]]
const lamps=[[190,330,70],[1369,815,95]]
// Bulbs already in the picture glow in a slow chase.
const gold=[17,881,75,876,213,861,234,878,269,879,375,864,409,876,435,878,456,862,508,866,536,864,586,877,612,877,625,857,658,866,699,857,745,867,788,865,826,860,896,864,928,874,953,866,797,571,828,582,863,567,891,577,921,577,940,565,967,571,998,578,1030,568,1061,575,1017,750,1068,757,1106,747,1141,758,1175,763,1201,757,1228,748,1260,479,1285,489,1319,480,1361,487,1402,478,1446,479,1487,487,1529,479,1579,478,1610,488,1639,488,1664,478,1276,693,1338,688,1398,687,1582,686,1617,695,1668,692]
// New strings: points along each wire, then how far it sags between hooks.
const wires=[
 [[0,562],[95,566],[195,562],[290,566],[386,562],12],
 [[66,712],[115,655],[165,604],[215,655],[268,712],5],
 [[300,628],[352,618],[392,640],8],[[392,664],[475,668],[557,664],12],[[392,742],[475,730],[557,745],12],
 [[668,762],[700,700],[735,638],[768,583],5],[[778,722],[816,684],[855,645],[894,684],[934,722],4],
 [[946,640],[1020,634],[1092,640],11],[[1160,600],[1215,596],9],
 [[1232,622],[1250,560],[1262,505],4],[[1420,590],[1455,556],[1490,522],[1524,556],[1558,590],4],
 [[1290,572],[1350,560],[1402,566],9],[[1580,556],[1625,562],[1672,556],9],
 [[1550,338],[1602,334],[1656,338],8],[[1552,418],[1602,412],[1656,418],7],
 [[1098,560],[1098,630],[1098,700],0],[[1148,560],[1148,630],[1148,700],0],
 [[4,372],[52,368],[92,398],[130,436],[180,436],[222,402],3]
]
for(const [x,y,rx,ry] of [[1110,850,80,82],[1494,802,82,74],[1655,790,80,76]])wires.push([...Array.from({length:9},(_,i)=>[x-rx*Math.cos(i*Math.PI/8),y-ry*Math.sin(i*Math.PI/8)]),0])
const colors=['#ff4a56','#4ee06f','#57c8ff','#ffd24a','#ff7ad1']
const bulbs=[],cords=[]
for(const wire of wires){
 const sag=wire.at(-1),points=wire.slice(0,-1)
 for(let i=0;i<points.length-1;i++){
  const [a,b]=points[i],[x,y]=points[i+1],n=Math.max(2,Math.round(Math.hypot(x-a,y-b)/28)),cord=[]
  for(let j=0;j<=n*3;j++){const u=j/(n*3);cord.push([a+(x-a)*u,b+(y-b)*u+sag*4*u*(1-u)]);if(j%3===0&&(j<n*3||i===points.length-2))bulbs.push([...cord.at(-1),bulbs.length%5])}
  cords.push(cord)
 }
}
const glows={}
function glow(c,x,y,r,color,alpha){
 const g=glows[color]??=(()=>{
  const v=document.createElement('canvas');v.width=v.height=64
  const k=v.getContext('2d'),f=k.createRadialGradient(32,32,0,32,32,32)
  f.addColorStop(0,color);f.addColorStop(.35,color+'77');f.addColorStop(1,color+'00');k.fillStyle=f;k.fillRect(0,0,64,64);return v
 })()
 c.globalAlpha=Math.max(0,Math.min(1,alpha));c.drawImage(g,x-r,y-r,r*2,r*2)
}
// Chunky clouds in the same pixel size as the painting.
let clouds
function makeClouds(){
 return [[0,158,.8,10],[300,206,.6,6],[640,146,.95,13],[980,186,.75,8],[1290,152,.85,11],[1610,212,.6,5]].map(([x,y,k,v],n)=>{
  const s=document.createElement('canvas');s.width=110;s.height=30
  const d=s.getContext('2d'),puffs=[[24,18,7],[36,13,9],[50,9,9],[63,13,8],[76,18,7]].map(([a,b,r],i)=>[a+Math.sin(n*5+i)*3,b,r+Math.sin(n*7+i*3)*2])
  const inside=(i,j,dy)=>puffs.some(([a,b,r])=>(i-a)**2+(j-b-dy)**2<r*r)
  // The underside breaks into thin wisps instead of ending in a straight edge.
  const wisp=(i,j)=>j>=17&&j<25&&Math.abs(i-55+Math.sin(j*2.1+n)*9)<48-(j-17)*5-(j%2)*9
  for(let j=0;j<27;j++)for(let i=0;i<110;i++){
   if(!(j<20&&inside(i,j,0))&&!wisp(i,j))continue
   d.globalAlpha=j<17?1:Math.max(.12,1-(j-16)*.11)
   d.fillStyle=j<20&&inside(i,j,0)&&!inside(i,j,2)?'#8d97e6':j<20&&inside(i,j,3)&&!inside(i,j,7)?'#5f6ac0':'#4a55a8';d.fillRect(i,j,1,1)
  }
  return {s,x,y,k:k*3.5,v}
 })
}
function disc(c,x,y,r,p){
 for(let j=-r;j<=r;j+=p){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j))/p)*p;c.fillRect(x-w,y+j,w*2,p)}
}
const pots=[[728,207,.55],[1531,202,.5],[600,544,1],[631,544,1],[1582,232,1.15],[1614,232,1.15]]
const plumes=[[722,160,64,44],[600,418,84,124],[1566,122,106,108],[1519,160,44,42]]
export function drawRoof(c,roof,now){
 const t=now/1000
 c.save();c.scale(W/1672,H/TALL);c.translate(0,-TOP)
 c.drawImage(roof,0,TOP,1672,TALL,0,TOP,1672,TALL)
 // Painted smoke sways more the higher it gets.
 for(const [x,y,w,h] of plumes)for(let j=0;j<h;j+=4){
  const off=Math.sin(t*1.5+(h-j)*.045)*(1-j/h)*7
  c.drawImage(roof,x,y+j,w,4,x+off,y+j,w,4.4)
 }
 clouds??=makeClouds()
 c.save();c.beginPath();c.moveTo(0,0);for(let i=0;i<skyline.length;i+=2)c.lineTo(skyline[i],skyline[i+1]);c.lineTo(1672,0);c.clip()
 c.globalAlpha=.62
 for(const q of clouds){const w=110*q.k,x=(q.x+t*q.v)%(1672+w)-w;c.drawImage(q.s,x,q.y-15*q.k,w,30*q.k)}
 c.restore()
 pots.forEach(([x,y,k],n)=>{for(let i=0;i<6;i++){
  const u=(t*.16+i/6+n*.37)%1,r=(5+u*17)*k,a=x+(u*52+Math.sin(t*1.1+i*2+n)*9*u)*k,b=y-u*125*k
  c.globalAlpha=Math.min(1,u*8)*(1-u)*.8;c.fillStyle='#777cb8';disc(c,a,b,r,3);c.fillStyle='#b3b7e4';disc(c,a-r*.25,b-r*.3,r*.55,3)
 }})
 // Wires first, then light on top.
 c.globalAlpha=.9;c.strokeStyle='#1a1030';c.lineWidth=2.5
 for(const cord of cords){c.beginPath();cord.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 const flicker=n=>.5+.22*Math.sin(t*9+n*1.7)+.16*Math.sin(t*17.3+n*4.1)+.12*Math.sin(t*31+n)
 c.globalCompositeOperation='lighter'
 panes.forEach(([x,y,r],i)=>glow(c,x,y,r*1.35,'#ff9a2a',.08+.3*flicker(i*3)))
 lamps.forEach(([x,y,r],i)=>glow(c,x,y,r,'#ffb347',.18+.35*flicker(i+20)))
 for(let i=0;i<gold.length;i+=2)glow(c,gold[i],gold[i+1],22,'#ffcf5a',.15+.75*Math.max(0,Math.sin(t*2.2-i*.45)))
 const lit=i=>.35+.65*Math.max(0,Math.sin(t*2.6+bulbs[i][2]*1.2566+i*.05))
 bulbs.forEach(([x,y,k],i)=>glow(c,x,y+4,27,colors[k],lit(i)))
 c.globalCompositeOperation='source-over';c.globalAlpha=1
 bulbs.forEach(([x,y,k],i)=>{
  c.fillStyle='#1a1030';c.fillRect(x-6,y-2,12,14);c.globalAlpha=.6+.4*lit(i);c.fillStyle=colors[k];c.fillRect(x-4.5,y,9,10.5)
  c.globalAlpha=lit(i);c.fillStyle='#fffbe0';c.fillRect(x-3,y+1.5,4,4.5);c.globalAlpha=1
 })
 candles.forEach(([x,y],i)=>{
  const f=flicker(i*5),lean=Math.round(Math.sin(t*6+i*2.3)*1.4)*1.5,h=Math.round(5+f*4)
  for(const [color,w,dh] of [['#ff6a1c',5,0],['#ffc53a',3.6,1],['#fffbe0',2.2,3]])for(let j=0;j<h+3-dh;j++){
   const u=j/(h+3-dh),q=Math.max(1.2,w*(u<.3?.7+u:1.15-u*1.05))
   c.fillStyle=color;c.fillRect(x-q+lean*u*u*2,y+7-j*2,q*2,2.2)
  }
  c.globalCompositeOperation='lighter';glow(c,x,y,34,'#ffb02e',.15+.6*f);c.globalCompositeOperation='source-over';c.globalAlpha=1
 })
 c.restore()
}
