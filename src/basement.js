// What moves on the walls of the family basement while Codex's paintings are on their way (Manny, 2026-12-19).
// Positions are game units from the top left of the wall. They fit the temporary walls made by tools/stand-ins.cjs,
// so a room stops using its list here as soon as its real painting exists. The railway is for good.
import {paint} from './route.js'
import {CEILING} from './view.js'
const ink='#1d1022',bright=['#e8324a','#ffb31a','#3f7fd8','#2f9a6a','#8a4ad0','#ff7ab0']
const ball=(c,x,y,r,k)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r+1,0,7);c.fill();c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#ffffff88';c.fillRect(x-r*.5,y-r*.6,r*.5,1)}
const car=(rect,x,y,k,dir=1)=>{const r=(a,b,w,h,q)=>rect(dir>0?x+a:x-a-w,y+b,w,h,q);r(-8,-7,16,6,ink);r(-4,-10,8,4,ink);r(-7,-6,14,4,k);r(-3,-9,6,3,'#bfe9ff');r(-7,-6,14,1,'#ffffff88');r(-6,-3,4,4,ink);r(2,-3,4,4,ink);r(-5,-2,2,2,'#c9ccdd');r(3,-2,2,2,'#c9ccdd')}
const rooms={
 // Recreation room: three little games, popcorn and chasing bulbs.
 rec({c,rect,glow},t){
  for(let i=0;i<3;i++){
   const x=33+i*50,y=129,u=t*(1+i*.2)
   rect(x,y,34,30,['#14103a','#0d2a24','#2a0d30'][i])
   if(i===0){for(let r=0;r<2;r++)for(let q=0;q<4;q++)rect(x+3+q*7+Math.round(Math.sin(u)*3),y+4+r*6,4,3,r?'#48e9a1':'#ff7ab0');rect(x+15+Math.sin(u*1.7)*11,y+26,5,2,'#ffd548');rect(x+17+Math.sin(u*1.7-.3)*11,y+24-u*30%20,1,3,'#fff')}
   if(i===1){const b=u*22%34;for(let q=0;q<4;q++)rect(x+(q*11-b+44)%34,y+20+q%2*4,6,10-q%2*4,'#2f9a6a');rect(x+8,y+18-Math.abs(Math.sin(u*3))*9,4,6,'#ffd548');rect(x+8,y+16-Math.abs(Math.sin(u*3))*9,4,2,'#e8324a')}
   if(i===2){for(let q=0;q<3;q++)rect(x+14-q*4,y+4+q*7,6+q*8,1,'#8a4ad0');rect(x+16+Math.sin(u*1.3)*9,y+22,6,5,'#57c8ff');rect(x+10+Math.sin(u)*6,y+(u*16)%18,4,3,'#ff7ab0')}
   if(u%1.2<.6)rect(x+8,y+13,18,2,'#ffffff30')
   for(let q=0;q<6;q++)if((Math.floor(t*4)+q+i)%3===0)glow(x+3+q*6,115,7,'#fff0b0aa')
  }
  // Kernels jump in the warm case and pile up.
  rect(473,142,34,40,'#4a3a50');for(let i=0;i<16;i++)rect(474+i*13%31,174+i*7%7,4,4,i%3?'#fff4d2':'#ffd98a')
  for(let i=0;i<7;i++){const u=(t*1.1+i*.31)%1,x=476+i*4+Math.sin(i*9)*3*u;rect(x,174-Math.sin(u*Math.PI)*(14+i*5%13),3,3,'#fff8e0')}
  rect(484,142,12,5,'#c9ccdd');rect(473,142,34,40,'#bfe9ff18');rect(476,144,2,34,'#ffffff44');glow(490,160,30+Math.sin(t*9)*2,'#ffc45a55')
 },
 // Home gym: the punchbag still swings from the last elf, and the bike's wheel will not stop.
 gym({c,rect,glow},t){
  c.save();c.translate(466,85);c.rotate(Math.sin(t*1.5)*.07)
  rect(-5,-3,10,5,ink);for(let i=0;i<5;i++)rect(-1,i*5,3,4,i%2?'#8f94b4':'#dfe4f4');rect(-12,25,25,62,ink);rect(-11,26,23,60,'#b5273c');rect(-11,26,5,60,'#e8566a');rect(6,26,6,60,'#7a1a2c');for(const y of [34,74])rect(-11,y,23,3,'#24202f');rect(-5,46,11,12,'#f6ead0');rect(-2,48,5,2,ink);rect(-3,53,7,2,'#e8324a');c.restore()
  c.save();c.translate(522,203);c.fillStyle=ink;c.beginPath();c.arc(0,0,14,0,7);c.fill();c.fillStyle='#8f94b4';c.beginPath();c.arc(0,0,12.5,0,7);c.fill();c.fillStyle='#22455f';c.beginPath();c.arc(0,0,10,0,7);c.fill();c.rotate(t*3.4);for(let i=0;i<4;i++){c.rotate(Math.PI/4);rect(-10,-.5,20,1,'#dfe4f4')}c.restore();rect(519,200,6,6,'#ffd548')
  for(let i=0;i<12;i++)if(Math.sin(t*3+i*2)>.2)glow(40+i*13,90+Math.sin(i)*1.5,8,bright[i%6]+'99')
 },
 // Laundry: everybody's socks go round and round.
 laundry({c,rect,glow},t){
  for(let i=0;i<3;i++){
   const x=55+i*62,y=194,a=t*(2.4+i*.5)
   c.save();c.beginPath();c.arc(x,y,15.5,0,7);c.clip();rect(x-16,y-16,32,32,'#24365a')
   for(let j=0;j<6;j++){const q=a+j*1.05,r=10-Math.max(0,Math.sin(q))*3;c.save();c.translate(x+Math.cos(q)*r,y+Math.sin(q)*r);c.rotate(q*1.4);rect(-5,-3,10,6,bright[(j+i*2)%6]);rect(-5,-1,10,1,'#fff6ec');c.restore()}
   if(i===1){rect(x-16,y+5+Math.sin(t*5),32,14,'#8fd4f066');for(let j=0;j<5;j++)ball(c,x-11+j*5.5,y+5+Math.sin(t*5+j),2,'#eafaff')}
   c.restore();c.strokeStyle='#ffffff66';c.lineWidth=2;c.beginPath();c.arc(x,y,13,-2.6,-1.7);c.stroke();rect(x-22,y-34,6,2,Math.sin(t*4+i*2)>0?'#48e9a1':'#1c4a3a')
  }
  glow(320,28,40+Math.sin(t*2)*2,'#ffd08a55')
 },
 // Playroom: race cars lap the track and balls hop in the pit.
 play({c,rect,glow},t){
  const X=319,Y=206,A=96,B=9
  c.lineWidth=13;c.strokeStyle=ink;c.beginPath();c.ellipse(X,Y,A,B,0,0,7);c.stroke();c.lineWidth=11;c.strokeStyle='#4a4f68';c.beginPath();c.ellipse(X,Y,A,B,0,0,7);c.stroke()
  for(let i=0;i<28;i++){const a=i*Math.PI/14;rect(X+Math.cos(a)*A-2,Y+Math.sin(a)*B,4,1,'#ffd548')}for(let i=0;i<6;i++)rect(X-12+i%2*3,Y+3+i*2,3,2,i%4<2?'#fff':ink)
  for(const [k,s,o] of [['#e8324a',1.5,0],['#3f7fd8',1.38,2],['#ffb31a',1.44,4.1]].sort((a,b)=>Math.sin(t*a[1]+a[2])-Math.sin(t*b[1]+b[2]))){const a=t*s+o;car(rect,X+Math.cos(a)*A,Y+3+Math.sin(a)*B,k,Math.sin(a)>0?-1:1)}
  for(let i=0;i<4;i++){const u=(t*.8+i*.27)%1;if(u<.6)ball(c,134+i*18,202-Math.sin(u/.6*Math.PI)*(12+i*4%9),4,bright[(i*2+1)%6])}
  rect(583,148,28,24,'#1a1040');rect(586+(t*9)%20,164,4,4,'#ffd548');for(let i=0;i<4;i++)rect(587+i*6,152+Math.round(Math.sin(t*4+i))*2,3,3,'#ff7ab0')
  const k=Math.sin(t*5)>.97?3:0;rect(518,162-k,14,3,'#2f9a6a')
 }
}
// The model railway runs along the panelling: a village with lit windows, two tunnels and a crossing that closes for the train.
const START=70,END=508,SPEED=46,LAP=16
export const railway=t=>{const u=t%LAP,back=Math.floor(t/LAP)%2===1,s=u*SPEED-60;return {back,x:back?END-s:START+s,on:s>-20&&s<END-START+120}}
function village({c,rect,glow},t){
 const Y=222,{x,back}=railway(t),dir=back?-1:1
 rect(60,Y-3,470,6,'#eef6ff');rect(60,Y+2,470,2,'#8fa8d8')
 ;[[112,'#b5273c'],[168,'#2f7a5a'],[226,'#c98343'],[392,'#6a3b86'],[446,'#b5273c']].forEach(([h,k],i)=>{
  const w=24,y=Y-23-i%2*5;rect(h-1,y-1,w+2,Y-y,ink);rect(h,y,w,Y-y-2,k);rect(h,y,w,1,'#ffffff55')
  for(let j=0;j<8;j++)rect(h-3+j*1.8,y-2-j*1.5,w+6-j*3.6,2,j<5?'#eef6ff':'#c9dcf4');if(i%2===0)rect(h+16,y-14,4,8,'#7a3a30')
  for(const a of [4,14]){const lit=Math.sin(t*.7+i*2+a)>-.5;rect(h+a-1,y+5,7,7,ink);rect(h+a,y+6,5,5,lit?'#ffd98a':'#3a3050');if(lit)glow(h+a+2,y+8,9,'#ffc45a66')}rect(h+10,Y-11,5,9,'#4a2420')
  if(i%2===0)for(let j=0;j<3;j++){const u=(t*.35+j/3)%1;c.globalAlpha=(1-u)*.6;rect(h+16+u*5,y-18-u*14,3+u*3,3+u*3,'#eef6ff')}c.globalAlpha=1
 })
 // A lit tree in the village square, with skaters round it.
 for(let j=0;j<9;j++)rect(290-j*1.4,Y-34+j*3.4,j*2.8+3,4,'#1f5a3a');for(let j=0;j<7;j++){const k=bright[j%6],a=286+j*5%11,b=Y-28+j*4;rect(a,b,2,2,k);if(Math.sin(t*3+j)>0)glow(a+1,b+1,6,k+'aa')}rect(288,Y-38,5,4,'#ffd548');glow(290,Y-36,12,'#ffe374aa')
 rect(62,Y,468,1,'#5a4630');for(let i=62;i<528;i+=8)rect(i,Y+1,4,3,'#6a4630');rect(62,Y-1,468,1.5,'#dfe4f4')
 // The train, cut off where it is inside a tunnel.
 c.save();c.beginPath();c.rect(92,Y-60,408,64);c.clip()
 const at=(d,fn)=>{c.save();c.translate(Math.round(x-dir*d),Y-1);c.scale(dir,1);fn();c.restore()}
 at(0,()=>{rect(-13,-13,26,11,ink);rect(-12,-12,24,8,'#b5273c');rect(-12,-21,11,10,ink);rect(-11,-20,9,9,'#2f7a5a');rect(-9,-18,5,5,'#ffe9a0');rect(6,-19,5,8,ink);rect(7,-18,3,6,'#ffd548');rect(12,-9,3,4,'#fff0b0');for(const a of [-10,-2,6]){rect(a,-5,6,6,ink);rect(a+2,-3,2,2,'#ffd548')}})
 for(let i=1;i<4;i++)at(i*25+2,()=>{rect(-11,-12,22,10,ink);rect(-10,-11,20,7,['','#31478f','#e0a13a','#2f7a5a'][i]);rect(11,-5,4,2,ink);for(const a of [-8,3]){rect(a,-4,5,5,ink);rect(a+2,-2,1,1,'#ffd548')}if(i===2)for(let q=0;q<3;q++)rect(-8+q*6,-15,5,4,bright[q]);else for(const a of [-7,1])rect(a,-9,5,3,'#ffe9a0')})
 for(let i=0;i<4;i++){const u=(t*1.2+i/4)%1;c.globalAlpha=(1-u)*.8;rect(x+dir*(8-u*22),Y-22-u*16,4+u*5,4+u*5,'#f2f6ff')}c.restore();c.globalAlpha=1
 // Snowy tunnels at both ends.
 for(const [a,q] of [[76,1],[516,-1]]){for(let i=0;i<16;i++){const w=10+Math.sqrt(i)*9;rect(a-w,Y-38+i*2.5,w*2,3,i<5?'#eef6ff':i%3?'#5d6280':'#4a4f6c')}rect(a+q*14-9,Y-25,18,26,'#8f94b4');rect(a+q*16-9,Y-22,18,23,ink)}
 // Crossing lamps blink one after the other, and the arms come down, while the train is near.
 const near=x>190&&x<470
 for(const [a,q] of [[348,1],[376,-1]]){rect(a-1,Y-26,4,26,ink);rect(a,Y-25,2,24,'#f6ead0');rect(a-6,Y-31,14,7,ink);for(const i of [0,1]){const lit=near&&Math.floor(t*4)%2===i,u=a-5+i*7;rect(u,Y-30,5,5,lit?'#ff4a56':'#4a1a24');if(lit)glow(u+2,Y-28,12,'#ff4a56cc')}
  c.save();c.translate(a+1,Y-12);c.rotate(near?0:-q*1.25);for(let i=0;i<4;i++)rect(q>0?i*3.2:-i*3.2-3.2,-1.5,3.4,3,i%2?'#fff':'#e8324a');c.restore()}
}
// Cookies cool on the counter of the sweet cupboard. Somebody has bitten most of them.
function sweets({rect},t){
 for(const [x,n] of [[112,3],[304,4],[470,3]]){
  rect(x-4,219,n*17+6,4,ink);rect(x-3,219,n*17+4,2,'#eef6ff')
  for(let i=0;i<n;i++){const a=x+i*17+6,k='#c98343'
   if(i%2){rect(a-6,208,13,11,ink);rect(a-7,210,15,7,ink);rect(a-5,209,11,9,k);rect(a-6,211,13,5,k);for(const [p,q] of [[-3,211],[2,213],[-1,215]])rect(a+p,q,2,2,'#5a2c1c');if(i===3)rect(a+3,208,5,5,'#7a1c38')}
   else{rect(a-4,200,9,8,ink);rect(a-7,207,15,5,ink);rect(a-5,211,11,8,ink);rect(a-3,201,7,6,k);rect(a-6,208,13,3,k);rect(a-4,211,9,4,k);rect(a-4,215,3,4,k);rect(a+2,215,3,4,k);rect(a-2,203,1,1,ink);rect(a+2,203,1,1,ink);rect(a-1,205,3,1,'#fff6ec');rect(a,209,1,1,'#e8324a');rect(a,212,1,1,'#48e9a1')}}
 }
}
// Rolls of wrapping paper, paper stars and a roll that keeps unwinding itself in the craft corner.
function craft({c,rect},t){
 rect(232,206,42,17,ink);rect(233,207,40,15,'#a35f36');for(let i=0;i<6;i++)rect(235+i*6,209+i%2*5,4,3,'#7a4427')
 for(let i=0;i<5;i++){const x=236+i*7.4,h=24+i*5%9;rect(x-1,206-h,7,h,ink);rect(x,207-h,5,h-1,bright[i]);for(let y=0;y<h-4;y+=5)rect(x+y%2*2,209-h+y,3,2,'#fff6ec')}
 const u=10+Math.sin(t*1.2)*6;rect(352,214,12,9,ink);rect(353,215,10,7,'#e8324a');rect(356,217,4,3,'#fff6ec');rect(364,220,u*2,2,'#e8324a');for(let i=0;i<u*2-2;i+=5)rect(365+i,220,2,2,'#fff6ec')
 for(let i=0;i<4;i++){c.save();c.translate(404+i*17,214);c.rotate(Math.sin(t*1.5+i)*.12);for(const a of [0,Math.PI/4]){c.rotate(a);rect(-6,-2,12,4,bright[(i+1)%6]);rect(-2,-6,4,12,bright[(i+1)%6])}rect(-1,-1,2,2,'#ffd548');c.restore()}
}
const always={trains:village,sweets,craft}
// The garage has only one lamp.
export function drawLive(c,name,x,t){
 const fn=rooms[name]||always[name]
 if(!fn)return
 c.save();c.translate(x,CEILING);c.imageSmoothingEnabled=false;fn({c,...paint(c)},t);c.restore()
}
export {car}
