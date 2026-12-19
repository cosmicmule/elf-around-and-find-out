import {picture} from './picture.js'
import {keep} from './baked.js'
import {alive} from './moves.js'
import {parlorMoves} from './alive-rooms.js'
import {W,CEILING} from './view.js'
import {wall,room,parlorRooms} from './rooms.js'
const floors = [[50,187,100],[190,137,100],[320,187,92]]
export const SECTIONS=10
const at=(i,list)=>list.map(([x,y,w,more])=>({x:x+i*480,y,w,...more})),wafer={crumble:true}
// The first rooms share one rhythm of shelves. The later ones each have their own.
export const platforms=[
 ...[0,1,2,3,4].flatMap(i=>at(i,floors)),
 ...at(5,[[104,222,44],[190,222,44,wafer],[276,222,44],[150,150,110],[392,187,74]]),
 ...at(6,[[60,187,90],[190,130,120],[350,187,90]]),
 ...at(7,[[40,180,84],[170,126,110],[330,180,90]]),
 ...at(8,[[60,187,70],[160,140,60,wafer],[250,140,60,wafer],[350,187,90]]),
 ...at(9,[[40,187,90],[180,137,130],[360,187,80]]),
 ...at(10,floors),...at(11,floors.slice(0,1))
]
// A hidden ledge high above the second tree.
platforms.push({x:1170,y:70,w:60,secret:true})
// One tree by the fire, waiting for its presents.
export const trees=[{x:1392,y:244}]
function load(url){
 if(typeof Image==='undefined')return null
 const im=new Image()
 im.src=picture(url)
 return im
}
const net=load('concepts/net'),parlor=load('parlor'),house=load('concepts/house')
const ready=im=>im?.complete&&im.naturalWidth
const cache=[]
export {net,parlor,house,ready}
export function paint(c){
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const glow=(x,y,r,k)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'#ff9f2000');rect(x-r,y-r,r*2,r*2,g)
 }
 // Coordinates in the two design plates are expressed in their review sizes.
 function piece(im,sx,sy,sw,sh,x,y,w,h,flip=false){
   if(!ready(im))return
   const k=im.naturalWidth/(im===net?750:720)
   c.save()
   if(flip){c.translate(x+w,0);c.scale(-1,1);x=0}
   c.drawImage(im,k*sx,k*sy,k*sw,k*sh,x,y,w,h)
   c.restore()
 }
 return {rect,glow,piece}
}
function bake(i){
 const cv=document.createElement('canvas')
 cv.wall=wall(parlorRooms,i)
 const scale=cv.wall?3:2
 cv.width=480*scale;cv.height=(270-CEILING)*scale
 const c=cv.getContext('2d');c.scale(scale,scale);c.translate(0,-CEILING)
 const {rect,glow,piece}=paint(c)
 const bright='#ffad4d',ink='#261027',wood='#753125'
 room(parlorRooms,i,c,{rect,glow},{net,parlor,house})
 rect(0,CEILING,480,9,ink);rect(0,CEILING,480,7,wood);rect(0,CEILING+6,480,1,bright)
 for(let x=0;x<480;x+=7){
   let y=CEILING+12+11*Math.sin((x%120)/120*Math.PI)
   rect(x,y,8,4,'#122833');rect(x+1,y-1,6,4,'#265439');rect(x+2,y,2,1,'#90ab40')
   rect(x+3,y+3,2,2,'#f99729')
 }
 // Dark pilasters separate connected rooms.
 for(let x of i===SECTIONS?[0]:i===SECTIONS+1?[]:[0,472]){
   rect(x,CEILING,8,244-CEILING,ink);rect(x+1,CEILING,6,244-CEILING,wood);rect(x+2,CEILING,1,244-CEILING,'#aa5738')
   for(let y of [-40,21,135,220]){rect(x,y,8,6,ink);rect(x,y+1,8,3,bright)}
 }
 // Staggered planks across the walkable surface.
 for(let j=0;j<5;j++){
   for(let x=-j%2*29;x<480;x+=58){
     rect(x,244+j*6,58,6,ink);rect(x+1,244+j*6,57,5,j===0?bright:wood)
     rect(x+2,245+j*6,55,1,j===0?'#ffe598':'#bc6036')
     rect(x+8,247+j*6,32,1,'#5920326b')
   }
 }
 piece(parlor,155,296,316,64,70,248,340,22)
 rect(70,248,340,1,'#ecab50')
 for(let j=0;j<2;j++)for(let x=0;x<5;x++)rect(64+j*346,249+x*5,6,2,'#e39449')
 // Soft shadows keep action sprites brighter than the backdrop.
 rect(0,CEILING,480,244-CEILING,'#1509242e')
 for(const x of [0,480])glow(x,230,92,'#2b10294a')
 const ledges=platforms.filter(l=>!l.crumble&&!l.brittle&&l.x+l.w+4>i*480&&l.x-4<i*480+480).map(l=>[l.x-i*480,l.y,l.w])
 for(const [x,y,w] of ledges){
   rect(x+3,y+4,w-6,10,ink)
   rect(x+5,y+6,w-10,6,wood)
   for(const u of [x+6,x+w-18])piece(net,282,98,17,17,u,y+7,12,12)
   rect(x,y,w,9,ink);rect(x+1,y+1,w-2,6,'#a7472b');rect(x+1,y+1,w-2,2,'#ffe585')
   rect(x+3,y+4,w-6,1,bright)
   for(let u=x+4;u<x+w-1;u+=7)rect(u,y,2,2,'#fff2bb')
 }
 return cv
}
export function drawRoute(c,cameraX,time,treesState=trees){
 const {rect,glow,piece}=paint(c)
 const loaded=ready(net)&&ready(parlor)&&ready(house)
 c.save()
 c.imageSmoothingEnabled=true
 for(let i=Math.max(0,Math.floor(cameraX/480));i<SECTIONS+2&&i*480<cameraX+W;i++){
   c.save();c.translate(i*480,0)
   if(loaded&&typeof document!=='undefined'){if(cache[i]?.wall!==wall(parlorRooms,i))cache[i]=bake(i);c.drawImage(keep(cache,i),0,CEILING,480,270-CEILING);if(cache[i].wall)alive(c,cache[i],parlorMoves[i],time,{k:3,top:CEILING,solid:platforms.map(l=>({...l,x:l.x-i*480})),left:cameraX-i*480,right:cameraX-i*480+W})}
   else{
     rect(0,CEILING,480,270-CEILING,'#5b2631');rect(0,244,480,26,'#cd7252')
     for(const [x,y,w] of floors)rect(x,y,w,8,'#fbb94e')
   }
   for(let x=3;x<480;x+=14){
     const y=CEILING+16+11*Math.sin(((x-3)%120)/120*Math.PI)
     if(Math.sin(time*3+x)>.1){rect(x,y-1,2,2,'#fff9ad');glow(x+1,y,6,'#ffc040b8')}
   }
   if(i===2){glow(240,223,46+Math.round(3*Math.sin(time*10)),'#ff922c60');for(let j=0;j<11;j++)glow(211+j*6,226-8*Math.sin(j+time*8),7,'#ffbc434b')}
   for(const [x,y,w] of platforms.filter(l=>!l.crumble&&!l.brittle&&!l.secret&&l.x>=i*480&&l.x<i*480+480).map(l=>[l.x-i*480,l.y,l.w])){
     for(let j=0;j<w;j+=7)glow(x+4+j,y,6,'#ffb52b70')
     const p=x+4+((time*26+x)%(w-8))
     rect(p,y-2,1,6,'#fffbaf');rect(p-2,y,5,1,'#fffad8')
   }
   c.restore()
 }
 drawTrees(c,cameraX,time,treesState)
 c.restore()
}
// The painted tree comes with presents, so cut it above them and give it a fresh hem.
export function drawTrees(c,cameraX,time,treesState=trees){
 const {glow,piece}=paint(c),rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 c.save();c.imageSmoothingEnabled=true
 for(const {x,y} of treesState){
   if(x<cameraX-55||x>cameraX+W+55)continue
   c.save();c.translate(x,y)
   glow(0,-42,65,'#ffcf483b')
   rect(-1,-21,9,20,'#1d1022');rect(0,-21,7,20,'#8d5130')
   for(let u=-36;u<31;u+=6){const k=Math.abs(u-2)/40;c.fillStyle=(u/6|0)%2?'#17513a':'#1f6a43';c.beginPath();c.moveTo(u-5,-38);c.lineTo(u+11,-38);c.lineTo(u+3,-14-k*12);c.fill()}
   if(ready(parlor)){
     c.save();c.beginPath()
     for(const [a,b] of [[-4,-105],[5,-105],[13,-95],[8,-86],[20,-78],[18,-68],[29,-61],[24,-54],[36,-42],[31,-39],[44,-27]])c.lineTo(a,b)
     for(let u=44;u>-44;u-=6)c.lineTo(u,u/6%2<1?-27:-34)
     for(const [a,b] of [[-42,-29],[-31,-45],[-37,-43],[-28,-58],[-17,-66],[-21,-74],[-9,-85],[-12,-95]])c.lineTo(a,b)
     c.closePath();c.clip()
     piece(parlor,590,31,130,137,-54,-105,104,110)
     c.restore()
   }
   glow(0,-96,18+3*Math.sin(time*3),'#ffcf43b7')
   for(let j=0;j<13;j++)glow(Math.sin(j*12)*(.9+j*2),-84+j*4.5,5+Math.sin(time*4+j)*3,'#ffdf4e88')
   c.restore()
 }
 c.restore()
}
