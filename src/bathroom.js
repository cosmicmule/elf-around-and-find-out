// The flooded bathroom, one 640-wide scene after another. Codex painted art/rooms/bathroom-0.png to bathroom-8.png.
// The drawn scenes stay as loading fallbacks.
import {picture} from './picture.js'
import {paint,ready} from './route.js'
import {bathroom} from './levels.js'
import {W,CEILING} from './view.js'
import {shopArt} from './workshop.js'
import {keep} from './baked.js'
import {alive} from './moves.js'
import {bathroomMoves} from './alive-rooms.js'
const ink='#1d1022',F=244
const load=url=>{if(typeof Image==='undefined')return null;const im=new Image();im.src=picture(url);return im}
const walls=[]
export function fetchBath(){for(let i=walls.length;i<9;i++)walls.push(load('rooms/bathroom-'+i));return [...walls,moonlit]}
fetchBath.drop=()=>{walls.length=0}
// Words on the boards and labels that the paintings leave blank, as [text, x, y, size, colour].
const words={2:[['S. +',435,86,7,'#7a2532'],['MRS. C.',435,94,7,'#7a2532']],6:[['DO NOT',418,30,8,'#3a1d12'],['TURN',418,38,8,'#3a1d12']],7:[['CAPTAIN BUBBLES',320,8,15,'#ffe08a'],['WORKING FROM THE BATH',320,22,9,'#fff4d2']]}
const moonlit=load('moonlit')
const looks=[
 {a:'#2d7f86',b:'#37929a',trim:'#f4e3c1'},{a:'#a94b6a',b:'#b85a7a',trim:'#ffe3ec'},{a:'#33558f',b:'#3d64a3',trim:'#ffe08a'},
 {a:'#6a5140',b:'#785d49',trim:'#ffcf8a'},{a:'#4b7f4e',b:'#578f5a',trim:'#fff4d2'},{a:'#c98a2f',b:'#d99a3c',trim:'#fff4d2'},
 {a:'#4a3f7a',b:'#574b8c',trim:'#bfe9ff'},{a:'#2a5d78',b:'#336c8a',trim:'#ffd27a'},{a:'#2a9ac0',b:'#2a9ac0',trim:'#ffe08a'}
]
function kit(c){
 const {rect,glow}=paint(c),box=(x,y,w,h,k,lit)=>{rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,k);if(lit)rect(x,y,w,2,lit)}
 const disc=(x,y,r,k,lit)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r+2,0,7);c.fill();c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill();if(lit){c.fillStyle=lit;c.beginPath();c.arc(x-r*.3,y-r*.35,r*.35,0,7);c.fill()}}
 const write=(s,x,y,n,k)=>{c.font='bold '+n+'px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#00000066';c.fillText(s,x+1,y+1);c.fillStyle=k;c.fillText(s,x,y)}
 const mirror=(x,y,r)=>{disc(x,y,r+6,'#e0a43a');disc(x,y,r,'#bfe4f2');c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.fillStyle='#ffffff77';for(const q of [-.5,.1])c.fillRect(x+r*q,y-r,r*.25,r*2);c.restore()}
 const towel=(x,y,w,h,k,stripe)=>{rect(x-9,y-4,w+18,5,ink);rect(x-8,y-3,w+16,3,'#e0a43a');box(x,y,w,h,k,'#ffffff66');rect(x,y+h-16,w,4,stripe);rect(x,y+h-9,w,2,stripe);for(let u=0;u<w;u+=4)rect(x+u,y+h,2,4,k)}
 const pipe=(x,y,w,h,k='#c98343')=>{rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,k);w>h?rect(x,y+1,w,3,'#ffd9a0'):rect(x+1,y,3,h,'#ffd9a0')}
 const bottle=(x,y,w,h,k,label)=>{box(x,y-h,w,h,k,'#ffffff88');box(x+w*.3,y-h-12,w*.4,10,'#fff4d2');rect(x+3,y-h*.7,w-6,h*.35,'#fff4d2');if(label)write(label,x+w/2,y-h*.48,8,'#7a2532')}
 const window=(x,y,k=.26)=>{const w=245*k,h=310*k;box(x-6,y-6,w+12,h+12,'#f4e3c1','#fff');if(ready(shopArt))c.drawImage(shopArt,170,190,245,310,x,y,w,h)}
 return {c,rect,glow,box,disc,write,mirror,towel,pipe,bottle,window}
}
const scenes=[
 // The first bathroom: basins, mirrors and Santa's own towel.
 ({rect,box,mirror,towel,window,write})=>{window(70,-30,.34);for(const x of [250,400]){mirror(x,20,38);box(x-42,112,84,22,'#eef3ff','#fff');box(x-10,134,20,90,'#d5deef','#fff');box(x-4,92,8,20,'#e0a43a');box(x-14,90,28,6,'#e0a43a')}towel(520,40,70,96,'#e8324a','#fff6ec');write('HO HO',555,82,14,'#fff6ec')},
 // Wash day: elf stockings hang from line to line.
 ({rect,box,c,window})=>{window(300,-44,.24);for(const y of [-8,70])for(let i=0;i<14;i++){const x=20+i*45,d=y+18*Math.sin((i%7)/6*Math.PI);rect(x-18,d-2,46,2,'#fff4d2');const k=['#e8324a','#2f9a6a','#ffd548','#57a0c8','#c27bff'][(i+(y>0?2:0))%5];if(i%3===2){box(x-11,d,24,26,k,'#ffffff66');rect(x-16,d,8,12,k);rect(x+12,d,8,12,k)}else{box(x-5,d,11,24,k);box(x-5,d+18,20,9,k);rect(x-5,d+6,11,4,'#fff6ec');rect(x-5,d+14,11,4,'#fff6ec')}rect(x-1,d-5,3,7,'#c98343')}box(40,150,90,70,'#eef3ff','#fff');box(54,164,62,44,'#57a0c8');},
 // Toothbrush shelf of giants.
 ({rect,box,bottle,write,disc})=>{box(30,118,580,12,'#f4e3c1','#fff');bottle(60,116,46,96,'#e8324a','MINT');bottle(126,116,36,62,'#2f9a6a','PINE');for(const [x,k] of [[220,'#57c8ff'],[258,'#ff8fb6'],[296,'#ffd548']]){box(x,-36,12,118,k,'#ffffff88');box(x-5,-58,14,30,'#fff')}box(200,60,126,56,'#b9e0ee','#fff');write('S. + MRS. C.',263,94,11,'#2a5d78');bottle(370,116,60,120,'#c27bff','BEARD SOAP');bottle(452,116,40,74,'#ffb31a','NOG');disc(560,82,32,'#ff8fb6','#ffd9e6')},
 // The sauna.
 ({rect,box,glow,c,write})=>{for(let x=0;x<640;x+=26){rect(x,-84,24,300,'#8d5a36');rect(x,-84,2,300,'#b5763c');rect(x+24,-84,2,300,'#4a2a1c')}box(60,60,150,90,'#3a2420','#c98343');glow(135,110,110,'#ff7a2a88');for(let i=0;i<16;i++)box(70+i%8*16,118-(i/8|0)*14,13,11,i%3?'#8a8494':'#ff8a3a');box(300,20,130,56,'#b5763c','#ffd27a');write('SAUNA',365,44,18,'#4a2420');write('NORTH POLE HOT',365,62,9,'#4a2420');for(const y of [110,160])box(470,y,150,12,'#c98343','#ffd27a')},
 // Mrs. Claus's linen cupboard.
 ({rect,box,towel,write})=>{box(40,-50,340,250,'#e8d3ae','#fff');for(let r=0;r<4;r++){rect(44,8+r*58,332,5,'#8d5130');for(let i=0;i<9;i++)for(let j=0;j<2+(i*r)%3;j++){const k=['#e8324a','#fff6ec','#2f9a6a','#ffb6cc','#57a0c8'][(i+j+r)%5];box(50+i*36,-2+r*58-j*11,30,9,k,'#ffffff77')}}towel(440,20,64,110,'#fff6ec','#e8324a');towel(530,20,64,110,'#2f9a6a','#fff6ec');write('MRS. C',472,70,12,'#b5273c')},
 // Duck pond.
 ({rect,box,disc,c,write})=>{for(let r=0;r<3;r++){box(30,20+r*62,420,8,'#f4e3c1','#fff');for(let i=0;i<9;i++){const x=56+i*45,y=8+r*62;disc(x,y,11,'#ffcf33');disc(x+9,y-13,7,'#ffcf33','#fff4a0');rect(x+15,y-13,7,4,'#ff8a2e');if((i+r)%4===1)rect(x+3,y-25,13,7,'#e8324a')}}box(490,0,120,80,'#fff4d2','#fff');write('DUCK',550,32,20,'#2a5d78');write('ACADEMY',550,52,14,'#2a5d78')},
 // Behind the wall: the pipes.
 ({rect,pipe,disc,glow,write,box})=>{for(const [x,w] of [[40,20],[110,14],[300,24],[430,14],[560,20]])pipe(x,-84,w,310);for(const [x,y,w] of [[40,-30,260],[110,60,460],[300,140,280],[0,180,120]])pipe(x,y,w,15,'#7f9ab8');for(const [x,y] of [[210,62],[380,-22],[500,146]]){disc(x,y,22,'#e8324a','#ff9a9a');disc(x,y,7,'#e0a43a')}disc(210,-30,26,'#fff4d2');rect(208,-48,4,20,'#e8324a');box(330,-20,90,34,'#ffcf33','#fff');write('DO NOT TURN',375,-6,9,ink);write('(ELVES ONLY)',375,6,8,ink)},
 // The big shower room before the captain.
 ({rect,box,disc,write,glow})=>{for(const x of [90,250,410,560]){box(x-3,-84,6,60,'#e0a43a');box(x-26,-26,52,12,'#e0a43a','#ffe8a0');for(let i=0;i<7;i++)for(let j=0;j<6;j++)rect(x-22+i*7,-8+j*34+i*5%17,2,16,'#bfe9ff88')}box(210,70,220,60,'#8d5130','#ffd27a');write('CAPTAIN BUBBLES',320,96,18,'#ffe08a');write('WORKING FROM THE BATH',320,116,11,'#fff4d2')},
 // The captain's cabin: the stern of his bathtub pirate ship, with shower curtains for sails and the snowy night outside.
 ({rect,c,disc,box,write,glow})=>{
  for(let y=-90;y<244;y+=18){rect(0,y,640,18,(y/18&1)?'#5a3022':'#643728');rect(0,y,640,1,'#8d5136');rect(0,y+17,640,1,'#2c1512');for(let x=(y/18&1)*60+30;x<640;x+=120){rect(x,y,1,18,'#2c1512');rect(x-5,y+8,2,2,'#e0a43a');rect(x+4,y+8,2,2,'#e0a43a')}}
  // The great stern window.
  const arch=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+r);c.quadraticCurveTo(x+w/2,y-r*.7,x+w,y+r);c.lineTo(x+w,y+h);c.closePath()}
  for(const [q,k] of [[13,ink],[11,'#e0a43a'],[7,'#8d5130'],[2,ink]]){arch(152-q,-52-q,336+q*2,192+q*2,34);c.fillStyle=k;c.fill()}
  c.save();arch(152,-52,336,192,34);c.clip();c.imageSmoothingEnabled=true;c.drawImage(moonlit,340,0,1010,640,152,-76,336,216);c.restore()
  for(const x of [234,318,402]){rect(x-2,-66,7,206,ink);rect(x-1,-66,5,206,'#a8642f');rect(x-1,-66,1,206,'#ffd27a')}
  for(const y of [8,74]){rect(152,y,336,6,ink);rect(152,y+1,336,4,'#a8642f');rect(152,y+1,336,1,'#ffd27a')}
  box(140,140,360,12,'#a8642f','#ffd27a');for(let x=146;x<496;x+=14)rect(x,145,6,3,'#5a2f1c')
  // Shower curtains on a brass rail, tied back like sails.
  rect(20,-72,600,7,ink);rect(20,-71,600,4,'#e0a43a');rect(20,-71,600,1,'#fff0b0')
  for(const s of [0,1])for(let i=0;i<13;i++){const x=s?612-i*9:20+i*9,len=270-i*i*1.15,k=i%2?'#fff0e2':'#d8324c';for(let y=-62;y<-62+len;y+=6){const pinch=y>80?Math.min(1,(y-80)/50)*i*4.2*(y>150?Math.max(0,1-(y-150)/60):1):0,u=x+(s?pinch:-pinch);rect(u,y,10,7,k);rect(u,y,2,7,'#00000026')}disc(x+4,-67,3,'#e0a43a')}
  for(const x of [38,602]){box(x-26,128,52,9,'#e0a43a','#fff0b0')}
  // A ship's wheel, a barrel of soap, a treasure chest of ducks and a laptop on the desk.
  for(let i=0;i<8;i++){c.save();c.translate(560,176);c.rotate(i*Math.PI/4);rect(-4,-44,8,44,ink);rect(-2,-42,5,42,'#c98343');c.restore()}
  c.lineWidth=12;c.strokeStyle=ink;c.beginPath();c.arc(560,176,27,0,7);c.stroke();c.lineWidth=8;c.strokeStyle='#a8642f';c.stroke();c.lineWidth=2;c.strokeStyle='#ffd27a';c.beginPath();c.arc(560,176,30,0,7);c.stroke();disc(560,176,8,'#e0a43a','#fff0b0')
  box(60,186,46,56,'#8d5130','#c98343');for(const y of [194,230])rect(58,y,50,5,'#cfd8ee');write('SOAP',83,219,10,'#ffe08a')
  for(const [x,y] of [[134,208],[152,204],[170,209]]){disc(x,y,8,'#ffcf33','#fff4a0');rect(x+6,y-1,6,4,'#ff8a2e');rect(x+2,y-4,2,2,ink)}box(120,212,66,30,'#7a3f24','#c98343');rect(120,222,66,4,'#e0a43a');box(148,219,10,10,'#e0a43a','#fff0b0')
  box(262,196,116,8,'#a8642f','#ffd27a');for(const x of [270,362])box(x,206,8,36,'#8d5130');box(300,170,40,24,'#cfd8ee','#fff');rect(303,173,34,18,'#2a7fc8');rect(303,184,34,7,'#f0d090');rect(327,176,4,10,'#2f8a4c');disc(311,178,2.5,'#ffe98a');box(294,194,52,3,'#b9c6e4');box(350,184,9,10,'#e8324a')
  box(232,154,176,14,'#3a1a14','#e0a43a');write("CAPTAIN'S CABIN & REMOTE OFFICE",320,164,8,'#ffe08a')
  for(const x of [118,522]){rect(x-1,-65,3,36,ink);box(x-9,-29,18,24,'#e0a43a','#fff0b0');rect(x-6,-25,12,17,'#fff0a8');glow(x,-17,74,'#ffb04a77')}
  glow(320,20,170,'#a8c8ff22')
 }
]
const cache=[]
function bake(i){
 const cv=document.createElement('canvas');cv.width=1920;cv.height=(270-CEILING)*3
 const c=cv.getContext('2d');c.scale(3,3);c.translate(0,-CEILING)
 const k=kit(c),{rect}=k,{a,b,trim}=looks[i]
 if(ready(walls[i])){c.drawImage(walls[i],0,CEILING,640,334);for(const w of words[i]||[])k.write(...w)}
 else{
  for(let y=CEILING;y<270;y+=20)for(let x=0;x<640;x+=20){rect(x,y,20,20,(x/20+(y-CEILING)/20)%2?a:b);rect(x,y,20,1,'#ffffff2c');rect(x,y,1,20,'#ffffff18');rect(x,y+19,20,1,'#00000030');if((x*7+y*3)%11===0)rect(x+4,y+4,6,2,'#ffffff44')}
  scenes[i](k)
  rect(0,CEILING,640,10,ink);rect(0,CEILING,640,8,trim)
 }
 const shade=c.createLinearGradient(0,CEILING,0,F);shade.addColorStop(0,'#0c1a3428');shade.addColorStop(1,'#0c1a3466');rect(0,CEILING,640,360,shade)
 for(const l of bathroom.platforms){
  if(l.crumble||l.brittle||l.x+l.w+4<i*640||l.x-4>i*640+640)continue
  const x=l.x-i*640,{y,w}=l
  rect(x-1,y-1,w+2,12,ink);rect(x,y,w,9,'#eef3ff');rect(x,y,w,2,'#fff');for(let u=0;u<w;u+=12)rect(x+u,y+4,Math.min(6,w-u),4,(u/12)%2?'#57c8ff':'#ff8fb6')
  for(const u of [x+6,x+w-12]){rect(u-1,y+10,8,10,ink);rect(u,y+10,6,8,'#e0a43a')}
 }
 return cv
}
// The tub can reveal the second panel as soon as the camera moves.
export const bathPrepared=()=>!!(cache[0]&&cache[1])
export function prepareBath(){
 for(const i of [0,1]){
  cache[i]??=bake(i)
  keep(cache,i)
 }
}
export function drawBathroom(c,g,cam,t){
 const {rect,glow}=paint(c),A=bathroom.arena.x
 if(!walls.length)fetchBath()
 for(let i=Math.max(0,Math.floor(cam/640));i<9&&i*640<cam+W;i++){
  if(ready(shopArt)&&ready(moonlit)&&walls[i].complete){cache[i]??=bake(i);c.save();c.imageSmoothingEnabled=true;c.drawImage(keep(cache,i),i*640,CEILING,640,270-CEILING);if(ready(walls[i]))alive(c,cache[i],bathroomMoves[i],t,{k:3,x:i*640,top:CEILING,solid:bathroom.platforms,left:cam,right:cam+W});c.restore()}
  else rect(i*640,CEILING,640,360,looks[i].a)
 }
 // Steam in the sauna and glints on the tiles.
 for(let i=0;i<12;i++){const u=(t*.12+i*.083)%1,x=1920+60+i*48+Math.sin(t+i)*9;if(x>cam-40&&x<cam+W+40)glow(x,230-u*250,30+u*26,'rgba(255,255,255,'+(.28*(1-u)).toFixed(2)+')')}
 // The tiled bank where the tub runs aground.
 if(A-105<cam+W){
  for(let x=A-105;x<A+640;x+=21)for(let j=0;j<2;j++)rect(x,F+j*13,20,12,(Math.round((x-A+105)/21)+j)%2?'#fff4d2':'#57a0c8')
  rect(A-107,F-1,3,30,ink);rect(A-105,F,745,2,'#fff')
  // The captain's deck is planked, and his lanterns flicker.
  for(let j=0;j<3;j++)for(let x=A-(j%2)*30;x<A+640;x+=60){const l=Math.max(A,x);rect(l,F+j*9,x+60-l,9,ink);rect(l,F+j*9,x+59-l,8,j%2?'#8d5130':'#a8642f');rect(l,F+j*9,x+59-l,1,'#e0a052')}
  rect(A,F,640,2,'#ffd27a')
  for(const x of ready(walls[8])?[63,577]:[118,522])glow(A+x,-14,40+4*Math.sin(t*8+x),'#ffc45a55')
 }
}
