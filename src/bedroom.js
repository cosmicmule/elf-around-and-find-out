// The kids' bedrooms, one 640-wide scene after another, lit by night-lights. Codex painted art/rooms/bedroom-0.png to
// bedroom-8.png. The code scenes below stay as a fallback if a picture cannot load.
import {picture} from './picture.js'
import {paint,ready} from './route.js'
import {bedroom} from './levels.js'
import {W,CEILING} from './view.js'
import {shopArt} from './workshop.js'
import {keep} from './baked.js'
import {alive} from './moves.js'
import {bedroomMoves} from './alive-rooms.js'
import {stamp} from './pics.js'
const ink='#1d1022',F=244
const load=url=>{if(typeof Image==='undefined')return null;const im=new Image();im.src=picture(url);return im}
// The nine paintings are about 22 MB, so they are fetched when Santa is in the room before, not when the game starts.
const walls=[]
export function fetchWalls(){for(let i=walls.length;i<9;i++)walls.push(load('rooms/bedroom-'+i));return walls}
fetchWalls.drop=()=>{walls.length=0}
// Words on the plaques and signs that the paintings leave blank, as [text, x, y, size, colour].
const words={0:[['SHH!',588,57,8,'#7c1626'],['ASLEEP',588,64,6,'#4a2416']],4:[['NO ELVES',320,-51,12,'#7c1626']]}
const plates={5:['NIGHT NIGHT, DEREK',415,124],8:['HIS MAJESTY IS RESTING',320,124]}
const looks=[
 {a:'#5a3350',b:'#653b5a',trim:'#ffe3c0'},{a:'#1c2a63',b:'#22326f',trim:'#8fd3ff'},{a:'#2f5a5c',b:'#366668',trim:'#ffd27a'},
 {a:'#6b2f3c',b:'#773746',trim:'#ffb36a'},{a:'#7a4470',b:'#874d7c',trim:'#ffe3ec'},{a:'#33592f',b:'#3b6636',trim:'#d8f0a0'},
 {a:'#4d3a2a',b:'#584432',trim:'#ffd27a'},{a:'#23224f',b:'#2a295c',trim:'#b9c6ff'},{a:'#44275e',b:'#4e2e6b',trim:'#ffd548'}
]
function kit(c){
 const {rect,glow}=paint(c),box=(x,y,w,h,k,lit)=>{rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,k);if(lit)rect(x,y,w,2,lit)}
 const oval=(x,y,q,r,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,q,r,0,0,7);c.fill()}
 const disc=(x,y,r,k,lit)=>{oval(x,y,r+2,r+2,ink);oval(x,y,r,r,k);if(lit)oval(x-r*.3,y-r*.35,r*.35,r*.3,lit)}
 const write=(s,x,y,n,k)=>{c.font='bold '+n+'px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#00000066';c.fillText(s,x+1,y+1);c.fillStyle=k;c.fillText(s,x,y)}
 const window=(x,y,k=.3)=>{const w=245*k,h=310*k;box(x-6,y-6,w+12,h+12,'#f4e3c1','#fff');if(ready(shopArt))c.drawImage(shopArt,170,190,245,310,x,y,w,h);for(const s of [0,1])for(let i=0;i<4;i++){const u=s?x+w+6-i*5:x-12+i*5;rect(u,y-10,6,h+28-i*7,i%2?'#b5273c':'#d8324c')}rect(x-18,y-14,w+36,6,ink);rect(x-17,y-13,w+34,3,'#e0a43a')}
 const star=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.45:r,a=i*Math.PI/5-Math.PI/2;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
 const shelf=(x,y,w)=>{box(x,y,w,7,'#a8642f','#ffd27a');for(const u of [x+8,x+w-14])rect(u,y+9,6,9,'#6d3b1f')}
 const bear=(x,y,s,k='#b5763c')=>{for(const q of [-1,1])disc(x+q*s*.6,y-s*2.1,s*.35,k);disc(x,y-s*.7,s*.8,k);disc(x,y-s*1.7,s*.65,k);oval(x,y-s*1.5,s*.3,s*.22,'#f0d0a0');rect(x-s*.3,y-s*1.95,2,2,ink);rect(x+s*.2,y-s*1.95,2,2,ink)}
 const books=(x,y,n)=>{let u=x;for(let i=0;i<n;i++){const w=6+i*7%5,h=18+i*5%12;box(u,y-h,w,h,['#a8283c','#2f7a4c','#31478f','#d8982c','#6a3b86'][i*3%5],'#ffffff66');rect(u+1,y-h+5,w-2,2,'#ffe598');u+=w+3}}
 return {c,rect,glow,box,oval,disc,write,window,star,shelf,bear,books}
}
const scenes=[
 // The landing: family pictures and a door with a warning on it.
 ({rect,box,glow,write,window,bear,oval})=>{window(60,-40);for(const [x,y,w,h,k] of [[230,-30,56,44,'#57a0c8'],[310,-44,40,52,'#e8a05a'],[370,-24,52,40,'#8fbf6a']]){box(x-5,y-5,w+10,h+10,'#e0a43a','#fff0b0');rect(x,y,w,h,k);oval(x+w*.35,y+h*.55,7,8,'#f3c79a');oval(x+w*.65,y+h*.6,6,7,'#c68a5a');rect(x,y+h*.78,w,h*.22,'#00000033')}box(500,44,84,196,'#f4e3c1','#fff');box(512,58,60,76,'#e8d3ae');box(512,148,60,78,'#e8d3ae');oval(574,146,4,4,'#e0a43a');box(506,70,72,36,'#d8324c','#ff9a9a');write('SHH!',542,85,12,'#fff');write('WE ARE ASLEEP',542,98,7,'#ffe08a');glow(470,200,46,'#ffc45a88');box(464,196,12,18,'#ffe08a')},
 // The space room.
 ({rect,box,disc,oval,star,glow,c,write})=>{for(let i=0;i<60;i++)star(12+i*97%620,-76+i*61%250,1.5+i%3,i%4?'#dfe9ff':'#ffe08a');disc(110,0,34,'#e8a05a','#ffe0b0');c.save();c.translate(110,0);c.rotate(-.3);oval(0,0,56,9,'#ffd27a88');c.restore();disc(330,-30,20,'#8fd3ff','#fff');disc(540,20,26,'#d8608a','#ffc0d6');c.save();c.translate(230,90);c.rotate(.25);box(-16,-44,32,74,'#fff6ec','#fff');oval(0,-46,16,20,'#e8324a');disc(0,-16,9,'#57a0c8','#dff4ff');box(-28,10,12,24,'#e8324a');box(16,10,12,24,'#e8324a');oval(0,42,9,16,'#ffb03a');oval(0,38,5,10,'#fff3a0');c.restore();write('TO THE MOON',440,110,14,'#8fd3ff')},
 // The train room: a track runs round the wall.
 ({rect,box,disc,window,shelf,bear,glow})=>{window(280,-30,.32);for(const y of [-50]){rect(0,y+34,640,5,ink);rect(0,y+35,640,3,'#c98343');for(let x=0;x<640;x+=16)rect(x,y+39,8,5,'#6d3b1f')}for(const [i,k] of ['#d8324c','#2f8a5a','#3d5fb8','#e0a43a'].entries()){box(60+i*46,-40,38,20,k,'#ffffff77');disc(70+i*46,-18,5,'#433057');disc(90+i*46,-18,5,'#433057')}box(66,-54,10,14,'#433057');shelf(440,70,170);bear(480,68,14);bear(520,68,10,'#8a5a3c');box(552,40,26,28,'#57a0c8','#bfe9ff');box(582,50,18,18,'#e8324a','#ff9a9a');shelf(60,110,150);for(let i=0;i<5;i++)disc(80+i*27,99,9,['#e8324a','#ffd548','#57a0c8','#2f9a6a','#c27bff'][i],'#fff')},
 // Where the rug is lava: crayon volcanoes on the wall.
 ({rect,box,oval,write,c,star})=>{for(const [x,h] of [[120,150],[330,200],[520,130]]){c.fillStyle='#4a2030';c.beginPath();c.moveTo(x-90,210);c.lineTo(x-18,210-h);c.lineTo(x+18,210-h);c.lineTo(x+90,210);c.closePath();c.fill();c.strokeStyle='#ffb36a';c.lineWidth=3;c.stroke();oval(x,210-h,19,6,'#ffb03a');for(let i=0;i<7;i++)oval(x+Math.sin(i*2.1)*30,190-h-i*7,5,5,i%2?'#ff6a2a':'#ffd548');rect(x-5,212-h,9,h*.5,'#ff6a2a')}write('THE RUG IS LAVA',330,-56,18,'#ffe08a');write('(no shoes allowed on the sofa)',330,-42,9,'#ffd0b0')},
 // The doll's house.
 ({rect,box,c,glow,oval,write})=>{c.fillStyle=ink;c.beginPath();c.moveTo(130,-14);c.lineTo(320,-84);c.lineTo(510,-14);c.closePath();c.fill();c.fillStyle='#d8324c';c.beginPath();c.moveTo(140,-16);c.lineTo(320,-81);c.lineTo(500,-16);c.closePath();c.fill();box(150,-14,340,214,'#ffe3ec','#fff');for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=164+i*110,y=0+j*98;box(x,y,94,84,['#57a0c8','#ffd27a','#8fbf6a','#c27bff','#ff9a9a','#e8a05a'][i+j*3]);glow(x+47,y+30,40,'#ffe08a66');box(x+10,y+54,30,26,'#8d5130','#c98343');box(x+54,y+44,24,36,'#fff6ec');oval(x+66,y+38,7,7,'#f3c79a');rect(x,y+80,94,4,'#6d3b1f')}write('NO ELVES',320,-34,11,'#fff0b0')},
 // Dinosaurs.
 ({rect,box,oval,c,write,disc})=>{for(let i=0;i<9;i++){const x=30+i*74;rect(x,40+i%3*20,9,190,'#24421f');for(let j=0;j<5;j++)oval(x+4+Math.cos(j*1.3)*26,36+i%3*20+Math.sin(j*1.3)*9,24,6,j%2?'#4f8a3c':'#3f7330')}oval(400,120,92,48,ink);oval(400,120,89,45,'#7fb04a');oval(380,108,50,20,'#a5d06a');for(const x of [340,430])box(x,150,26,56,'#7fb04a');c.lineCap='round';for(const [w,k] of [[34,ink],[28,'#7fb04a']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(330,100);c.quadraticCurveTo(250,70,256,-10);c.stroke();c.beginPath();c.moveTo(480,125);c.quadraticCurveTo(570,140,600,90);c.stroke()}disc(244,-22,20,'#7fb04a');rect(228,-28,5,2,ink);rect(226,-14,22,2,ink);c.lineCap='butt';oval(250,-44,16,5,'#e8324a');rect(240,-58,20,14,'#e8324a');oval(250,-60,5,5,'#fff');write('NIGHT NIGHT, DEREK',400,20,12,'#d8f0a0')},
 // The reading corner, with Mrs. Claus's door.
 ({rect,box,books,shelf,glow,window,bear,oval})=>{for(let r=0;r<4;r++){shelf(300,-20+r*54,310);books(312,-20+r*54,24)}window(40,-40,.26);glow(250,110,80,'#ffc45a77');rect(246,100,5,140,ink);rect(247,100,3,140,'#c98343');oval(249,94,26,14,ink);oval(249,94,24,12,'#ffe08a');bear(200,238,18)},
 // Glow-in-the-dark stars and bunk beds.
 ({rect,box,star,glow,oval,disc,c})=>{for(let i=0;i<46;i++){const x=14+i*137%615,y=-78+i*53%210;glow(x,y,9,'#c8ff9a55');star(x,y,3+i%4,'#d8ffb0')}disc(520,-30,28,'#fff3c0','#fff');oval(530,-34,24,25,'#2a295c');for(const x of [60,300]){box(x,-10,8,240,'#8d5130','#c98343');box(x+150,-10,8,240,'#8d5130','#c98343');box(x,50,158,12,'#a8642f','#ffd27a');box(x+10,32,140,18,x>100?'#2f8a5a':'#d8682c','#ffffff66');oval(x+28,30,14,8,'#fff');for(let y=70;y<220;y+=22)rect(x+152,y,26,4,'#c98343')}},
 // The throne room: the greatest pillow fort ever built.
 ({rect,box,oval,c,write,glow,star})=>{
  for(let i=0;i<9;i++){const x=i*80;c.fillStyle=['#6a3b86','#8a4a9a'][i%2];c.beginPath();c.moveTo(320,-110);c.lineTo(x-40,60);c.lineTo(x+40,60);c.closePath();c.fill()}
  for(let x=0;x<640;x+=40){c.fillStyle=ink;c.beginPath();c.arc(x+20,58,21,0,Math.PI);c.fill();c.fillStyle=(x/40)%2?'#ffd548':'#e8324a';c.beginPath();c.arc(x+20,58,19,0,Math.PI);c.fill()}
  const pillow=(x,y,w,h,k)=>{oval(x,y,w+2,h+2,ink);oval(x,y,w,h,k);oval(x-w*.3,y-h*.3,w*.4,h*.25,'#ffffff66');oval(x,y+h*.55,w*.75,h*.25,'#00000022')}
  const ks=['#8fa8d8','#c58aa8','#b8a0d0','#9ab8a0','#d0b88a']
  for(let r=0;r<5;r++)for(let i=0;i<11;i++){const x=i*62+(r%2)*31;if(Math.abs(x-320)<92-r*6)continue;pillow(x,226-r*25,34,15,ks[(i*2+r)%5])}
  box(268,66,104,130,'#8d2a52','#ffd548');box(278,76,84,104,'#b5386a');for(const [x,y] of [[300,100],[340,100],[320,126],[300,152],[340,152]])oval(x,y,3,3,'#ffd548');for(const x of [262,368]){box(x,56,12,150,'#e0a43a','#fff0b0');oval(x+6,50,9,9,ink);oval(x+6,50,7,7,'#ffd548')}pillow(320,196,50,13,'#e8d8f0')
  write('HIS MAJESTY IS RESTING',320,30,13,'#ffe08a');for(const x of [90,550]){glow(x,100,90,'#ffc45a66');star(x,100,13,'#ffe08a')}
 }
]
const cache=[]
function bake(i){
 const cv=document.createElement('canvas');cv.width=1920;cv.height=(270-CEILING)*3
 const c=cv.getContext('2d');c.scale(3,3);c.translate(0,-CEILING)
 const k=kit(c),{rect}=k,{a,b,trim}=looks[i]
 const art=ready(walls[i])
 if(art){
  c.drawImage(walls[i],0,CEILING,640,334)
  for(const [s,x,y,n,col] of words[i]||[]){c.font='bold '+n+'px Fredoka,sans-serif';c.textAlign='center';c.fillStyle=col;c.fillText(s,x,y)}
  if(plates[i]){const [s,x,y]=plates[i],w=s.length*6+18;k.box(x-w/2,y-10,w,15,'#e0a43a','#fff0b0');c.font='bold 10px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#4a2416';c.fillText(s,x,y+1)}
 }
 else{
  for(let x=0;x<640;x+=32)rect(x,CEILING,32,360,(x/32)%2?a:b)
  for(let x=16;x<640;x+=32)for(let y=CEILING+20;y<200;y+=44)k.star(x,y+(x/32|0)%2*22,3,'#ffffff18')
  scenes[i](k)
  rect(0,CEILING,640,10,ink);rect(0,CEILING,640,8,trim)
  rect(0,204,640,40,ink);rect(0,206,640,38,'#e9dcc6');rect(0,206,640,3,'#fff');for(let x=0;x<640;x+=32)rect(x,212,1,32,'#b9a68c')
 }
 const shade=c.createLinearGradient(0,CEILING,0,F);shade.addColorStop(0,art?'#0a0c3a11':'#0a0c3a66');shade.addColorStop(1,art?'#0a0c3a44':'#0a0c3a88');rect(0,CEILING,640,F-CEILING,shade)
 // Floorboards and a runner carpet.
 rect(0,F,640,26,ink);for(let j=0;j<2;j++)for(let x=-(j%2)*36;x<640;x+=72){rect(x,F+j*13,71,12,j?'#6f4330':'#8a5638');rect(x,F+j*13,71,1,'#c98a5a')}
 rect(0,F,640,2,'#e2a96a')
 // A carved post covers the join between two rooms.
 for(const [x,on] of [[-8,i>0],[632,i<8]])if(on){rect(x,CEILING,16,F-CEILING,ink);rect(x+2,CEILING,12,F-CEILING,'#6b3420');rect(x+3,CEILING,2,F-CEILING,'#b5673a');rect(x+11,CEILING,2,F-CEILING,'#4a2018');for(const y of [CEILING+12,40,F-22]){rect(x-2,y,20,10,ink);rect(x-1,y+1,18,8,'#e0a43a');rect(x-1,y+1,18,2,'#fff0b0')}}
 for(const l of bedroom.platforms){
  if(l.bounce||l.crumble||l.brittle||l.x+l.w+4<i*640||l.x-4>i*640+640)continue
  const x=l.x-i*640,{y,w}=l
  rect(x-1,y-1,w+2,11,ink);rect(x,y,w,8,'#c98343');rect(x,y,w,2,'#ffe0a0')
  const n=Math.round(w/16),s=w/n;for(let j=0;j<n;j++){k.oval(x+(j+.5)*s,y+9,s/2-.5,4,ink);k.oval(x+(j+.5)*s,y+8,s/2-1.5,3.4,j%2?'#e8324a':'#fff6ec')}
 }
 return cv
}
export function drawBedroom(c,g,cam,t){
 const {rect,glow}=paint(c)
 fetchWalls()
 for(let i=Math.max(0,Math.floor(cam/640));i<9&&i*640<cam+W;i++){
  if(ready(shopArt)&&walls[i].complete){cache[i]??=bake(i);c.save();c.imageSmoothingEnabled=true;c.drawImage(keep(cache,i),i*640,CEILING,640,270-CEILING);if(ready(walls[i]))alive(c,cache[i],bedroomMoves[i],t,{k:3,x:i*640,top:CEILING,solid:bedroom.platforms,left:cam,right:cam+W});c.restore()}
  else rect(i*640,CEILING,640,360,looks[i].a)
 }
 // Night-lights in the skirting board.
 for(let x=240;x<bedroom.end;x+=480)if(x>cam-60&&x<cam+W+60){glow(x,222,44+3*Math.sin(t*2+x),'#ffd27a66');rect(x-5,214,10,14,ink);rect(x-4,215,8,12,'#fff0a8')}
 // Wardrobes too tall to jump without a bed.
 for(const o of g.toys){
  if(o.skin!=='wardrobe'||o.x<cam-60||o.x>cam+W+60)continue
  const x=o.x-22,y=F-o.height,h=o.height,box=(x,y,w,h,k,lit)=>{rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,k);if(lit)rect(x,y,w,2,lit)}
  if(!stamp(c,'wardrobe',0,0,162,450,o.x-27,y,54,h)){
  box(x-5,y,54,9,'#c98343','#ffe0a0');box(x,y+11,44,h-17,'#a8642f','#d9954f')
  for(const q of [3,24]){box(x+q,y+19,17,h-58,'#8d5130','#c98343');rect(x+q+(q>9?2:12),y+h*.45,3,8,'#ffd27a')}
  box(x+4,y+h-32,36,18,'#8d5130','#c98343');rect(x+18,y+h-25,8,3,'#ffd27a');for(const q of [2,34])rect(x+q,F-6,8,6,ink)
  }
  if(g.player.x<o.x&&o.x-g.player.x<260&&g.player.y>120){const w=Math.round(Math.sin(t*6)*3);for(let j=0;j<7;j++)rect(o.x-7+j,y-22+w-j*1.4,14-j*2,2,'#ffe374')}
 }
}
