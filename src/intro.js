// The opening story, "The Night the Elves Walked Out". Any key skips it.
// Crops are pixels of art/concepts/house.png. Every spoken line was already recorded.
import {paint,house,parlor,ready,drawTrees} from './route.js'
import {santa,elf,gift,cap,sack,flap} from './sprites.js'
import {stages} from './stages.js'
import {W,H} from './view.js'
import {sprite} from './cellar.js'
const ink='#1d1022',wood='#7a4427',lit='#d99a55',FLOOR=290
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=u=>{u=clamp(u);return u*u*(3-2*u)}
export const figure=(c,x,y,k,fn)=>{c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);fn();c.restore()}
const cut=(c,sx,sy,sw,sh,x,y,k=1)=>{if(ready(house))c.drawImage(house,sx,sy,sw,sh,x,y,sw*k,sh*k)}
export function write(c,text,x,y,size=12,color='#fff4d2',align='center'){
 c.font='bold '+size+'px monospace';c.textAlign=align;c.fillStyle=ink;c.fillText(text,x+1,y+1);c.fillStyle=color;c.fillText(text,x,y)
}
export function caption(c,text,y=336){
 c.font='bold 12px monospace';const w=c.measureText(text).width+22
 c.fillStyle='#24152c';c.fillRect(W/2-w/2-1,y-15,w+2,23);c.fillStyle='#fff4d2';c.fillRect(W/2-w/2,y-14,w,21)
 c.textAlign='center';c.fillStyle='#24152c';c.fillText(text,W/2,y+1)
}
function snow(c,t,n=90,speed=26){for(let i=0;i<n;i++){const s=i%5?1:2;c.fillStyle=i%3?'#fff':'#c9d8ff';c.fillRect((i*71+Math.sin(t+i)*12+W)%W,(i*47+t*(speed+i%7*5))%H,s,s)}}
function night(c,t){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#080d38');g.addColorStop(1,'#26348c');c.fillStyle=g;c.fillRect(0,0,W,H)
 for(let i=0;i<110;i++){c.globalAlpha=.5+.5*Math.sin(t*2+i);c.fillStyle='#fff';c.fillRect(i*97%W,i*61%230,i%9?1:2,i%9?1:2)}
 c.globalAlpha=1
}
function moon(c,x,y,k=1){
 paint(c).glow(x,y,78*k,'#7fb2ff66');c.save();c.beginPath();c.arc(x,y,44*k,0,7);c.clip();cut(c,1500,14,94,94,x-47*k,y-47*k,k);c.restore()
}
// The workshop at the North Pole.
function backdrop(file){
 if(typeof Image==='undefined')return null
 const image=new Image()
 image.src='art/'+file+'.png'
 return image
}
const skyline=backdrop('skyline'),bedroom=backdrop('bedroom')
const poleArt=backdrop('pole'),shopArt=backdrop('workshop')
function plate(c,image){
 c.save()
 c.imageSmoothingEnabled=false
 c.drawImage(image,0,0,W,H)
 c.restore()
}
export function workshop(c,t){
 const {rect,glow}=paint(c)
 if(ready(shopArt))plate(c,shopArt)
 else{
 rect(0,0,W,H,'#2a1c26')
 for(let y=0;y<150;y+=14)for(let x=-(y/14&1)*15;x<W;x+=30){rect(x+1,y+1,28,12,(x*7+y*3)%5<2?'#4a3038':'#3f2832');rect(x+1,y+1,28,1,'#6a4648')}
 cut(c,322,705,368,165,0,FLOOR-149,.905);cut(c,990,705,345,165,331,FLOOR-149,.905)
 for(const y of [0,136]){rect(0,y,W,11,ink);rect(0,y+1,W,9,wood);rect(0,y+1,W,2,lit)}
 rect(0,FLOOR,W,H-FLOOR,'#4a2a26');for(let j=0;j<5;j++)for(let x=-j%2*40;x<W;x+=80){rect(x+1,FLOOR+j*14,78,13,'#6e3c2c');rect(x+1,FLOOR+j*14,78,1,j?'#93563a':'#ffd27a')}
 for(const x of [166,501])glow(x,172,70+3*Math.sin(t*9+x),'#ffb04a44')
 }
 // The sign nobody likes.
 rect(219,10,3,22,ink);rect(418,10,3,22,ink);rect(196,30,248,52,ink);rect(198,32,244,48,wood);rect(198,32,244,2,lit);rect(204,38,232,36,'#f4e3bd')
 write(c,'DAYS WITHOUT A BREAK',320,52,12,'#7a2532');write(c,'364',320,70,17,'#c31d33')
}
const crew=[[2,70,1],[3,150,1],[6,235,-1],[1,400,1],[5,480,-1],[4,560,-1]]
// Knock falls on the half second, each elf slightly out of step.
const knock=(t,i)=>(t*1.8+i*.31)%1
function hammer(c,i,t){
 const a=-1.9+ease(knock(t,i)*1.25)*2.1
 c.save();c.translate(5,-12);c.rotate(a)
 c.fillStyle=ink;c.fillRect(-1,-2,15,4);c.fillRect(10,-6,8,12);c.fillStyle='#c98343';c.fillRect(0,-1,12,2);c.fillStyle='#b9bfd4';c.fillRect(11,-5,6,10);c.restore()
 if(knock(t,i)>.82){c.fillStyle='#ffe374';for(let k=0;k<4;k++)c.fillRect(18+k*3,-8-k*3%7,2,2)}
}
export function megaphone(c,talk,t){
 c.fillStyle=ink;c.beginPath();c.moveTo(7,-17);c.lineTo(26,-27);c.lineTo(26,-5);c.lineTo(7,-12);c.fill()
 c.fillStyle='#dc1930';c.beginPath();c.moveTo(9,-16);c.lineTo(24,-24);c.lineTo(24,-8);c.lineTo(9,-13);c.fill();c.fillStyle='#ffe374';c.fillRect(24,-26,2,20)
 if(talk){c.strokeStyle='#ffe374';c.lineWidth=1.5;for(let i=0;i<3;i++){const f=(t*2+i/3)%1;c.globalAlpha=1-f;c.beginPath();c.arc(25,-16,6+f*22,-.6,.6);c.stroke()}c.globalAlpha=1}
}
// The sleigh, cut out of the house painting. (x, y) is where the runners rest.
export function sleigh(c,x,y,k,a=0){
 c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a);c.scale(k,k);c.translate(-86,-107);c.beginPath()
 for(const [u,v] of [[0,37],[15,30],[17,14],[23,0],[54,0],[60,18],[66,11],[94,11],[103,27],[128,33],[128,59],[135,61],[160,55],[167,65],[160,77],[170,87],[167,104],[153,107],[7,107],[0,94],[17,88],[17,55],[0,45]])c.lineTo(u,v)
 c.clip();cut(c,1067,8,172,107,0,0);c.restore()
}
export function roofTop(c,t){
 const {rect,glow}=paint(c)
 if(ready(skyline))plate(c,skyline)
 else{
 night(c,t);moon(c,410,78,1.1)
 for(let i=0;i<13;i++){
  const x=i*56-40,h=34+i*37%44
  c.fillStyle='#303b7d';c.beginPath();c.moveTo(x,290);c.lineTo(x+32,262-h);c.lineTo(x+64,290);c.fill();c.fillStyle='#8fa4e8';c.beginPath();c.moveTo(x,276);c.lineTo(x+32,258-h);c.lineTo(x+64,276);c.lineTo(x+32,268-h);c.fill();rect(x+28,284-h,7,9,'#ffc55a')
 }
 }
 for(let j=0;j<6;j++)for(let x=-j%2*18;x<W;x+=36){rect(x,FLOOR+12+j*12,35,11,j%2?'#7a2433':'#8a2c3a');rect(x,FLOOR+12+j*12,35,1,'#b34a50')}
 for(let x=0;x<W;x+=8){const h=8+4*Math.sin(x*.05);rect(x,FLOOR-h/2,8,h+12,'#dfe8ff');rect(x,FLOOR-h/2,8,3,'#fff');if(x%24===0)rect(x+2,FLOOR+h/2+9,3,5+x%9,'#bcd0ff')}
 // A wide chimney, big enough for a crew of elves.
 rect(478,204,84,90,ink);for(let y=206;y<292;y+=10)for(let x=480-(y/10&1)*9;x<560;x+=18){const l=Math.max(480,x),r=Math.min(560,x+17);if(r>l){rect(l,y,r-l,9,'#93493d');rect(l,y,r-l,1,'#c0694f')}}
 rect(470,196,100,13,ink);rect(472,198,96,9,'#a85542');rect(471,192,98,8,'#fff')
 glow(520,196,40+4*Math.sin(t*7),'#ffac3544')
}
const gifts=[[60,284],[112,287],[150,283],[196,288],[250,284],[292,287],[338,283],[384,288],[430,285]]
export const scenes=[
 {id:'pole',len:6.4},{id:'straw',len:6.4},{id:'walkout',len:8.6},{id:'stow',len:5.6},{id:'roof',len:5.8},{id:'sleep',len:5},{id:'lights',len:3.6},{id:'home',len:7.4},{id:'fall',len:4.6}
]
const art={
 pole(c,t){
  const {rect,glow}=paint(c)
  if(t>2.9){
   workshop(c,t)
   crew.forEach(([v,x,d],i)=>figure(c,x,FLOOR+4,1.7,()=>{elf(c,0,0,d,false,t*.4+i,false,v);c.scale(d,1);hammer(c,i,t)}))
   figure(c,320,FLOOR+30,1.9,()=>{elf(c,0,0,1,false,t*.4,false,0);hammer(c,6,t)})
   return
  }
  // Outside: one warm workshop in a lot of snow.
  night(c,t);moon(c,520,78,1)
  c.save();c.translate(W/2,H/2+30);c.scale(1+t*.05,1+t*.05);c.translate(-W/2,-H/2-30)
  if(ready(poleArt))plate(c,poleArt)
  else{
  for(let i=0;i<16;i++){const x=i*46-20,h=50+i*29%46;if(x>190&&x<420)continue;for(let j=0;j<4;j++){c.fillStyle=j%2?'#27407f':'#1e3269';c.beginPath();c.moveTo(x+20,262-h+j*14);c.lineTo(x-4-j*4,262-h+32+j*18);c.lineTo(x+44+j*4,262-h+32+j*18);c.fill();c.fillStyle='#dfe8ff';c.fillRect(x+16-j*2,262-h+j*14+3,8+j*4,3)}}
  rect(-60,268,W+120,160,'#dfe8ff');rect(-60,268,W+120,4,'#fff');for(let i=0;i<24;i++)rect(i*31-20,284+i*17%70,26,2,'#b9c9f2')
  rect(212,186,216,86,ink);rect(214,188,212,82,'#7b382f');for(let y=190;y<268;y+=9)rect(214,y,212,1,'#a8553f')
  c.fillStyle=ink;c.beginPath();c.moveTo(192,192);c.lineTo(320,104);c.lineTo(448,192);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(196,188);c.lineTo(320,100);c.lineTo(444,188);c.lineTo(428,190);c.lineTo(320,118);c.lineTo(212,190);c.fill()
  rect(368,104,26,48,ink);rect(370,106,22,44,'#93493d');rect(366,100,30,7,'#fff')
  for(let i=0;i<5;i++){const u=(t*.3+i/5)%1;c.globalAlpha=(1-u)*.6;c.fillStyle='#b3b7e4';c.beginPath();c.arc(381+u*30,98-u*70,5+u*12,0,7);c.fill()}c.globalAlpha=1
  for(const x of [234,372]){glow(x+17,220,52,'#ffb04a77');rect(x-2,202,38,38,ink);rect(x,204,34,34,'#ffc95a');rect(x+16,204,2,34,ink);rect(x,220,34,2,ink);if(Math.sin(t*9+x)>0)rect(x+5,224,9,14,'#8a4526')}
  rect(300,206,40,64,ink);rect(302,208,36,62,'#17704a');rect(330,238,4,4,'#ffe374');rect(268,174,104,20,ink);rect(270,176,100,16,'#f4e3bd');write(c,'TOY WORKSHOP',320,188,11,'#7a2532')
  for(let x=200;x<440;x+=13){const k=['#ff4a56','#4ee06f','#57c8ff','#ffd24a'][(x/13|0)%4],y=196-Math.max(0,0);rect(x,y,4,5,k);if(Math.sin(t*4+x)>0)glow(x+2,y+2,9,k+'99')}
  }
  c.restore();snow(c,t,150,34)
  if(t>.4)write(c,'THE NORTH POLE · CHRISTMAS EVE',W/2,336,15)
 },
 straw(c,t){
  const {rect,glow}=paint(c)
  rect(0,0,W,H,'#352029');for(let y=0;y<H;y+=24)for(let x=-(y/24&1)*26;x<W;x+=52){rect(x+1,y+1,50,22,(x*7+y*3)%5<2?'#4a3038':'#412a34');rect(x+1,y+1,50,1,'#65434a')}
  if(ready(shopArt)){plate(c,shopArt);rect(0,0,W,H,'#180d2766')}
  glow(320,120,320,'#ffb04a33')
  if(t<3.3){ // A mug, a hopeful face and exactly one marshmallow.
   figure(c,236,330,7,()=>elf(c,0,0,1,false,0,false,1,t>1.5&&t<2?2:0))
   rect(0,322,W,38,ink);rect(0,324,W,36,wood);rect(0,324,W,3,lit)
   const x=420,y=322;rect(x-46,y-82,92,82,ink);rect(x+44,y-64,30,44,ink);rect(x+44,y-56,20,28,'#4a3038');rect(x-42,y-78,84,76,'#c31d33');rect(x-42,y-78,10,76,'#f0505c');rect(x+30,y-78,12,76,'#8c1428')
   rect(x-40,y-76,80,10,'#5a2c1c');rect(x-36,y-74,72,3,'#8a4a2c');for(let i=0;i<3;i++)write(c,'❄',x-20+i*20,y-30,15,'#fff')
   for(let i=0;i<4;i++){const u=(t*.5+i/4)%1;c.globalAlpha=(1-u)*.35;c.fillStyle='#fff';c.beginPath();c.arc(x-24+i*16+Math.sin(t*2+i)*5,y-84-u*70,5+u*8,0,7);c.fill()}c.globalAlpha=1
   const fall=clamp((t-.7)/.75),my=-30+fall*fall*(y-50),bob=fall===1?Math.sin(t*5)*2:0
   rect(x-12,my-12+bob-(fall===1?14:0),24,18,ink);rect(x-10,my-10+bob-(fall===1?14:0),20,14,'#fff6ec');rect(x-10,my+bob-(fall===1?14:0),20,4,'#e3cfc4')
   if(t>1.45&&t<1.9)for(let i=0;i<7;i++){const u=(t-1.45)/.45,a=-2.7+i*.37;rect(x+Math.cos(a)*u*60,y-78+Math.sin(a)*u*50+u*u*40,5,5,'#8a4a2c')}
   if(t>1.5)write(c,'PLOP.',x,y-128,20,'#ffe374')
   caption(c,t<1.5?'One mug of cocoa, after 364 days of work...':'...with ONE marshmallow.',350)
  }else{ // Kevin has seen enough.
   const u=t-3.3,k=1+u*.03
   figure(c,300,470,15*k,()=>elf(c,0,0,1,false,0,false,0,0,{drop:Math.round(ease((u-.7)/1.1)*4)}))
   if(u>1.9){c.fillStyle='#ffe374';for(let i=0;i<3;i++){c.save();c.translate(466,86);c.rotate(-.9+i*.4);c.fillRect(0,-3,26,6);c.restore()}}
   rect(0,0,W,34,'#000');rect(0,H-34,W,34,'#000')
  }
 },
 walkout(c,t,s){
  const {rect}=paint(c),talk=s.talk
  workshop(c,t)
  const up=ease((t-.1)/.45),kx=300,ky=FLOOR+4-Math.sin(clamp((t-.1)/.45)*Math.PI)*40-up*52,party=t>5.9
  rect(250,FLOOR-48,104,52,ink);rect(252,FLOOR-46,100,9,'#c98343');rect(252,FLOOR-46,100,2,'#ffd27a');for(const x of [256,338])rect(x,FLOOR-37,10,39,'#8d5130')
  crew.forEach(([v,x,d],i)=>{
   const hop=party?Math.abs(Math.sin(t*7+i))*16:0
   figure(c,x,FLOOR+10-hop,1.7,()=>elf(c,0,0,x<kx?1:-1,false,t+i,false,v,party?flap(true):0,{bare:party}))
   if(party){const u=t-5.9-i*.06,y=FLOOR-46-Math.max(0,220*u-95*u*u);if(u>0&&y<FLOOR-30){c.save();c.translate(x+Math.sin(u*3+i)*14,y);c.rotate(Math.sin(u*5+i));c.scale(1.7,1.7);cap(c,v,0,0);c.restore()}else if(u>0)figure(c,x,FLOOR+16,1.7,()=>cap(c,v,10,0))}
  })
  figure(c,kx,ky,2.1,()=>{elf(c,0,0,1,false,t,false,0,flap(talk));megaphone(c,talk,t)})
  // The list of demands rolls out across the floor.
  if(t>5.4){
   const len=ease((t-5.4)/1.5)*560,x=40,y=FLOOR+22
   rect(x-2,y-2,len+4,44,ink);rect(x,y,len,40,'#f7ebc8');rect(x,y+36,len,4,'#d9c08d')
   c.save();c.beginPath();c.rect(x,y,len,40);c.clip()
   ;['1. FOUR-DAY WEEK','2. REAL COCOA','3. TALLER STOOLS','4. HAZARD PAY','5. GIFT TAG CREDIT','6. BAHAMAS OFFICE','7. RETIRE AT 400','8. NO SINGING','9. A UNION REP','10. DENTAL!'].forEach((s,i)=>{c.font='bold 8.5px monospace';c.textAlign='left';c.fillStyle='#7a2532';c.fillText(s,x+12+Math.floor(i/2)*108,y+15+i%2*16)});c.restore()
   rect(x+len-8,y-7,18,54,ink);rect(x+len-6,y-5,14,50,'#e6d2a0');rect(x+len-4,y-5,4,50,'#fff8e0')
  }
  if(s.words)caption(c,'KEVIN: '+s.words,110)
 },
 stow(c,t){
  const {rect}=paint(c)
  night(c,t);moon(c,96,70,.9)
  rect(0,268,W,92,'#dfe8ff');rect(0,268,W,4,'#fff');for(let i=0;i<26;i++)rect(i*31-10,284+i*17%70,26,2,'#b9c9f2')
  if(ready(poleArt))plate(c,poleArt)
  const busy=t>1.2,w=busy?Math.sin(t*26)*(Math.sin(t*3)>0?3:0):0,peek=ease((t-2.6)/.5)-ease((t-5)/.4)
  // Kevin rises out of the spare sack behind the sleigh.
  if(peek>0){c.save();c.beginPath();c.rect(0,0,W,250);c.clip();figure(c,462,290-peek*30,2.2,()=>elf(c,0,0,t<3.7?-1:1,false,0,false,0));c.restore()}
  c.save();c.translate(456+w,308);c.scale(4.4,4.4);sack(c,0,0);c.restore()
  if(busy&&peek<.1)for(const [x,y] of [[404,232],[516,240]])write(c,'?!',x,y+Math.sin(t*9)*3,16,'#ffe374')
  sleigh(c,300,312,1.5)
  const walk=ease(t/1.5),sx=50+walk*96,nod=Math.sin(t*5)*2
  figure(c,sx,318+(walk===1?nod*.4:0),2.2,()=>santa(c,0,0,walk<1?1:-1,0,walk<1,t,'blaster',flap(walk===1&&Math.sin(t*2.2)>-.3)))
  if(walk===1)for(let i=0;i<3;i++){const u=(t*.45+i/3)%1;c.globalAlpha=1-u;write(c,i%2?'♪':'♫',sx-34-u*30+Math.sin(u*9)*7,206-u*64,20,'#ffe374')}c.globalAlpha=1
  snow(c,t,110)
  caption(c,peek>.3?'Nobody here but us presents.':'Santa loads the sleigh. He notices nothing.')
 },
 roof(c,t){
  roofTop(c,t)
  const u=clamp(t/1.7),land=u===1,x=-120+ease(u)*320,y=land?FLOOR+6:FLOOR+6-Math.sin((1-u)*1.5)*190
  if(!land)for(let i=0;i<9;i++)paint(c).rect(x-90-i*15,y-30+i*3+Math.sin(t*20+i)*4,3,3,i%2?'#ffe374':'#fff')
  // Six elves leap from the sack and down the chimney.
  ;[0,6,3,1,5,4].forEach((v,i)=>{
   const q=(t-2.1-i*.38)/1
   if(q<=0||q>=1)return
   const a=230+q*290,b=FLOOR-40-Math.sin(q*Math.PI)*120-(q>.5?0:0)-q*34
   c.save();if(q>.8){c.beginPath();c.rect(0,0,W,197);c.clip()}figure(c,a,q>.8?b+(q-.8)*260:b,1.7,()=>elf(c,0,0,1,true,t,false,v,flap(true)));c.restore()
  })
  const shout=t>2.7&&t<5.4
  figure(c,x+66,y-(land?16+(shout?Math.abs(Math.sin(t*9))*5:0):8),land?1.8:1.5,()=>santa(c,0,0,1,shout?-.35:0,false,t,'blaster',flap(shout)))
  sleigh(c,x,y,1.1,land?0:.16*(1-u))
  if(shout)caption(c,'SANTA: GET BACK HERE, YOU BAD ELVES!',322)
  if(t>1.7&&t<2.2)for(let i=0;i<16;i++){const k=(t-1.7)/.5;paint(c).rect(x-80+i*11+(i-8)*k*8,FLOOR-k*34*(i%3+1)/2+k*k*30,4,4,'#fff')}
  snow(c,t,90)
 },
 sleep(c,t){
  const {rect,glow}=paint(c)
  if(t<2.9){ // The camera drifts across the children's room.
   const k=2.2
   c.save();c.translate(-ease(t/2.3)*205,0);if(ready(bedroom))c.drawImage(bedroom,0,0,858,360);else cut(c,172,275,390,165,0,0,k)
   const child=(x,y,hair)=>{
    const q=3,disc=(r,k,dx=0,dy=0,from=-r,to=r)=>{for(let j=from;j<=to;j++){const w=Math.round(Math.sqrt(r*r+r*.8-j*j));rect(x+dx-w*q,y+dy+j*q,w*2*q,q,k)}}
    disc(7,ink);disc(6,'#ffb684');disc(6,'#f88a64',0,0,4,6)
    disc(7,ink,-1,-3,-7,-1);disc(6,hair,-1,-3,-6,-2);rect(x-19,y-8,6,12,hair);rect(x-10,y-21,14,3,'#ffffff33');rect(x-4,y-28,4,5,hair);rect(x+2,y-30,4,7,hair)
    for(const e of [-6,7]){rect(x+e,y-1,8,2,ink);rect(x+e+1,y+1,6,1,ink)}rect(x+3,y+7,5+Math.round(Math.sin(t*2.4)+1),3,'#991631');rect(x-9,y+4,4,3,'#ff8871');rect(x+13,y+4,4,3,'#ff8871')
    for(let i=0;i<3;i++){const u=(t*.45+i/3)%1;c.globalAlpha=1-u;write(c,'Z',x+24+u*36,y-22-u*70,13+u*16,'#fff')}c.globalAlpha=1
   }
   child(ready(bedroom)?80:88,ready(bedroom)?231:246,'#774039')
   // The little one curls up on the bench under a red blanket.
   if(ready(bedroom))child(604,237,'#c98343')
   else{child(672,246,'#c98343');rect(704,228,84,10,ink);rect(706,230,80,9,'#b93046');rect(690,236,122,44,ink);rect(692,238,118,40,'#a32036');for(let x=700;x<806;x+=18){rect(x,238,3,40,'#cf3a4c');rect(x+8,250,6,6,'#fff4e6')}rect(692,238,118,3,'#ff7a7a')
   }
   c.restore();rect(0,0,W,H,'#0a0f3c4d');glow(330,110,200,'#7fb2ff22')
   caption(c,'Shh. The children are fast asleep.');return
  }
  // Downstairs, a lovely tree with nothing under it.
  rect(0,0,W,H,'#5b2631');for(let x=0;x<W;x+=20){rect(x,0,1,300,'#3f1a28');rect(x+1,0,1,300,'#793635')}
  for(const x of [30,434]){rect(x-4,44,184,150,ink);paint(c).piece(parlor,182,0,123,101,x,48,176,142);rect(x-10,40,196,8,wood);rect(x-10,188,196,10,wood);rect(x-10,188,196,2,lit)}
  rect(0,290,W,12,ink);rect(0,291,W,9,wood);rect(0,300,W,60,'#6e3c2c');rect(0,300,W,3,'#ffd27a');for(let x=0;x<W;x+=64)rect(x,303,1,57,'#4a2420')
  c.save();c.translate(330,302);c.scale(2.3,2.3);drawTrees(c,-300,t,[{x:0,y:0}]);c.restore()
  for(const [x,w] of [[218,62],[386,62]]){c.globalAlpha=.6+.4*Math.sin(t*6);c.strokeStyle='#ffe374';c.lineWidth=2;c.setLineDash([6,5]);c.strokeRect(x,262,w,40);c.setLineDash([]);c.globalAlpha=1;write(c,'?',x+w/2,290,20,'#ffe374')}
  rect(0,0,W,H,'#0a0f3c33');caption(c,'And not one present under the tree.')
 },
 lights(c,t){
  const {rect,glow}=paint(c)
  if(ready(house))c.drawImage(house,0,0,W,H);else rect(0,0,W,H,'#111a4c')
  // Attic, bedrooms, ground floor, cellar.
  const k=W/1672,floors=[[300,100,1080,160],[92,262,1488,190],[92,460,1488,232],[62,700,1530,192]]
  floors.forEach(([x,y,w,h],i)=>{
   const on=t<.5+i*.62,flash=Math.abs(t-.5-i*.62)<.12
   if(!on){c.save();if(!i){c.beginPath();c.moveTo(840*k,35*k);c.lineTo(1380*k,258*k);c.lineTo(300*k,258*k);c.clip();rect(0,0,W,120,'#070518e8')}else rect(x*k,y*k,w*k,h*k,'#070518e8');c.restore()
    for(let n=0;n<3;n++){const a=(x+w*(.2+n*.3))*k,b=(y+h*.66)*k;if((t*1.3+n*.4+i)%1.6>.2)for(const d of [0,7]){rect(a+d,b,4,3,'#ffe374');rect(a+d+1,b,2,3,ink)}}
   }
   if(flash)rect(0,0,W,H,'#fff4d222')
  })
  snow(c,t,70)
  if(t>3)write(c,'hee hee hee!',W/2,346,15,'#ffe374')
 },
 home(c,t,s){
  roofTop(c,t)
  sleigh(c,92,FLOOR+6,1.1)
  const grab=i=>clamp((t-1.5-i*.12)/.4),x=230
  if(t<6.1){
   gifts.forEach(([a,b],i)=>{const u=grab(i);if(u<1)gift(c,a+(x-34-a)*u,b+8-Math.sin(u*Math.PI)*70+(FLOOR-30-b)*u)})
   const front=t>3.1
   figure(c,x,FLOOR+6,front?2.2+Math.min(.8,(t-3.1)*.5):2.2,()=>santa(c,0,0,1,0,false,t,'blaster',flap(s.talk)))
   if(t<1.4)write(c,'!',x+10,160+Math.sin(t*20)*2,34,'#ff4a56')
  }else{
   const u=clamp((t-6.1)/1.1),a=x+(520-x)*Math.min(1,u*1.25),b=FLOOR+6-Math.sin(Math.min(1,u*1.25)*Math.PI*.62)*165
   c.save();if(u>.72){c.beginPath();c.rect(0,0,W,197);c.clip()}figure(c,a,u>.72?b+(u-.72)*420:b,1.9,()=>santa(c,0,0,1,0,true,t,'blaster',flap(true)));c.restore()
  }
  snow(c,t,90)
  if(s.words)caption(c,s.words)
 },
 fall(c,t){
  const {rect}=paint(c),y=t*900
  rect(0,0,W,H,'#1a0d18')
  for(let j=-1;j<26;j++)for(let x=170-(j&1)*15;x<470;x+=30){const a=j*15-y%30,l=Math.max(170,x),r=Math.min(470,x+28);if(r>l){rect(l,a,r-l,13,(x+j)%4?'#5a2c2e':'#6b3634');rect(l,a,r-l,1,'#8d4a42')}}
  for(const x of [150,470]){rect(x,0,20,H,ink);rect(x+3,0,14,H,'#3a1d22')}
  for(let i=0;i<22;i++)rect(180+i*53%280,(i*71-y*1.6)%H+((i*71-y*1.6)%H<0?H:0),2,26,'#ffffff44')
  c.save();c.translate(320+Math.sin(t*9)*18,168);c.rotate(Math.sin(t*7)*.45);c.scale(2.3,2.3);santa(c,0,20,1,-1,true,t,'blaster',3);c.restore()
  write(c,'HO HO... WHOOOOA!',320,62+Math.sin(t*30)*2,18,'#ffe374')
  // Past the fireplace and all the way down the coal chute into the cellar (Manny, 2026-12-18).
  if(t>2.2){
   const u=clamp((t-2.2)/.5)
   const im=sprite('fall')
   if(im){
    // The landing shakes the picture, then settles.
    const k=(1-u)*5;c.save();c.imageSmoothingEnabled=true;c.translate(Math.sin(t*70)*k,Math.cos(t*83)*k);c.drawImage(im,-6,-4,W+12,H+8);c.restore()
    c.globalAlpha=(1-u)*.8;rect(0,0,W,H,'#fff');c.globalAlpha=1
    caption(c,'THUMP. Straight down the coal chute, into the cellar.');return
   }
   rect(0,0,W,H,'#120e16')
   for(let i=0;i<46;i++){const x=i*14,h=30+Math.abs(Math.sin(i*1.7))*40;rect(x,H-h,13,h,i%2?'#2c2838':'#3d3650')}
   c.save();c.translate(320,H-58);c.scale(2.3,2.3);santa(c,0,20,1,-1,true,t,'blaster',3);c.restore()
   c.globalAlpha=1-u;rect(0,0,W,H,'#fff');c.globalAlpha=1
   for(let i=0;i<14;i++){const a=i*.45,r=40+u*90;c.globalAlpha=.6*(1-u*.7);rect(320+Math.cos(a)*r,H-70-Math.abs(Math.sin(a))*r*.6,10,10,'#4a4458');c.globalAlpha=1}
   caption(c,'THUMP. Straight down the coal chute, into the cellar.')
  }
 }
}
export class Intro{
 constructor(cue){this.cue=cue;this.i=0;this.t=0;this.fired=new Set();this.done=false}
 // Things heard or said once at a set moment of a scene.
 at(when,name,...more){const id=this.i+name+when;if(this.t>=when&&!this.fired.has(id)){this.fired.add(id);this.cue(name,...more)}}
 update(dt){
  this.t+=dt
  if(this.t>=scenes[this.i].len){this.t-=scenes[this.i].len;if(++this.i===scenes.length){this.i--;this.done=true;return true}}
  const {id}=scenes[this.i]
  if(id==='pole')for(let n=0;n<8;n++)this.at(3+n*.5,'clank')
  if(id==='straw')this.at(1.45,'boing')
  if(id==='walkout'){this.at(.1,'dash');this.at(.6,'kevin',2);this.at(3.1,'kevin',3);this.at(5.5,'paper');this.at(5.9,'level')}
  if(id==='stow')for(const n of [1.3,2,2.6])this.at(n,'snow')
  if(id==='roof'){this.at(.1,'dash');this.at(1.7,'thud');for(let n=0;n<6;n++)this.at(2.2+n*.38,'boing')}
  if(id==='lights')for(let n=0;n<4;n++)this.at(.5+n*.62,'clank')
  if(id==='home'){this.at(1.5,'paper');this.at(2.2,'paper');this.at(2.9,'santa');this.at(6.1,'dash')}
  if(id==='fall'){this.at(.05,'theft');this.at(2.2,'thud')}
 }
 // `s` carries who is speaking: {talk, words}.
 draw(c,s){
  const now=scenes[this.i],left=now.len-this.t
  c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.imageSmoothingEnabled=false
  art[now.id](c,this.t,s)
  const dark=Math.max(1-this.t/.3,1-left/.25)
  if(dark>0){c.globalAlpha=clamp(dark);c.fillStyle='#0b0718';c.fillRect(0,0,W,H);c.globalAlpha=1}
  write(c,'ANY KEY SKIPS',W-10,16,9,'#cbb9d8','right')
  c.restore();c.imageSmoothingEnabled=false
 }
}
