// Every stretch of the living-room floor and the kitchen is its own place.
// Each function paints one 480-wide stretch, from CEILING down to the floor at 244.
// Crops are pixels of the approved paintings in art/.
import {picture} from './picture.js'
import {CEILING} from './view.js'
const ink='#1d1022',wood='#753125',oak='#8d5130',lit='#ec9a4a',gold='#ffd27a',F=244
function kit(c,p,art){
 const {rect,glow}=p
 const crop=(im,sx,sy,sw,sh,x,y,k=1,{flip=false,path}={})=>{
  c.save();if(flip){c.translate(x+sw*k,y);c.scale(-1,1)}else c.translate(x,y)
  if(path){c.beginPath();for(const [a,b] of path)c.lineTo(a*k,b*k);c.closePath();c.clip()}
  c.drawImage(art[im],sx,sy,sw,sh,0,0,sw*k,sh*k);c.restore()
 }
 const box=(x,y,w,h,k,top)=>{
  if(w>9&&h>4)rect(x+1,y+2,w+2,h+2,'#170d2459')
  rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,k)
  if(w>4&&h>4){
   rect(x,y,1,h-1,'#ffedd74a');rect(x+w-2,y,2,h,'#240c214a')
   rect(x,y+h-2,w-1,2,'#190d2542');rect(x,y,w-1,1,'#ffe19d40')
  }
  if(top)rect(x,y,w,Math.min(2,h),top)
 }
 const disc=(x,y,r,k)=>{c.fillStyle=k;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r+r*.8-j*j));c.fillRect(x-w,y+j,w*2+1,1)}}
 const ball=(x,y,r,k)=>{
  disc(x,y,r+1,ink);disc(x,y,r,k)
  const shine=c.createRadialGradient(x-r*.4,y-r*.5,0,x,y,r)
  shine.addColorStop(0,'#fff3c685');shine.addColorStop(.46,'#ffe4ba00');shine.addColorStop(1,'#240d287d')
  disc(x,y,r,shine);rect(x-r/2,y-r*.6,Math.max(1,r*.5),1,'#ffffffcc')
 }
 const frame=(im,sx,sy,sw,sh,x,y,k)=>{const w=sw*k,h=sh*k;rect(x-6,y-6,w+12,h+12,ink);rect(x-5,y-5,w+10,h+10,'#a8642f');rect(x-5,y-5,w+10,2,gold);rect(x-1,y-1,w+2,h+2,ink);crop(im,sx,sy,sw,sh,x,y,k)}
 const shelf=(x,y,w)=>{box(x,y,w,5,oak,lit);for(const u of [x+6,x+w-11])box(u,y+6,5,6,wood)}
 const books=(x,y,w,h,seed=0)=>{for(let u=0,n=seed;u<w-4;n++){const b=4+n*7%4,t=h-n*5%6;rect(x+u,y-t,b,t,ink);rect(x+u+1,y-t+1,b-1,t-1,['#a8283c','#2c5f86','#2f7a4c','#c98a34','#6a3b86','#8a4a2c'][n*5%6]);rect(x+u+1,y-t+4,b-1,1,'#ffe59888');u+=b+(n%9===8?4:0)}}
 const curtain=(x,w,y,h,k='#a8203a',dark='#6d1228',light='#d8415a')=>{rect(x-1,y,w+2,h+1,ink);for(let u=0;u<w;u+=7){rect(x+u,y,Math.min(7,w-u),h,k);rect(x+u,y,2,h,light);rect(x+u+5,y,Math.min(2,w-u-5),h,dark)}}
 const pane=(x,y,w,h,arch=false)=>{ // A snowy night behind glass.
  c.save();c.beginPath();if(arch){c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h)}else c.rect(x,y,w,h);c.closePath()
  c.lineWidth=12;c.strokeStyle=ink;c.stroke();c.lineWidth=9;c.strokeStyle='#8d5130';c.stroke();c.clip()
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#0e1a55');g.addColorStop(1,'#4a6fc4');c.fillStyle=g;c.fillRect(x,y,w,h)
  for(let i=0;i<w*h/160;i++)rect(x+i*37%w,y+i*53%h,i%4?1:2,i%4?1:2,'#fff')
  for(let i=0;i<w/22;i++){const a=x+8+i*23,b=y+h-34-i*17%26;for(let j=0;j<4;j++){c.fillStyle=j%2?'#31549a':'#26437f';c.beginPath();c.moveTo(a,b+j*9);c.lineTo(a-6-j*3,b+14+j*9);c.lineTo(a+6+j*3,b+14+j*9);c.fill();rect(a-3-j,b+j*9+3,6+j*2,2,'#e6efff')}}
  rect(x,y+h-9,w,9,'#dfe8ff');rect(x+w/2-2,y,4,h,'#8d5130');for(let j=arch?w/2:h/2;j<h-8;j+=h/2)rect(x,y+j,w,4,'#8d5130');c.restore()
 }
 const candle=(x,y,h=12)=>{box(x-2,y-h,4,h,'#fff4d2');rect(x-1,y-h-6,2,5,'#ffce54');glow(x,y-h-4,16,'#ffb84866')}
 return {c,rect,glow,crop,box,disc,ball,frame,shelf,books,curtain,pane,candle}
}
const planks=({rect},k,dark,light,step=12)=>{rect(0,CEILING,480,F-CEILING,k);for(let x=0;x<480;x+=step){rect(x,CEILING,1,F-CEILING,dark);rect(x+1,CEILING,1,F-CEILING,light)}}
const stripes=({rect},a,b,trim)=>{rect(0,CEILING,480,F-CEILING,a);for(let x=0;x<480;x+=30){rect(x,CEILING,15,F-CEILING,b);rect(x,CEILING,1,F-CEILING,trim);for(let y=CEILING+20+x%60/3;y<F;y+=40){rect(x+6,y,3,7,trim);rect(x+4,y+2,7,3,trim)}}}
const dado=({rect},y,k,dark,light)=>{rect(0,y,480,F-y,ink);rect(0,y+1,480,5,light);for(let x=0;x<480;x+=40){rect(x,y+8,39,F-y-8,k);rect(x+6,y+16,27,F-y-26,dark);rect(x+7,y+17,25,1,light)}rect(0,F-9,480,9,dark)}
const brick=({rect},ks,y0=CEILING,y1=F,w=24,h=10)=>{rect(0,y0,480,y1-y0,ink);for(let y=y0,r=0;y<y1;y+=h,r++)for(let x=-(r%2)*w/2;x<480;x+=w){const k=ks[((x*7+r*13)%ks.length+ks.length)%ks.length];rect(x+1,y+1,w-1,h-1,k);rect(x+1,y+1,w-1,1,'#ffffff1c')}}
const tiles=({rect},a,b,y0,y1,s=14)=>{for(let y=y0,r=0;y<y1;y+=s,r++)for(let x=0;x<480;x+=s){const k=(x/s*3+r*5)%7<2?b:a;rect(x,y,s,Math.min(s,y1-y),ink);rect(x+1,y+1,s-1,Math.min(s,y1-y)-1,k);rect(x+1,y+1,s-2,1,'#ffffff33')}}

export const parlorRooms=[
 k=>{ // Entrance hall.
  const {rect,box,ball,glow,frame,pane,candle,curtain,crop,disc}=k
  stripes(k,'#2c4a3e','#345749','#4d7a5c');dado(k,176,'#6a3527','#4d241f',lit)
  // The front door, with snow blown over the step.
  box(184,28,112,216,wood,lit);box(192,38,96,206,'#8c2234','#d8505f');for(const [a,b] of [[200,120],[246,120],[200,182],[246,182]]){box(a,b,34,50,'#6d1526');rect(a+3,b+3,28,2,'#b93a4c')}
  pane(206,52,68,48,true);crop('net',735,10,200,178,211,86,.29,{path:[[0,90],[10,45],[50,5],[100,0],[150,8],[190,50],[200,95],[185,145],[140,175],[95,178],[40,165],[8,130]]});ball(280,160,4,gold)
  for(let x=180;x<300;x+=9)rect(x,238-x%4,9,7,'#eef3ff');glow(240,70,90,'#8fb4ff33')
  // Coat stand, umbrella pot and a tall clock.
  box(58,96,5,148,oak);rect(44,240,34,5,ink);rect(46,239,30,4,oak);for(const [x,q] of [[42,'#2c5f86'],[64,'#c98a34']]){box(x,112,19,62,q);rect(x+3,116,2,54,'#ffffff33')}box(48,88,26,12,'#a8203a');rect(46,98,30,4,'#fff4d2')
  box(96,206,22,38,'#2c5f86','#57a0c8');for(const x of [100,107,113]){rect(x,178,2,30,ink);rect(x-2,174,5,5,'#c98a34')}
  box(372,84,44,160,oak,lit);box(364,76,60,12,wood,lit);disc(394,112,17,ink);disc(394,112,15,'#fff4d2');for(let i=0;i<12;i++)rect(394+Math.sin(i*.5236)*12,112-Math.cos(i*.5236)*12,2,2,ink);rect(393,101,2,12,ink);rect(394,112,8,2,ink);box(380,140,28,80,'#3a1a1c');rect(393,142,2,52,gold);ball(394,200,7,gold)
  frame('house',624,487,33,47,96,-38,1.25);frame('house',665,471,34,42,336,-36,1.3);box(435,200,34,44,oak,lit);crop('net',0,140,130,126,424,146,.42)
  for(const x of [156,324]){crop('net',655,15,60,115,x-12,52,.42);glow(x,78,44,'#ffb64a55')}
  rect(150,-70,180,2,ink);for(let x=154;x<330;x+=16){rect(x,-69,2,14+x%5,ink);ball(x+1,-50+x%5,4,['#e8324a','#ffd24a','#57c8ff'][x%3])}
 },
 k=>{ // Library.
  const {rect,box,glow,shelf,books,crop,ball,pane,candle}=k
  planks(k,'#1d2c47','#101a30','#31456b')
  for(const [x,w] of [[10,128],[342,128]]){box(x,-60,w,304,'#4a2420',lit);for(let y=-28,n=0;y<236;y+=34,n++){rect(x+5,y-28,w-10,28,'#241019');books(x+7,y,w-14,24,n*3+x);box(x+4,y,w-8,4,oak,lit)}box(x-5,-68,w+10,8,wood,lit)}
  pane(190,-40,100,150,true);glow(240,40,110,'#86b4ff33')
  // A rolling ladder and a globe.
  for(const x of [314,332])box(x,-50,4,294,'#c98343',gold);for(let y=-36;y<236;y+=20)box(317,y,16,3,'#c98343',gold)
  box(160,188,36,4,oak,lit);box(176,192,4,48,oak);rect(162,240,32,4,oak);ball(178,166,20,'#2f74b8');for(const [a,b,w,h] of [[-12,-10,13,8],[-6,-2,9,12],[6,-8,9,7],[4,6,10,6]])rect(178+a,166+b,w,h,'#4fa36a')
  // Reading chair with a lamp and a pile of unfinished books.
  box(216,196,66,40,'#8c2234','#d8505f');box(210,164,20,72,'#a8283c','#d8505f');box(274,200,12,36,'#a8283c','#d8505f');for(const x of [216,274])rect(x,237,7,7,ink)
  box(296,150,3,94,gold);k.c.fillStyle='#ffe39a';k.c.beginPath();k.c.moveTo(286,128);k.c.lineTo(308,128);k.c.lineTo(316,152);k.c.lineTo(278,152);k.c.fill();glow(297,145,60,'#ffc85a66');for(let i=0;i<5;i++)box(146-i%2*3,238-i*6,28,5,['#a8283c','#2c5f86','#2f7a4c','#c98a34','#6a3b86'][i])
 },
 k=>{ // The fireside.
  const {rect,box,glow,crop,frame,c,curtain}=k
  planks(k,'#5b2631','#3f1a28','#793635');dado(k,186,'#743a2e','#57281f','#c9743f')
  for(const [x,f] of [[16,false],[330,true]]){rect(x-2,-26,124,100,ink);crop('parlor',422,0,290,234,x,-24,.41,{flip:f});box(x-6,-32,132,6,wood,lit)}
  // The chimney breast goes all the way up.
  box(172,-90,136,252,'#8a4638');for(let y=-88;y<160;y+=10)for(let x=172-(y/10&1)*10;x<308;x+=20){const l=Math.max(172,x),r=Math.min(308,x+19);if(r>l){rect(l,y,r-l,9,(x+y)%3?'#8a4638':'#9c5442');rect(l,y,r-l,1,'#c47a58')}}
  crop('net',735,10,200,178,178,-6,.62,{path:[[0,90],[10,45],[50,5],[100,0],[150,8],[190,50],[200,95],[185,145],[140,175],[95,178],[40,165],[8,130]]})
  crop('net',388,582,818,310,159,149,.198)
  c.save();c.translate(0,147);c.scale(.64,.64);c.beginPath();for(const [x,y] of [[0,20],[16,15],[38,22],[55,4],[80,0],[89,16],[98,27],[126,18],[144,28],[136,45],[117,48],[93,63],[146,62],[154,99],[168,101],[165,133],[108,135],[94,151],[0,151]])c.lineTo(x,y);c.closePath();c.clip();c.drawImage(k.art.net,0,548,377,339,0,0,169,152);c.restore()
  for(const x of [150,330]){crop('net',655,15,60,115,x-12,30,.42);glow(x,54,40,'#ffb64a55')}
 },
 k=>{ // Music room.
  const {rect,box,glow,crop,curtain,ball,disc,frame,candle,pane}=k
  stripes(k,'#43254f','#4c2b5a','#7a4b86');dado(k,192,'#5a2f5e','#3f2046','#b98ad0')
  // A grand piano under a tall window.
  pane(196,-46,96,152);curtain(160,34,-56,236,'#6a2f86','#43195a','#9a5cb8');curtain(294,34,-56,236,'#6a2f86','#43195a','#9a5cb8');box(150,-64,188,8,wood,lit)
  box(172,176,142,18,'#2a1420','#6a3a44');k.c.fillStyle=ink;k.c.beginPath();k.c.moveTo(178,176);k.c.lineTo(212,112);k.c.lineTo(296,104);k.c.lineTo(310,176);k.c.fill();k.c.fillStyle='#4a2430';k.c.beginPath();k.c.moveTo(186,172);k.c.lineTo(215,116);k.c.lineTo(292,109);k.c.lineTo(304,172);k.c.fill()
  box(180,194,126,8,'#fff8ea');for(let x=186;x<304;x+=7)if(x/7%7%3>0.5)rect(x,194,3,5,ink);for(const x of [184,296])box(x,203,7,41,'#2a1420');box(222,146,40,26,'#fff4d2');for(let y=150;y<170;y+=5)rect(226,y,32,1,'#6a3b86');candle(206,176,14);candle(284,176,14);box(218,226,50,8,'#a8203a','#d8505f');for(const x of [222,260])rect(x,235,4,9,ink)
  // A gramophone, a cello and golden records.
  box(40,200,62,44,oak,lit);box(50,184,42,16,'#6a3527',lit);k.c.fillStyle=ink;k.c.beginPath();k.c.moveTo(70,182);k.c.lineTo(58,112);k.c.lineTo(112,126);k.c.fill();k.c.fillStyle='#e0a53e';k.c.beginPath();k.c.moveTo(71,176);k.c.lineTo(62,117);k.c.lineTo(107,128);k.c.fill();disc(84,120,23,ink);disc(84,120,21,'#ffcf5c');disc(84,120,12,'#8a5420')
  disc(404,212,27,ink);disc(404,212,25,'#b5602a');disc(404,176,20,ink);disc(404,176,18,'#b5602a');rect(388,184,33,12,'#b5602a');box(401,88,6,96,'#4a2420');for(const x of [401,404,407])rect(x,96,1,128,'#ffe598');rect(392,190,2,12,ink);rect(415,190,2,12,ink)
  for(const [x,y] of [[40,-20],[96,14],[376,-14],[434,20]]){box(x-21,y-21,42,42,'#2a1420',gold);disc(x,y,17,'#e0a53e');disc(x,y,12,'#b57a24');disc(x,y,5,'#a8203a');disc(x,y,1,ink)}
 },
 k=>{ // Dining room.
  const {rect,box,glow,ball,disc,crop,frame,candle,pane,shelf,curtain}=k
  stripes(k,'#5a3d1e','#674722','#a07636');dado(k,180,'#6a3527','#4d241f',gold)
  for(const x of [30,382]){pane(x,-30,68,130,true);glow(x+34,30,70,'#86b4ff33')}
  // A chandelier over the feast.
  rect(238,-90,4,42,ink);box(188,-46,104,5,gold);for(let x=190;x<292;x+=20){candle(x+2,-47,12);k.ball(x+2,-36,3,'#bfe9ff')}glow(240,-44,110,'#ffca6444')
  box(150,186,180,58,'#a8203a','#e0526a');for(let x=152;x<330;x+=12)rect(x,232,6,12,'#fff4d2');rect(150,186,180,4,'#fff4d2');for(let x=156;x<326;x+=22)for(const [a,b] of [[0,206],[10,218]]){rect(x+a,b,5,1,'#ffd27a');rect(x+a+2,b-2,1,5,'#ffd27a')}
  // Roast, pudding, jelly and candles.
  rect(206,180,68,5,ink);rect(208,179,64,4,'#dfe4f2');disc(240,168,15,ink);disc(240,168,13,'#c9742e');disc(234,163,5,'#e8a052');for(const x of [220,262]){box(x-5,170,9,8,'#c9742e');rect(x-9,171,5,5,'#fff4d2')}
  disc(174,172,12,ink);disc(174,172,10,'#4a2420');rect(165,163,19,5,'#fff4d2');rect(172,157,5,4,'#e8324a');rect(169,158,4,3,'#2f9a4c');box(294,166,24,18,'#2fae6a','#9af0b8');box(298,158,16,8,'#e8324a','#ff9aa8');candle(196,185,20);candle(286,185,20)
  for(const x of [108,342]){box(x,150,32,6,oak,lit);box(x,156,5,88,oak);box(x+27,156,5,88,oak);for(let y=164;y<200;y+=12)rect(x+5,y,22,4,wood);box(x-2,204,36,8,'#a8203a','#e0526a')}
  frame('house',478,294,66,66,204,20,1.1);for(const x of [140,312]){crop('net',655,15,60,115,x,20,.42);glow(x+12,44,44,'#ffb64a55')}
 },
 k=>{ // Winter garden: a glasshouse around a frozen pond.
  const {rect,box,glow,ball,disc,c}=k
  const g=c.createLinearGradient(0,-90,0,200);g.addColorStop(0,'#0c1850');g.addColorStop(1,'#4f7fd0');c.fillStyle=g;c.fillRect(0,-90,480,334)
  for(let i=0;i<90;i++)rect(i*89%480,-88+i*47%240,i%5?1:2,i%5?1:2,'#fff');disc(372,-36,23,'#f6f0d0');disc(364,-41,5,'#ddd4ae');disc(380,-28,4,'#ddd4ae');glow(372,-36,80,'#dfe8ff66')
  for(let i=0;i<14;i++){const x=i*38-10,h=70+i*29%50;for(let j=0;j<5;j++){c.fillStyle=j%2?'#2c5590':'#234576';c.beginPath();c.moveTo(x+16,200-h+j*14);c.lineTo(x-4-j*4,224-h+j*18);c.lineTo(x+36+j*4,224-h+j*18);c.fill();rect(x+6-j*2,220-h+j*17,20+j*4,2,'#dfe8ff')}}
  // Iron ribs and an arched roof.
  for(let x=0;x<=480;x+=60){rect(x-3,-40,7,284,ink);rect(x-2,-40,5,284,'#3f8a70');rect(x-2,-40,1,284,'#8fe0b8')}for(const y of [-42,50,140]){rect(0,y,480,7,ink);rect(0,y+1,480,5,'#3f8a70');rect(0,y+1,480,1,'#8fe0b8')}
  for(let x=0;x<480;x+=120){c.strokeStyle=ink;c.lineWidth=7;c.beginPath();c.arc(x+60,-40,58,Math.PI,0);c.stroke();c.strokeStyle='#3f8a70';c.lineWidth=4;c.stroke()}
  rect(0,206,480,38,ink);for(let x=0;x<480;x+=30){rect(x+1,208,28,35,'#6f7c9c');rect(x+1,208,28,2,'#c4d0ea');rect(x+8,217,14,16,'#5a6584')}
  // Orange trees, hanging baskets and a snow-capped fountain at the back.
  for(const x of [34,446]){box(x-16,214,32,30,'#a8502e','#e89a6a');box(x-3,150,6,64,oak);disc(x,130,31,ink);disc(x,130,29,'#256b45');disc(x-8,121,14,'#3a8a58');for(const [a,b] of [[-16,6],[0,-14],[12,8],[-4,18],[18,-8]])ball(x+a,130+b,4,'#ff9a2e')}
  for(const x of [120,240,360]){rect(x,-36,2,44,ink);disc(x+1,20,15,ink);disc(x+1,20,13,'#2f7a4c');box(x-13,18,28,12,oak,lit);for(let i=0;i<5;i++)disc(x-9+i*5,13-i%2*5,3,i%2?'#ff6f91':'#e8324a');for(const q of [-10,12])for(let j=0;j<3;j++)rect(x+q,31+j*7,3,6,'#3a8a58')}
  box(222,158,36,48,'#c4d0ea','#fff');box(196,150,88,10,'#dfe8ff','#fff');box(232,118,16,32,'#c4d0ea','#fff');box(214,112,52,8,'#dfe8ff','#fff');disc(240,104,9,ink);disc(240,104,8,'#eef6ff');for(const q of [-1,1])for(let i=0;i<6;i++)rect(240+q*(12+i*4),112-18+i*i,3,7,'#bfe9ff')
 },
 k=>{ // Portrait gallery.
  const {rect,box,glow,frame,crop,disc,ball,c}=k
  rect(0,-90,480,334,'#7a6a3a');for(let x=0;x<480;x+=32)for(let y=-90;y<244;y+=32){rect(x,y,32,32,(x+y)/32%2?'#39586a':'#33505f');rect(x+14,y+8,4,16,'#58808f');rect(x+8,y+14,16,4,'#58808f')}dado(k,190,'#59493f','#42352e','#c9b27a')
  rect(0,-56,480,5,ink);rect(0,-55,480,3,gold)
  // Family snapshots while the painted gallery loads.
  const portrait=(x,y,shirt,hair,long)=>{
   for(const q of [x+8,x+50])rect(q,-52,1,y+46,ink)
   box(x-7,y-7,72,92,'#a8642f',gold);box(x-2,y-2,62,82,'#7a4427')
   rect(x,y,58,78,'#24485a')
   if(long)rect(x+10,y+29,39,36,hair)
   disc(x+29,y+29,19,hair);disc(x+29,y+34,15,'#f0b890')
   for(const dx of [17,24,31,38])disc(x+dx,y+19,6,hair)
   for(const dx of [22,34])rect(x+dx,y+32,3,4,ink)
   rect(x+25,y+41,9,2,'#9f3747')
   c.fillStyle=shirt;c.beginPath();c.ellipse(x+29,y+78,26,27,0,Math.PI,0);c.fill()
   box(x+14,y+82,30,7,gold)
  }
  portrait(24,-22,'#127c89','#392032',false);portrait(122,2,'#367054','#372135',false)
  portrait(298,2,'#a02a46','#753d32',true);portrait(396,-22,'#842862','#683032',true)
  frame('house',478,294,66,66,209,-30,.94);for(const x of [108,372]){crop('net',655,15,60,115,x-12,34,.42);glow(x,60,54,'#ffb64a66')}for(const x of [240])glow(x,0,90,'#ffd98a44')
  // Velvet ropes, a bust and a suit of armour.
  for(const x of [150,200,280,330]){box(x-2,204,5,38,gold);ball(x,201,4,gold)}for(const x of [150,280]){c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.arc(x+25,196,27,.35,Math.PI-.35);c.stroke();c.strokeStyle='#b5273c';c.lineWidth=4;c.stroke()}
  box(222,196,36,48,'#cfc6dc','#fff');disc(240,180,13,ink);disc(240,180,11,'#eee8f6');rect(231,184,18,12,'#eee8f6');rect(234,177,3,3,'#8f86a4');rect(243,177,3,3,'#8f86a4')
  for(const x of [66,420]){box(x-12,238,24,6,'#59493f');for(const q of [-8,2])box(x+q,208,7,30,'#8fa2c0','#e6eef8');box(x-12,172,24,36,'#a8b6d0','#e6eef8');rect(x-1,174,2,32,'#6f7c9c');disc(x,160,11,ink);disc(x,160,9,'#a8b6d0');rect(x-7,158,14,3,ink);rect(x-1,143,3,9,'#e8324a');box(x+14,140,3,104,oak);rect(x+12,128,7,13,'#dfe8ff')}
 },
 k=>{ // Games room.
  const {rect,box,glow,ball,disc,crop,c,shelf}=k
  planks(k,'#1f4a3c','#16352c','#2f6a54',20);dado(k,184,'#5a2f22','#42211a',lit)
  // Dartboard, a scoreboard and pennants.
  disc(84,10,37,ink);disc(84,10,35,'#4a2420');for(const [r,q] of [[29,'#f7ebc8'],[22,'#b5273c'],[15,'#f7ebc8'],[8,'#2f7a4c'],[3,'#e8324a']])disc(84,10,r,q);for(let i=0;i<10;i++){const a=i*Math.PI/5;c.strokeStyle='#1d102266';c.lineWidth=1;c.beginPath();c.moveTo(84,10);c.lineTo(84+Math.cos(a)*29,10+Math.sin(a)*29);c.stroke()}for(const [a,b] of [[92,4],[70,20]]){rect(a,b,12,2,ink);rect(a+10,b-3,6,7,'#ffd24a')}
  box(176,-40,128,74,'#16201a');box(172,-44,136,6,oak,lit);c.font='bold 11px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#f7ebc8';c.fillText('ELVES   364',240,-18);c.fillText('SANTA     1',240,-2);c.fillStyle='#ffd24a';c.fillText('DAYS WORKED',240,20)
  for(let i=0;i<16;i++){const x=i*30+4,y=-66+Math.round(6*Math.sin(i));c.fillStyle=ink;c.beginPath();c.moveTo(x-1,y-1);c.lineTo(x+25,y-1);c.lineTo(x+12,y+25);c.fill();c.fillStyle=['#e8324a','#ffd24a','#57a0c8'][i%3];c.beginPath();c.moveTo(x+1,y);c.lineTo(x+23,y);c.lineTo(x+12,y+22);c.fill()}
  // A bagatelle machine, chess and a cue rack.
  box(340,-28,112,90,'#4a2420',lit);for(let i=0;i<5;i++){const x=354+i*20;box(x,-20,4,74,['#dca063','#c98343'][i%2]);rect(x,-20,4,14,'#fff4d2')}ball(444,48,6,'#e8324a')
  box(146,170,186,14,'#6a3527',lit);box(152,160,174,12,'#2f9a5c','#7ae0a0');for(const x of [160,306])box(x,184,14,60,'#6a3527',lit);for(const [x,q] of [[190,'#e8324a'],[208,'#ffd24a'],[262,'#57a0c8'],[280,'#fff']])ball(x,155,5,q);glow(238,120,120,'#ffe08a44')
  rect(239,34,3,36,ink);c.fillStyle='#2f7a4c';c.beginPath();c.moveTo(214,70);c.lineTo(266,70);c.lineTo(284,92);c.lineTo(196,92);c.fill();rect(196,90,88,4,'#ffe08a')
  box(30,200,70,8,oak,lit);box(60,208,10,36,oak);for(let x=34;x<98;x+=8)rect(x,200,4,3,(x/8|0)%2?'#fff4d2':ink);for(const [x,q] of [[40,'#fff4d2'],[54,'#fff4d2'],[76,'#3a1a1c'],[90,'#3a1a1c']]){disc(x,190,4,q);rect(x-3,190,7,9,q)}
  box(380,186,74,58,'#b5273c','#ff8a8a');rect(388,194,58,26,ink);for(let i=0;i<3;i++){rect(392+i*18,197,15,20,'#fff4d2');disc(399+i*18,207,4,['#e8324a','#ffd24a','#2f9a6a'][i])}box(456,190,5,24,gold);ball(458,186,5,'#e8324a')
 },
 k=>{ // Gift-wrapping room.
  const {rect,box,glow,ball,disc,shelf,c}=k
  stripes(k,'#7a2f52','#8a3a60','#c9729a');dado(k,194,'#4d2a52','#38203e','#e8a0c8')
  // Rolls of paper on pegs, and ribbon spools.
  const paper=['#e8324a','#2f9a6a','#ffd24a','#57a0c8','#fff4e6','#8a5fb0']
  for(let r=0;r<3;r++)for(const left of [18,338]){const y=-52+r*34;box(left-4,y+22,132,5,oak,lit);for(let i=0;i<4;i++){const x=left+i*32,q=paper[(i+r*2+left)%6];box(x,y,28,20,q,'#ffffff99');for(let j=3;j<26;j+=7)rect(x+j,y+5+j%3*4,3,3,q==='#fff4e6'?'#e8324a':'#ffffffbb');disc(x+26,y+10,9,ink);disc(x+26,y+10,7,'#f7ebc8');disc(x+26,y+10,3,'#a8642f')}}
  box(176,-52,128,96,'#4a2420',lit);for(let i=0;i<6;i++){const x=198+i%3*42,y=-28+(i/3|0)*46;disc(x,y,18,ink);disc(x,y,16,paper[i]);disc(x,y,11,'#00000033');disc(x,y,6,'#f7ebc8');disc(x,y,2,ink);rect(x+12,y,4,20,paper[i])}
  // The wrapping bench, scissors and a mountain of parcels.
  box(140,176,200,12,'#c98343',gold);for(const x of [150,318])box(x,188,12,56,oak,lit);box(176,170,112,6,'#e8324a','#ff9aa8');for(let x=180;x<284;x+=12)rect(x,172,4,3,'#fff');c.strokeStyle='#dfe4f2';c.lineWidth=3;c.beginPath();c.moveTo(296,172);c.lineTo(318,158);c.moveTo(296,160);c.lineTo(318,172);c.stroke();for(const y of [158,174])disc(292,y,4,'#e8324a')
  const parcel=(x,y,w,h,a,b)=>{box(x,y-h,w,h,a,'#ffffff88');rect(x+w/2-3,y-h,6,h,b);rect(x,y-h*.6,w,5,b);disc(x+w/2-6,y-h-4,5,ink);disc(x+w/2+6,y-h-4,5,ink);disc(x+w/2-6,y-h-4,4,b);disc(x+w/2+6,y-h-4,4,b)}
  for(const a of [[12,244,46,38,'#2f9a6a','#ffd24a'],[62,244,38,30,'#e8324a','#fff4e6'],[26,206,38,28,'#57a0c8','#e8324a'],[68,214,30,24,'#ffd24a','#8a5fb0'],[372,244,40,32,'#8a5fb0','#ffd24a'],[416,244,48,42,'#e8324a','#2f9a6a'],[392,212,34,26,'#fff4e6','#e8324a'],[430,202,32,26,'#2f9a6a','#fff4e6']])parcel(...a)
  for(const x of [160,320]){rect(x,-90,2,60,ink);c.fillStyle='#ffce66';c.beginPath();c.moveTo(x-5,-32);c.lineTo(x+7,-32);c.lineTo(x+20,-14);c.lineTo(x-18,-14);c.fill();glow(x,-8,70,'#ffd98a66')}
 },
 k=>{ // Toy soldiers' barracks.
  const {rect,box,glow,ball,disc,crop,c}=k
  brick(k,['#3a4668','#424f74','#34405f','#3d4a6e'],-90,244,36,14);dado(k,200,'#28314e','#1d2540','#8fa2d8')
  // Flags, then bunks with tucked-in blankets.
  for(const [x,q] of [[22,'#b5273c'],[206,'#2f7a4c'],[390,'#b5273c']]){box(x-6,-60,80,5,gold,'#fff3c0');box(x,-54,68,86,q,'#ffffff66');c.fillStyle=ink;for(let i=0;i<4;i++){c.beginPath();c.moveTo(x+i*17,33);c.lineTo(x+i*17+17,33);c.lineTo(x+i*17+8.5,22);c.fill()}disc(x+34,-14,21,gold);disc(x+34,-14,18,q);rect(x+30,-28,8,28,'#fff4e6');rect(x+22,-18,24,7,'#fff4e6')}
  for(const x of [100,284])for(const y of [60,132]){box(x,y+24,96,10,oak,lit);box(x+4,y+10,88,14,'#b5273c','#ff8a8a');rect(x+4,y+15,88,3,gold);box(x+6,y+4,22,9,'#fff4e6');if(y<100)for(const q of [x-5,x+95])box(q,44,7,200,oak,lit)}
  for(const x of [118,302]){disc(x+20,58,8,ink);disc(x+20,58,7,'#f0b890');box(x+10,42,20,12,'#2a2035','#5a5470');rect(x+16,59,2,2,ink);rect(x+23,59,2,2,ink);rect(x+17,63,8,2,'#fff')}
  // Drums, a rack of popguns and polished boots.
  for(const x of [34,446]){box(x-22,206,44,36,'#b5273c','#ff8a8a');rect(x-22,204,44,5,'#fff4e6');rect(x-22,238,44,5,gold);c.strokeStyle='#fff4e6';c.lineWidth=2;c.beginPath();for(let i=0;i<=4;i++)c.lineTo(x-20+i*10,i%2?212:236);c.stroke();disc(x,176,19,ink);disc(x,176,17,gold);disc(x,176,13,'#fff4e6');c.font='bold 13px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#b5273c';c.fillText('N',x,181)}
  box(202,120,76,8,oak,lit);for(let i=0;i<4;i++){const x=210+i*18;box(x,66,5,54,'#8d5130',lit);rect(x,60,5,7,'#dfe4f2');box(x-2,102,9,14,'#6a3527')}for(let i=0;i<4;i++){const x=206+i*19;box(x,214,9,24,'#2a2035','#7a86a8');box(x,232,14,9,'#2a2035')}
  for(const x of [92,388]){crop('net',655,15,60,115,x-12,-4,.36);glow(x,18,46,'#ffb64a55')}
 },
 k=>{hall(k,0)},k=>{hall(k,480)}
]
// Ned's parade hall spans the whole boss room.
function hall(k,left){
 const {rect,box,glow,curtain,crop,ball,c}=k
 rect(0,CEILING,480,F-CEILING,'#3d1422');for(let x=0;x<480;x+=24)for(let y=CEILING;y<F;y+=24){const q=(x+y)/24%2;rect(x,y,24,24,q?'#4a1828':'#431524');rect(x+11,y+9,2,6,'#8a5a2c');rect(x+9,y+11,6,2,'#8a5a2c')}
 c.save();c.translate(-left,0)
 for(const x of [60,250,440]){k.pane(x+20,-34,110,170,true);glow(x+75,50,120,'#86b4ff2e')}
 for(const x of [0,194,384,574]){curtain(x+2,62,-90,252,'#b02038','#6d1026','#e0485e');box(x,96,66,7,gold);ball(x+33,108,5,gold)}
 for(let x=0;x<700;x+=64){c.fillStyle=ink;c.beginPath();c.arc(x+32,-82,33,0,Math.PI);c.fill();c.fillStyle='#b02038';c.beginPath();c.arc(x+32,-84,31,0,Math.PI);c.fill();c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.arc(x+32,-86,30,.1,Math.PI-.1);c.stroke()}
 rect(0,196,700,48,ink);for(let x=0;x<700;x+=35){rect(x+1,198,33,46,'#6a2430');rect(x+6,204,23,34,'#54192a');rect(x+1,198,33,2,gold)}
 // His brothers stand guard on marble blocks.
 for(const x of [92,282,472]){box(x-6,222,62,22,'#cfc6dc','#fff');crop('house',328,736,44,134,x,90,1,{path:[[4,0],[32,0],[38,26],[44,60],[42,104],[40,134],[2,134],[2,100],[0,60],[6,26]]})}
 c.restore()
}

const jars=({box,rect},x,y,w,seed)=>{for(let u=0,n=seed;u<w-10;u+=15,n++){const h=12+n*5%7;box(x+u,y-h,11,h,['#e8a052','#c1404e','#6aa84f','#d9c08d','#8a5fb0'][n*3%5]);rect(x+u,y-h,11,3,'#dfe4f2');rect(x+u+2,y-h+5,2,h-7,'#ffffff77')}}
export const kitchenRooms=[
 k=>{ // Pantry.
  const {rect,box,glow,shelf,crop,ball,disc}=k
  brick(k,['#4e4354','#5a4c5e','#463c4c','#544658'],CEILING,F,32,16)
  for(const x of [20,180,340])for(let y=-30,n=0;y<130;y+=46,n++){shelf(x,y,124);if((n+x/20)%3===2){for(let i=0;i<4;i++)ball(x+16+i*28,y-9,8,['#d8872f','#c1404e','#6aa84f','#d9a441'][i])}else jars(k,x+6,y,118,n+x/20)}
  // Sausages, garlic and barrels.
  for(const [x,n] of [[160,7],[322,5]]){rect(x,-84,2,16,ink);for(let i=0;i<n;i++)box(x-4+Math.round(Math.sin(i*1.4)*3),-68+i*16,9,13,'#a8483a','#e08a6a')}
  crop('house',1378,785,125,88,30,174,.8);crop('house',1378,785,125,88,352,174,.8,{flip:true});for(const x of [160,200,240]){box(x,202,34,42,'#cdb083','#efdcae');rect(x+8,194,18,9,ink);rect(x+9,195,16,8,'#cdb083');rect(x+9,216,16,11,'#a8203a')}
  box(292,196,44,48,oak,lit);for(let i=0;i<9;i++)ball(299+i%5*8,192-(i/5|0)*8,5,i%3?'#d63a44':'#e0a53e')
  rect(239,CEILING,2,40,ink);box(230,-50,20,20,'#ffd978',gold);glow(240,-38,90,'#ffbf5a55')
 },
 k=>{ // The great range.
  const {rect,box,glow,crop,ball,c}=k
  planks(k,'#26352c','#14201d','#3a4d38',16);brick({...k,rect:(x,y,w,h,q)=>rect(x,Math.max(120,y),w,h-Math.max(0,120-y),q)},['#94542f','#a8653b','#8a4a2a'],120,186,18,9)
  box(150,-90,66,106,'#50455e');rect(156,-88,4,102,'#7c6d89');for(const y of [-50,0])box(146,y,74,5,'#7c6d89')
  c.fillStyle=ink;c.beginPath();c.moveTo(148,16);c.lineTo(218,16);c.lineTo(252,66);c.lineTo(252,80);c.lineTo(114,80);c.lineTo(114,66);c.fill();c.fillStyle='#6b5f7c';c.beginPath();c.moveTo(150,18);c.lineTo(216,18);c.lineTo(248,66);c.lineTo(118,66);c.fill();rect(117,68,133,9,'#8d7f9c');rect(117,68,133,2,'#c8bcd8')
  for(const x of [20,286]){
   box(x,19,105,94,'#341c26',oak)
   for(let j=0;j<3;j++){
    jars(k,x+4,45+j*30,96,j+x)
    k.shelf(x-2,45+j*30,109)
   }
  }
  box(400,-40,66,150,'#3a5236','#8fb06a');for(let y=-32,n=0;y<104;y+=45,n++){rect(406,y,54,38,'#16201a');jars(k,410,y+37,50,n)}
  rect(14,-28,366,3,ink);for(let x=24;x<376;x+=26){if(x>130&&x<236)continue;rect(x,-26,2,10+x%7,ink);k.disc(x+1,-6+x%7,9,ink);k.disc(x+1,-6+x%7,7,'#c9742e');k.disc(x-1,-9+x%7,2,'#ffc48a')}
 },
 k=>{ // Breakfast corner with a wide view of the snow.
  const {rect,box,glow,crop,pane,curtain,ball,candle}=k
  rect(0,CEILING,480,F-CEILING,'#d9b878');for(let y=CEILING;y<190;y+=22)for(let x=(y/22&1)*11;x<480;x+=22){rect(x+8,y+6,5,5,'#c1574a');rect(x+9,y+12,2,6,'#6f8f4a');rect(x+6,y+14,3,2,'#6f8f4a')}rect(0,CEILING,480,F-CEILING,'#3a1a2a55')
  dado(k,186,'#3f6a4e','#2d4f3b','#9ec47c')
  pane(96,-30,288,142);for(const x of [192,288]){rect(x-6,-34,12,150,ink);rect(x-4,-34,8,150,oak)}
  for(const x of [78,364]){curtain(x,40,-44,104,'#c1404e','#8c2234','#f0838c')}for(let x=70;x<412;x+=14){rect(x,-50,14,20,x/14%2<1?'#fff4d2':'#c1404e');rect(x,-30,14,3,ink)}
  box(88,116,304,8,oak,lit);for(const x of [120,170,330]){box(x-9,102,18,13,'#b5602a','#e08a5a');for(let i=-2;i<3;i++)rect(x+i*4,90-Math.abs(i)*-3,3,12,'#4f9a52')}box(226,98,28,17,'#e6dff0');rect(232,90,16,9,'#e6dff0');rect(253,102,7,3,'#e6dff0')
  crop('house',366,582,120,96,184,160,.9,{path:[[0,32],[18,32],[18,16],[60,16],[66,0],[100,0],[104,32],[120,32],[120,96],[0,96]]})
  for(const x of [44,436]){rect(x-1,-90,3,50,ink);k.c.fillStyle='#e0a53e';k.c.beginPath();k.c.moveTo(x-6,-42);k.c.lineTo(x+7,-42);k.c.lineTo(x+26,-18);k.c.lineTo(x-25,-18);k.c.fill();glow(x,-14,54,'#ffd06a66')}
  k.frame('house',478,294,66,66,14,40,.7);k.frame('house',665,471,34,42,424,40,1.1)
 },
 k=>{ // Scullery.
  const {rect,box,glow,pane,ball,disc,shelf,c}=k
  rect(0,CEILING,480,F-CEILING,'#2b4a5c');tiles(k,'#3f7086','#5a93a8',20,F,16);rect(0,16,480,6,ink);rect(0,17,480,3,'#bfe9ff')
  pane(206,-60,68,66,true)
  // Pipes, a deep sink full of suds, and washing on the line.
  for(const y of [34,44]){rect(0,y,480,5,ink);rect(0,y+1,480,3,'#c9742e');rect(0,y+1,480,1,'#ffc48a')}for(const x of [140,330]){rect(x,44,7,130,ink);rect(x+1,44,5,130,'#c9742e');rect(x+1,44,1,130,'#ffc48a')}
  box(168,178,144,66,'#dfe4f2','#fff');for(let x=176;x<312;x+=34)rect(x,186,2,56,'#a8b2cc');box(160,168,160,12,'#f4f7ff','#fff');for(let i=0;i<24;i++){const x=170+i*6,r=5+i*7%5;disc(x,166-i*5%7,r+1,'#8fb4d8');disc(x,166-i*5%7,r,'#f4fbff')}
  box(236,118,7,36,'#e0a53e');rect(220,118,40,5,ink);rect(221,119,38,3,'#ffd27a')
  rect(10,-34,180,2,'#fff4d2');rect(290,-34,180,2,'#fff4d2');for(const [x,w,h,q] of [[24,26,38,'#e8324a'],[62,32,30,'#fff4d2'],[106,24,44,'#2f9a6a'],[146,30,32,'#ffd24a'],[304,30,34,'#57a0c8'],[346,24,44,'#fff4d2'],[384,34,30,'#e8324a'],[430,24,40,'#8a5fb0']]){box(x,-32,w,h,q);rect(x+3,-28,2,h-8,'#ffffff55');rect(x+w/2-1,-36,3,7,'#8d5130')}
  shelf(20,96,104);for(let i=0;i<5;i++){disc(34+i*19,82,10,ink);disc(34+i*19,82,9,'#eef3ff');disc(34+i*19,82,5,'#8fb4d8')}shelf(356,96,104);for(let i=0;i<4;i++)box(364+i*24,78,16,17,['#e8324a','#ffd24a','#2f9a6a','#57a0c8'][i],'#fff')
  box(30,150,80,94,'#e6eef8','#fff');rect(30,186,80,3,'#8fa2c0');rect(100,160,4,18,'#8fa2c0');rect(100,196,4,26,'#8fa2c0');rect(42,158,24,5,'#e8324a');for(let x=34;x<108;x+=9)rect(x,240,4,3+x%4,'#bfe9ff')
  box(370,196,76,48,'#c98343',gold);for(let x=376;x<446;x+=12)rect(x,200,3,42,'#8d5130');for(let i=0;i<6;i++)disc(382+i*11,192,8,i%2?'#fff4d2':'#e8a0b4')
 },
 k=>{ // Cold store.
  const {rect,box,glow,disc,ball,c}=k
  rect(0,-90,480,334,'#2a4f78');for(let y=-90,r=0;y<244;y+=24,r++)for(let x=-(r%2)*24;x<480;x+=48){rect(x+1,y+1,46,22,['#3a6a98','#4478a8','#376592'][(x/24+r*3)%3|0]||'#3a6a98');rect(x+1,y+1,46,2,'#8fc8f0');rect(x+6,y+7,12,1,'#bfe9ff66')}
  // Ice swans, frozen fish and stacked milk churns.
  const ice=c.createLinearGradient(0,20,0,180);ice.addColorStop(0,'#f4fbff');ice.addColorStop(1,'#7fc0ec')
  box(186,170,108,20,'#bfe9ff','#fff');box(206,190,68,54,'#5a93c0','#bfe9ff');c.fillStyle=ink;c.beginPath();c.ellipse(240,146,47,26,0,0,7);c.fill();c.fillStyle=ice;c.beginPath();c.ellipse(240,146,44,23,0,0,7);c.fill();c.lineWidth=15;c.strokeStyle=ink;c.beginPath();c.moveTo(274,142);c.bezierCurveTo(306,112,264,96,284,68);c.stroke();c.lineWidth=10;c.strokeStyle='#dff4ff';c.stroke();disc(287,66,10,ink);disc(287,66,8,'#f4fbff');rect(294,64,11,5,'#ffb31a');rect(288,62,3,3,ink);for(let i=0;i<5;i++){c.strokeStyle='#8fc8f0';c.lineWidth=2;c.beginPath();c.arc(226-i*5,146,26-i*4,-2.4,-.5);c.stroke()}
  rect(14,-46,452,5,ink);rect(14,-45,452,3,'#c9ccdd');for(let i=0;i<9;i++){const x=34+i*50;if(x>190&&x<290)continue;rect(x,-41,2,16,ink);c.fillStyle=ink;c.beginPath();c.ellipse(x+1,-4,12,24,0,0,7);c.fill();c.fillStyle=i%2?'#8fb4d8':'#e8a0a0';c.beginPath();c.ellipse(x+1,-4,10,22,0,0,7);c.fill();c.beginPath();c.moveTo(x+1,14);c.lineTo(x-9,30);c.lineTo(x+11,30);c.fill();rect(x-3,-18,4,4,'#fff');rect(x-2,-17,2,2,ink);for(let j=0;j<3;j++)rect(x-5,-8+j*7,12,1,'#ffffff88')}
  for(const [x,y] of [[30,244],[72,244],[51,196],[392,244],[434,244],[413,196]]){box(x-17,y-34,36,34,'#a8b6d0','#fff');box(x-11,y-44,24,10,'#8fa2c0','#fff');rect(x-12,y-30,3,26,'#e6eef8');rect(x-17,y-12,36,3,'#6f7c9c');rect(x-11,y-47,24,4,'#fff')}
  box(110,100,60,144,'#3a5f86','#bfe9ff');rect(116,108,48,60,'#1c3a5c');rect(116,174,48,64,'#1c3a5c');for(const y of [148,218])for(let i=0;i<3;i++){const q=['#ff9ad0','#fff4d2','#9be8a8'][i];disc(125+i*15,y,8,ink);disc(125+i*15,y,6,q);box(119+i*15,y+4,12,15,'#c98343','#ffd27a')}
  box(314,104,52,140,'#dfe8ff','#fff');for(let y=116;y<240;y+=30)rect(314,y,52,2,'#8fb4d8');box(356,164,5,24,'#8fa2c0');c.font='bold 9px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#b5273c';c.fillText('SNOW',338,140);c.fillText('SPARES',338,154)
  for(let x=2;x<478;x+=8){const h=10+x*11%26;rect(x,-82,7,h*.5,'#dff0ff');rect(x+1,-82,5,h*.8,'#bfe9ff');rect(x+2,-82,2,h,'#fff')}glow(240,120,180,'#bfe9ff33')
 },
 k=>{ // Chocolate works.
  const {rect,box,glow,disc,ball,c}=k
  planks(k,'#4a2a3a','#351c2a','#6a4052',24)
  // Copper vats joined by pipes.
  const pipe=(x,y,w,h)=>{rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,'#c9742e');w>h?rect(x,y+1,w,2,'#ffc48a'):rect(x+1,y,2,h,'#ffc48a')}
  pipe(0,-58,480,10);for(const x of [70,236,402]){pipe(x,-48,10,60);box(x-5,-34,20,7,'#8a4a2a','#ffc48a')}pipe(0,96,480,8)
  for(const [x,q] of [[74,0],[240,1],[406,2]]){c.fillStyle=ink;c.beginPath();c.ellipse(x,64,66,62,0,0,7);c.fill();c.fillStyle='#b5642e';c.beginPath();c.ellipse(x,64,63,59,0,0,7);c.fill();c.fillStyle='#d8884a';c.beginPath();c.ellipse(x-10,56,46,46,0,0,7);c.fill();c.fillStyle='#f0b070';c.beginPath();c.ellipse(x-26,36,12,18,.5,0,7);c.fill();rect(x-64,60,128,8,ink);rect(x-63,61,126,6,'#8a4a2a');for(let i=-56;i<60;i+=14)rect(x+i,62,4,4,'#ffd27a');disc(x+16,88,15,ink);disc(x+16,88,13,'#fff4d2');c.strokeStyle='#b5273c';c.lineWidth=3;c.beginPath();c.moveTo(x+16,88);c.lineTo(x+16+Math.cos(q*1.3-2.4)*10,88+Math.sin(q*1.3-2.4)*10);c.stroke();box(x-44,8,88,9,'#8a4a2a','#ffc48a');box(x-7,122,14,16,'#8a4a2a','#ffc48a')}
  // Chocolate pours from the taps into the river below.
  for(const x of [74,240,406]){rect(x-6,138,12,106,ink);rect(x-5,138,10,106,'#6a3320');rect(x-3,138,3,106,'#a5603a')}
  rect(0,204,480,40,ink);for(let x=0;x<480;x+=24){rect(x+1,206,22,37,'#7a4a5c');rect(x+1,206,22,2,'#c98aa4')}
  for(const [x,y] of [[128,150],[156,150],[142,132],[296,150],[324,150],[310,132]]){box(x-12,y,26,17,'#5a2c1c','#a5603a');rect(x,y,2,17,'#3a1a14');rect(x-12,y+8,26,2,'#3a1a14')}for(const x of [112,280]){box(x,168,62,7,oak,lit)}
  for(const x of [157,323])glow(x,30,64,'#ffb84844')
 },
 k=>{ // Cookie factory.
  const {rect,box,glow,disc,ball,c}=k
  tiles(k,'#e0c8a0','#d8a878',-90,244,24);rect(0,-90,480,334,'#3a1a2a66')
  // Two conveyor belts run in front of big cogs.
  const cog=(x,y,r,q)=>{c.fillStyle=ink;for(let i=0;i<10;i++){c.save();c.translate(x,y);c.rotate(i*Math.PI/5);c.fillRect(-7,-r-9,14,14);c.fillStyle=q;c.fillRect(-5,-r-7,10,12);c.fillStyle=ink;c.restore()}disc(x,y,r+2,ink);disc(x,y,r,q);disc(x,y,r*.6|0,ink);disc(x,y,(r*.6|0)-2,'#6a5470');disc(x,y,5,gold)}
  cog(68,10,34,'#c98343');cog(130,-28,22,'#a8b6d0');cog(398,4,38,'#a8b6d0');cog(332,-34,20,'#c98343')
  for(const [y,n] of [[80,0],[160,1]]){rect(0,y,480,18,ink);rect(0,y+2,480,5,'#5a5470');rect(0,y+2,480,1,'#a8a0c0');for(let x=8;x<480;x+=24){disc(x,y+12,5,'#8f94b4');disc(x,y+12,2,ink)}
   for(let x=14+n*18;x<470;x+=38){const man=(x/38|0)%3;if(man){disc(x+6,y-7,9,ink);disc(x+6,y-7,8,'#c9742e');for(const [a,b] of [[2,-10],[8,-11],[5,-5],[10,-5]])rect(x+a,y+b,2,2,'#4a2420')}else{disc(x+6,y-21,7,ink);disc(x+6,y-21,6,'#c9742e');box(x+1,y-15,10,14,'#c9742e');rect(x-5,y-13,22,5,'#c9742e');rect(x+3,y-23,2,2,'#fff');rect(x+7,y-23,2,2,'#fff');rect(x+5,y-11,2,2,'#e8324a');rect(x+5,y-7,2,2,'#2f9a6a')}}}
  // The icing machine.
  box(200,-64,84,64,'#b5273c','#ff8a8a');rect(208,-56,68,24,'#16201a');for(let i=0;i<7;i++)rect(212+i*9,-36-i*5%16,6,i*5%16+2,['#4ee06f','#ffd24a','#ff4a56'][i%3]);for(const [x,q] of [[216,'#ffd24a'],[234,'#4ee06f'],[252,'#57c8ff'],[268,'#ff4a56']])ball(x,-16,5,q);for(const x of [214,240,264]){box(x-6,0,14,16,'#dfe4f2','#fff');c.fillStyle='#ffc4e0';c.beginPath();c.moveTo(x-4,17);c.lineTo(x+6,17);c.lineTo(x+1,44);c.fill()}
  c.font='bold 10px Fredoka,sans-serif';c.textAlign='center';box(128,24,66,16,'#fff4d2');c.fillStyle='#b5273c';c.fillText('NO NAPS',161,36);box(294,24,74,16,'#fff4d2');c.fillStyle='#b5273c';c.fillText('BAKE FAST',331,36)
  rect(0,196,480,48,ink);for(let x=0;x<480;x+=40){rect(x+1,198,38,45,'#6f5a78');rect(x+1,198,38,2,'#c4b0cc');rect(x+8,208,24,24,'#594864')}for(const x of [40,240,440]){box(x-18,206,36,38,'#cdb083','#efdcae');c.fillStyle='#7a4427';c.font='bold 8px Fredoka,sans-serif';c.fillText('FLOUR',x,228)}
 },
 k=>{ // Tea room.
  const {rect,box,glow,disc,ball,frame,candle,pane,curtain,shelf,c}=k
  stripes(k,'#5f8a7c','#6c9889','#a8d0b8');dado(k,188,'#e6dcc8','#cfc0a6','#fff');rect(0,-90,480,334,'#2a1a3a44')
  pane(196,-44,88,142,true);curtain(166,32,-58,178,'#e8a0b4','#b5627c','#ffd0dc');curtain(282,32,-58,178,'#e8a0b4','#b5627c','#ffd0dc');box(156,-66,168,8,'#fff4e6','#fff')
  // Teapots of every size on the dressers.
  const pot=(x,y,r,q)=>{c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.arc(x+r+2,y-r,r*.6,-1.4,1.6);c.stroke();c.strokeStyle=q;c.lineWidth=2;c.stroke();c.fillStyle=ink;c.beginPath();c.moveTo(x-r+2,y-r*.5);c.lineTo(x-r*1.8,y-r*1.7);c.lineTo(x-r*1.4,y-r*1.8);c.lineTo(x-r*.4,y-r*1.2);c.fill();disc(x,y-r,r+1,ink);disc(x,y-r,r,q);rect(x-r*.5,y-r*1.4,r*.4,2,'#ffffffcc');rect(x-r*.7,y-r*2-1,r*1.4,3,ink);ball(x,y-r*2-3,2,'#ffd24a');for(const a of [-.5,0,.5])rect(x+a*r-1,y-r*.8,3,3,'#fff4e6')}
  for(const left of [18,340]){box(left,-40,122,130,'#8d5130',lit);rect(left+5,-34,112,118,'#4a2420');for(let r=0;r<3;r++){const y=2+r*38;box(left+3,y,116,4,oak,lit);const q=['#e8324a','#57a0c8','#ffd24a','#2f9a6a','#8a5fb0'];for(let i=0;i<3;i++)(i+r)%3===1?[0,1].forEach(j=>{disc(left+24+i*36+j*11-5,y-7,6,'#fff4e6');disc(left+24+i*36+j*11-5,y-7,3,q[(i+r)%5])}):pot(left+24+i*36,y-1,8+(i+r)%2*2,q[(i*2+r+left)%5])}}
  // Set tables with cake stands.
  for(const x of [96,384]){c.fillStyle=ink;c.beginPath();c.ellipse(x,190,56,9,0,0,7);c.fill();c.fillStyle='#fff4e6';c.beginPath();c.ellipse(x,189,54,7,0,0,7);c.fill();for(let u=-54;u<54;u+=12){c.beginPath();c.moveTo(x+u,190);c.lineTo(x+u+12,190);c.lineTo(x+u+6,212);c.fill()}box(x-4,204,8,40,oak);box(x-18,238,36,6,oak,lit);pot(x-28,184,9,'#8a5fb0');for(const [w,y] of [[24,174],[17,160],[10,147]]){rect(x-w+12,y,w*2,3,ink);rect(x-w+13,y,w*2-2,2,'#dfe4f2');for(let i=0;i<w/5;i++)ball(x-w+18+i*10,y-4,3,['#ff6f91','#ffd24a','#8ae0b0'][i%3])}rect(x+11,147,2,36,'#8f94b4')}
  for(const x of [196,268]){box(x,160,24,7,'#8c2234','#d8505f');box(x,167,4,77,oak);box(x+20,167,4,77,oak);box(x-2,204,28,8,'#8c2234','#d8505f')}
  rect(239,-90,2,34,ink);for(const x of [150,330]){rect(x,-90,2,40,ink);disc(x+1,-40,11,ink);disc(x+1,-40,10,'#ffe9b0');glow(x,-40,60,'#ffd98a66')}glow(240,30,90,'#86b4ff33')
 },
 k=>{bakery(k,0)},k=>{bakery(k,480)}
]
// Chef Crumble's bakery: brick ovens and a gingerbread house.
function bakery(k,left){
 const {rect,box,glow,ball,disc,c}=k
 brick(k,['#7a3f38','#8a4a3e','#6d3834','#80443a'],CEILING,F,28,12)
 c.save();c.translate(-left,0)
 for(const x of [36,440]){
  c.fillStyle=ink;c.beginPath();c.arc(x+80,150,78,Math.PI,0);c.lineTo(x+158,244);c.lineTo(x+2,244);c.fill();for(let i=0;i<13;i++){const a=Math.PI+i*Math.PI/12;c.save();c.translate(x+80+Math.cos(a)*68,150+Math.sin(a)*68);c.rotate(a);c.fillStyle=i%2?'#c9805a':'#b56a48';c.fillRect(-9,-8,18,15);c.restore()}
  c.fillStyle='#2a0d12';c.beginPath();c.arc(x+80,152,56,Math.PI,0);c.lineTo(x+136,214);c.lineTo(x+24,214);c.fill();glow(x+80,200,70,'#ff8a2acc');for(let i=0;i<14;i++){const h=12+i*7%20;rect(x+32+i*7,212-h,6,h,'#ff7a24');rect(x+33+i*7,212-h*.6,4,h*.6,'#ffd25a')}
  box(x+14,214,132,30,'#9c5442','#e0a07a')
  for(let i=0;i<4;i++){box(x+40+i*22,188,16,14,'#c9742e','#f0b070');rect(x+44+i*22,192,3,3,'#fff4d2')}
 }
 // Gingerbread house on the middle table.
 box(236,196,170,48,oak,gold);box(266,110,110,86,'#b5682c','#e8a052');c.fillStyle=ink;c.beginPath();c.moveTo(250,114);c.lineTo(321,42);c.lineTo(392,114);c.fill();c.fillStyle='#c9742e';c.beginPath();c.moveTo(258,110);c.lineTo(321,48);c.lineTo(384,110);c.fill();for(let i=0;i<9;i++){const u=i/8;rect(254+u*66,108-u*66,10,7,'#fff');rect(378-u*66,108-u*66,10,7,'#fff');ball(262+u*58,102-u*56,3,['#e8324a','#2fae6a','#ffd24a'][i%3]);ball(380-u*58,102-u*56,3,['#57c8ff','#e8324a','#ffd24a'][i%3])}
 box(308,150,28,46,'#7a3f1c','#fff');for(const x of [278,344]){box(x,134,20,20,'#ffd978','#fff');rect(x+9,134,2,20,'#fff');rect(x,143,20,2,'#fff')}for(let x=268;x<376;x+=12)disc(x+4,114,5,'#fff')
 for(const x of [12,214,420,626])for(let y=-90;y<244;y+=16){rect(x-1,y,16,16,ink);rect(x,y,14,8,'#e8324a');rect(x,y+8,14,8,'#fff4ec');rect(x+2,y,2,16,'#ffffff66')}
 rect(0,-34,700,9,ink);rect(0,-33,700,6,oak);rect(0,-33,700,2,gold);for(let x=40;x<700;x+=44){if(x/44%3<1){box(x,-56,26,22,'#fff4d2');rect(x+4,-48,18,6,'#e8324a')}else if(x/44%3<2){disc(x+13,-46,12,ink);disc(x+13,-46,10,'#c9742e');disc(x+10,-49,3,'#4a2420');disc(x+17,-43,2,'#4a2420')}else{box(x+2,-52,22,18,'#e8a0b4','#fff');rect(x+9,-60,8,8,'#e8324a')}}
 c.restore()
}
export function room(list,i,c,p,art){
 const image=wall(list,i)
 if(image){
  // Ned's hall and Crumble's bakery are wide paintings shared by the last two stretches.
  const wide=list===parlorRooms?10:8
  if(i>=wide)c.drawImage(image,i===wide?0:1536,0,i===wide?1536:512,1024,0,CEILING,i===wide?480:160,F-CEILING)
  else c.drawImage(image,0,CEILING,480,F-CEILING)
  // The games-room blackboard is painted blank so the score stays real text.
  if(list===parlorRooms&&i===7){c.font='bold 9px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#f7ebc8';c.fillText('ELVES  364',243,5);c.fillText('SANTA    1',243,16);c.fillStyle='#ffd24a';c.fillText('DAYS WORKED',243,28)}
  const shadow=c.createLinearGradient(0,CEILING,0,F)
  shadow.addColorStop(0,'#180d2510')
  shadow.addColorStop(.65,'#1a0c2750')
  shadow.addColorStop(1,'#0d091c70')
  p.rect(0,CEILING,480,F-CEILING,shadow)
  return
 }
 const k=kit(c,p,art);k.art=art;list[i](k)
 // Fixed grain and pools of light are baked before walkable ledges and hazards.
 const shade=c.createLinearGradient(0,CEILING,0,F)
 shade.addColorStop(0,'#11072180');shade.addColorStop(.3,'#17092100')
 shade.addColorStop(.72,'#210d1c19');shade.addColorStop(1,'#13071e78')
 p.rect(0,CEILING,480,F-CEILING,shade)
 const lights=list===parlorRooms?[[240,65],[240,50],[240,194],[110,83],[240,94],[240,7],[216,20],[240,100],[315,104],[104,77],[304,120],[100,120]]:[[220,5],[187,144],[240,42],[307,86],[200,90],[240,74],[132,35],[360,76],[218,127],[297,111]]
 const [x,y]=lights[i]||[240,90]
 p.glow(x,y,164,'#ffbd5347')
 let seed=1337+i
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<7300;j++){
  const px=Math.floor(random()*480),py=CEILING+Math.floor(random()*(F-CEILING))
  p.rect(px,py,j%4?1:3,1,j%2?'#24122c18':'#ffeac014')
 }

}

// Bake a new wall when its full-size painting arrives. The original drawn
// scenery remains available while loading or if the file is unavailable.
const walls={}
const hang=names=>typeof Image==='undefined'?[]:names.map(name=>{
 if(!walls[name]){walls[name]=new Image();walls[name].src=picture('rooms/'+name)}
 return walls[name]
})
// The hall and the library are also behind the walks between rooms, so they come first and stay.
export const halls=hang(['hall','library'])
// Each room's other paintings are fetched with its level. See src/ready.js.
export const fetchParlor=()=>hang(['music','dining','garden','gallery','games','wrapping','barracks','fireside','parade'])
export const fetchKitchen=()=>hang(['pantry',...[1,2,3,4,5,6,7,8].map(i=>'kitchen-'+i)])
fetchKitchen.drop=()=>{for(let i=1;i<9;i++)delete walls['kitchen-'+i];delete walls.pantry}
fetchParlor.drop=()=>{for(const name in walls)if(!/^(hall|library|pantry|kitchen-.)$/.test(name))delete walls[name]}
export function wall(list,i){
 const name=list===parlorRooms?['hall','library','fireside','music','dining','garden','gallery','games','wrapping','barracks','parade','parade'][i]:i===0?'pantry':'kitchen-'+Math.min(8,i)
 const im=walls[name]
 return im?.complete&&im.naturalWidth?im:null
}
