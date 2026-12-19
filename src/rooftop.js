// The night sky over the town, then the snowy roof where Kevin waits. Roofs, ridge and list are Codex's, over art/skyline.png.
import {twinkle,smoke,shooting} from './alive.js'
import {skyStars,roofChimneys} from './alive-rooms.js'
import {picture} from './picture.js'
import {paint,ready} from './route.js'
import {rooftop} from './levels.js'
import {CEILING} from './view.js'
import {drawSky,drawRig} from './sleigh.js'
import {list,crossed} from './boss.js'
import {pic,stamp,tile} from './pics.js'
const ink='#1d1022',F=244,TO=rooftop.fly.to
const load=url=>{if(typeof Image==='undefined')return null;const im=new Image();im.src=picture(url);return im}
export const skyline=load('skyline')
// One house front per 210 units, with a pitched snowy roof.
function home(c,{rect,glow},x,i,y,t){
 const w=170+i*37%50,wall=['#6d3440','#3c4a78','#5a4630','#3f5a4a'][i&3],h=46+i*29%30
 c.fillStyle=ink;c.beginPath();c.moveTo(x-14,y+2);c.lineTo(x+w/2,y-h-4);c.lineTo(x+w+14,y+2);c.fill()
 c.fillStyle=['#7a2433','#2f3a6a','#6a3a2a'][i%3];c.beginPath();c.moveTo(x-8,y);c.lineTo(x+w/2,y-h);c.lineTo(x+w+8,y);c.fill()
 c.strokeStyle='#eef4ff';c.lineWidth=9;c.lineJoin='round';c.beginPath();c.moveTo(x-12,y);c.lineTo(x+w/2,y-h-2);c.lineTo(x+w+12,y);c.stroke()
 rect(x,y,w,120,wall);rect(x,y,w,4,'#00000055')
 for(let u=x+16;u<x+w-24;u+=42){const on=(i*5+u|0)%4;rect(u-2,y+14,24,28,ink);rect(u,y+16,20,24,on?'#ffcf6a':'#2a2f5a');rect(u+9,y+16,2,24,ink);if(on)glow(u+10,y+28,26,'#ffb04a44')}
 for(let u=x-6,j=0;u<x+w+6;u+=12,j++){const k=['#ff4a56','#4ee06f','#57c8ff','#ffd24a'][j&3];rect(u,y+3,4,5,k);if(Math.sin(t*4+j+i)>0)glow(u+2,y+5,8,k+'99')}
}
export function drawRooftop(c,g,cam,t){
 const p=paint(c),{rect,glow}=p
 if(ready(skyline)){c.save();c.imageSmoothingEnabled=true;const u=Math.min(130,cam*.025);c.drawImage(skyline,cam-u,CEILING-8,800,450);c.translate(cam-u,CEILING);twinkle(c,skyStars,t,{r:6,color:'#cfe0ff',dim:'#0a0a46',size:2.4});shooting(c,t);c.restore()}
 else{const s=c.createLinearGradient(0,CEILING,0,270);s.addColorStop(0,'#080d38');s.addColorStop(1,'#26348c');c.fillStyle=s;c.fillRect(cam,CEILING,640,360)}
 // Far roofs slide past at half speed, near ones at full speed.
 if(cam<TO+300&&pic('homes')){
  const far=cam*.5
  c.save();c.globalAlpha=.5;for(let i=Math.floor((cam-far-170)/166);i*166+far<cam+660;i++)stamp(c,'homes',(i*3%4+4)%4*720,0,720,320,i*166+far,166,160,71);c.restore()
  for(let i=Math.max(0,Math.floor((cam-250)/246));i*246<Math.min(cam+650,TO-60);i++){stamp(c,'homes',i%4*720,0,720,500,i*246,172);smoke(c,[[i*246+roofChimneys[i%4],176]],t+i,{size:3.4,rise:46,drift:26,color:'#a9b0ea',alpha:.45})}
 }else if(cam<TO+300){
  c.save();c.globalAlpha=.55;const far=cam*.5;for(let i=Math.floor((cam-far-260)/230);i*230+far<cam+660;i++)home(c,p,i*230+far,i+40,222,t);c.restore()
  for(let i=Math.max(0,Math.floor((cam-240)/240));i*240<Math.min(cam+650,TO-60);i++)home(c,p,i*240,i,252,t)
 }
 drawSky(c,g,cam,640)
 if(cam+640>TO-40){
  // Kevin's roof: one long ridge, deep in snow.
  const l=Math.max(TO,cam-20),end=Math.min(rooftop.end+20,cam+660)
  if(tile(c,'ridge',960,90,l,end,F-2)){
   for(const [x,h] of [[4420,70],[5010,96]])if(x>cam-60&&x<cam+700)stamp(c,'chimney',0,0,132,(h+13)*3,x-22,F-h-13)
  }else{
  rect(l,F,end-l,30,ink);for(let j=0;j<3;j++)for(let x=Math.floor(l/36)*36-(j%2)*18;x<end;x+=36)if(x>=TO){rect(x,F+j*10,35,9,j%2?'#7a2433':'#8a2c3a');rect(x,F+j*10,35,1,'#b34a50')}
  for(let x=Math.floor(l/8)*8;x<end;x+=8)if(x>=TO){const h=5+3*Math.sin(x*.05);rect(x,F,8,h+4,'#dfe8ff');rect(x,F,8,2,'#fff');if(x%24===0)rect(x+2,F+h+3,3,5+x%7,'#bcd0ff')}
  for(const [x,h] of [[4420,70],[5010,96]])if(x>cam-60&&x<cam+700){rect(x-24,F-h,48,h,ink);for(let y=F-h+2,j=0;y<F-2;y+=9,j++)for(let u=-22+(j%2)*-8;u<22;u+=16){const a=Math.max(-22,u),b=Math.min(22,u+15);rect(x+a,y,b-a,8,'#7d3d38');rect(x+a,y,b-a,1,'#a85a4c')}rect(x-29,F-h-7,58,10,ink);rect(x-27,F-h-5,54,6,'#8a4538');rect(x-28,F-h-11,56,8,'#fff')}
  }
  // Washing line of demands, so nobody can miss what this is about.
  if(cam+640>5120){c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.moveTo(5130,70);c.quadraticCurveTo(5440,120,5750,70);c.stroke()
   ;['DENTAL!','NO','SHORT','JOKES'].forEach((s,i)=>{const x=5200+i*150,y=82+Math.sin(Math.PI*(x-5130)/620)*24+Math.sin(t*2+i)*2;rect(x-39,y-1,78,26,ink);rect(x-37,y+1,74,22,['#f4e3bd','#ffd9d9','#d9f0ff','#e3ffd9'][i]);c.font='bold 13px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#a32036';c.fillText(s,x,y+17)})
   for(const x of [5132,5748]){rect(x-4,66,8,180,ink);rect(x-2,68,4,176,'#8d5130')}}
 }
 if(g.fight||g.cleared){
  // Kevin's laminated list. Each stretch of ribbon crosses another demand off.
  const n=g.fight?crossed(g.fight):10,x=5352,y=-62,board=stamp(c,'list',0,0,528,432,x,y),top=board?30:18,gap=board?10.6:13;if(!board){rect(x-3,y-3,182,150,ink);rect(x,y,176,144,'#f7ebc8');rect(x,y,176,3,'#bfe9ff');rect(x+70,y-9,36,12,ink);rect(x+72,y-7,32,8,'#b9bfd4')}
  list.forEach((s,i)=>{c.font='bold 10px Fredoka,sans-serif';c.textAlign='left';c.fillStyle=i<n?'#b09a8a':'#7a2532';c.fillText((i+1)+'. '+s,x+(board?18:10),y+top+i*gap);if(i<n)rect(x+(board?16:8),y+top-4+i*gap,s.length*6+24,2,'#e8324a')})
 }
 // The sleigh waits where it landed, unless Kevin has borrowed it.
 if(g.sleigh?.landed&&!['board','joyride'].includes(g.fight?.state))drawRig(c,TO+90,F-10,t,false)
 c.save();for(let i=0;i<70;i++){const s=i%5?1:2,x=cam+((i*71-cam*(.3+i%3*.35)+Math.sin(t+i)*12)%640+640)%640,y=CEILING+(i*47+t*(26+i%7*6))%360;rect(x,y,s,s,i%3?'#fff':'#c9d8ff')}c.restore()
}
