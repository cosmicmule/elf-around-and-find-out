import {W,CEILING} from './view.js'
const floors = [[50,187,100],[190,137,100],[320,187,92]]
export const platforms=Array.from({length:7},(_,i)=>floors.slice(0,i===6?1:3).map(([x,y,w])=>({x:x+i*480,y,w}))).flat()
// A hidden ledge high above the second tree.
platforms.push({x:1170,y:70,w:60,secret:true})
export const trees=[426,1200,2280].map((x,i)=>({x,y:[244,137,187][i],count:0}))
function load(url){
 if(typeof Image==='undefined')return null
 const im=new Image()
 im.src='./art/'+url+'.png'
 return im
}
const net=load('concepts/net'),parlor=load('parlor'),house=load('concepts/house')
const ready=im=>im?.complete&&im.naturalWidth
const palettes=[
 ['#5b2631','#793635','#3f1a28','#ec8040'],
 ['#243450','#384a6a','#151e38','#ef9a56'],
 ['#264039','#395344','#172632','#df7749'],
 ['#4e253b','#63304c','#331c34','#e09256'],
 ['#602024','#793434','#3f1726','#ffad4d']
]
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
 cv.width=960;cv.height=(270-CEILING)*2
 const c=cv.getContext('2d');c.scale(2,2);c.translate(0,-CEILING)
 const {rect,glow,piece}=paint(c)
 const [wall,rim,deep,bright]=palettes[i%5],ink='#261027',wood='#753125'
 rect(0,CEILING,480,270-CEILING,wall)
 for(let x=0;x<480;x+=10){
   rect(x,CEILING,1,244-CEILING,deep);rect(x+1,CEILING,1,244-CEILING,rim)
   rect(x+4,x*37%150,1,47,'#1a042317')
   if(i%2)for(let j=CEILING+18;j<215;j+=28){
     let y=j+x%20*.8
     rect(x+5,y,1,6,rim);rect(x+4,y+2,3,2,rim)
   }
 }
 for(let x=0;x<480;x+=36){
   rect(x,158,36,83,deep);rect(x+2,160,32,79,rim);rect(x+4,162,28,77,wall)
 }
 for(let y of [154,232]){rect(0,y,480,10,ink);rect(0,y+1,480,7,wood);rect(0,y+2,480,1,bright)}
 for(const x of [91,297]){
   rect(x-2,9,96,99,ink)
   piece(parlor,182,0,123,101,x,11,92,94,i%2===1)
   rect(x-6,8,104,6,ink);rect(x-5,9,102,3,bright)
   rect(x-4,103,101,6,ink);rect(x-3,104,99,3,wood);rect(x-3,104,99,1,bright)
 }
 // Shelf sides and isolated books from the library.
 function books(x,y,w,h){
   rect(x,y,w,h,ink);rect(x+2,y+2,w-4,h-4,wood)
   const rows=Math.floor((h-5)/22)
   const bh=(h-6)/rows
   for(let n=0;n<rows;n++)piece(net,630,169,64,40,x+5,y+3+n*bh,w-10,bh+1,(i+n)%2===0)
   rect(x-3,y,w+6,5,ink);rect(x-2,y+1,w+4,3,wood);rect(x-2,y+1,w+4,1,bright)
 }
 books(8,75,65,141);books(407,65,66,177)
 if(i===1||i===3){books(129,124,79,120);books(270,124,79,120)}
 for(let j=0;j<2;j++){
   let x=16+j*403
   if(j===1)piece(net,0,62,53,61,x,29,36,37,true)
   else piece(net,0,62,53,61,x,36,36,40)
 }
 // Garland, lamps and wreath, excluding the interface on the reference.
 piece(net,293,0,161,87,187,22,106,58)
 for(const x of [200,283])glow(x,45,24,'#ffac353b')
 // The upper wall has a picture rail, framed portraits and a crown moulding.
 rect(0,-10,480,7,ink);rect(0,-9,480,4,wood);rect(0,-9,480,1,bright)
 for(const [sx,sy,sw,sh,x,y,w,h] of [[624,487,33,47,40,-74,35,50],[665,471,34,42,398,-70,40,49],[478,294,66,66,205,-76,62,58]]){
   glow(x+w/2,y+h/2,48,'#ffb14d24');rect(x-2,y-2,w+4,h+4,ink);c.drawImage(house,sx,sy,sw,sh,x,y,w,h)
 }
 for(const x of [132,328]){piece(net,293,0,38,60,x,-66,26,42);glow(x+13,-42,30,'#ffac3548')}
 rect(0,CEILING,480,9,ink);rect(0,CEILING,480,7,wood);rect(0,CEILING+6,480,1,bright)
 for(let x=0;x<480;x+=7){
   let y=CEILING+12+11*Math.sin((x%120)/120*Math.PI)
   rect(x,y,8,4,'#122833');rect(x+1,y-1,6,4,'#265439');rect(x+2,y,2,1,'#90ab40')
   rect(x+3,y+3,2,2,'#f99729')
 }
 // Dark pilasters separate connected rooms.
 for(let x of [0,472]){
   rect(x,CEILING,8,244-CEILING,ink);rect(x+1,CEILING,6,244-CEILING,wood);rect(x+2,CEILING,1,244-CEILING,'#aa5738')
   for(let y of [-40,21,135,220]){rect(x,y,8,6,ink);rect(x,y+1,8,3,bright)}
 }
 piece(net,174,261,367,139,159,149,162,95)
 if(i%2===0){
   // Clip the family to the silhouette of their couch.
   c.save();c.translate(0,147);c.scale(.64,.64)
   c.beginPath()
   for(const [x,y] of [[0,20],[16,15],[38,22],[55,4],[80,0],[89,16],[98,27],[126,18],[144,28],[136,45],[117,48],[93,63],[146,62],[154,99],[168,101],[165,133],[108,135],[94,151],[0,151]])c.lineTo(x,y)
   c.closePath();c.clip()
   piece(net,0,246,169,152,0,0,169,152)
   c.restore()
 }else{
   piece(parlor,0,297,99,82,11,190,65,54)
   piece(net,555,331,78,71,380,193,56,51)
   piece(parlor,648,234,72,91,431,182,49,62)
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
 const ledges=platforms.filter(l=>l.x>=i*480&&l.x<i*480+480).map(l=>[l.x-i*480,l.y,l.w])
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
 for(let i=Math.max(0,Math.floor(cameraX/480));i<7&&i*480<cameraX+W;i++){
   c.save();c.translate(i*480,0)
   if(loaded&&typeof document!=='undefined')c.drawImage(cache[i]??=bake(i),0,CEILING,480,270-CEILING)
   else{
     rect(0,CEILING,480,270-CEILING,palettes[i%5][0]);rect(0,244,480,26,'#cd7252')
     for(const [x,y,w] of floors)rect(x,y,w,8,'#fbb94e')
   }
   for(let x of [137,343])for(let j=0;j<23;j++){
     const dx=(j*43)%56-27+Math.sin(j+time)*2,dy=(j*17+time*(7+j%9))%65
     if(Math.abs(dx)>2)rect(x+dx,15+dy,1,1,'#fffaffbb')
   }
   for(let x=3;x<480;x+=14){
     const y=CEILING+16+11*Math.sin(((x-3)%120)/120*Math.PI)
     if(Math.sin(time*3+x)>.1){rect(x,y-1,2,2,'#fff9ad');glow(x+1,y,6,'#ffc040b8')}
   }
   glow(240,223,46+Math.round(3*Math.sin(time*10)),'#ff922c60')
   for(let j=0;j<11;j++)glow(211+j*6,226-8*Math.sin(j+time*8),7,'#ffbc434b')
   for(const [x,y,w] of floors){
     for(let j=0;j<w;j+=7)glow(x+4+j,y,6,'#ffb52b70')
     const p=x+4+((time*26+x)%(w-8))
     rect(p,y-2,1,6,'#fffbaf');rect(p-2,y,5,1,'#fffad8')
   }
   c.restore()
 }
 drawTrees(c,cameraX,time,treesState)
 c.restore()
}
export function drawTrees(c,cameraX,time,treesState){
 const {glow,piece}=paint(c),rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 c.save();c.imageSmoothingEnabled=true
 for(const tree of treesState){
   const {x,y,count}=tree
   if(x<cameraX-55||x>cameraX+W+55)continue
   c.save();c.translate(x,y)
   glow(0,-42,65,'#ffcf483b')
   if(ready(parlor)){
     c.save();c.beginPath()
     for(const [a,b] of [[-4,-105],[5,-105],[13,-95],[8,-86],[20,-78],[18,-68],[29,-61],[24,-54],[36,-42],[31,-39],[48,-24],[48,-4],[22,-4],[6,-9],[-7,-9],[-31,-3],[-50,-9],[-50,-26],[-42,-29],[-31,-45],[-37,-43],[-28,-58],[-17,-66],[-21,-74],[-9,-85],[-12,-95]])c.lineTo(a,b)
     c.closePath();c.clip()
     piece(parlor,590,31,130,137,-54,-105,104,110)
     c.restore()
   }else rect(-17,-72,34,72,'#286748')
   glow(0,-96,18+3*Math.sin(time*3),'#ffcf43b7')
   for(let j=0;j<16;j++)glow(Math.sin(j*12)*(.9+j*2),-84+j*4.5,5+Math.sin(time*4+j)*3,'#ffdf4e88')
   for(let j=0;j<count;j++)piece(parlor,594,126,22,22,-39+j%6*12,-12-Math.floor(j/6)*12,12,12)
   rect(-39,0,78,2,'#ffda68')
   c.restore()
 }
 c.restore()
}
