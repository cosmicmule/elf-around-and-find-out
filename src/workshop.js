// The family basement, one closed room per screen. Codex painted art/rooms/workshop-0.png to workshop-8.png when it was a toy workshop.
// Rooms 0, 1, 6 and 7 are a recreation room, a gym, a laundry and a playroom. Each shows Codex's art/rooms/basement-*.png as soon as it
// exists, and until then a temporary wall from tools/stand-ins.cjs with the moving things in src/basement.js.
// The level starts in the garage (basement-0.png), which is picture 9 here and the first room on screen: `face` turns one into the other.
// The code scenes below stay as a fallback if a picture cannot load.
// Pieces come from the approved workshop painting (art/workshop.png), shown through cupboards and windows.
import {picture} from './picture.js'
import {paintings} from './paintings.js'
import {paint,ready} from './route.js'
import {workshop} from './levels.js'
import {W,CEILING} from './view.js'
import {drawDoors,drawPaws,roomAt} from './doors.js'
import {pic,stamp,blocks} from './pics.js'
import {keep} from './baked.js'
import {drawLive} from './basement.js'
import {alive} from './moves.js'
import {workshopMoves} from './alive-rooms.js'
const ink='#1d1022',F=244
const load=url=>{if(typeof Image==='undefined')return null;const im=new Image();im.src=picture(url);return im}
export const shopArt=load('workshop')
// The nine paintings are about 25 MB, so they are fetched when the cellar or the workshop starts.
const homes={0:['rec','rec'],1:['1','gym'],6:['6','laundry'],7:['7','play'],9:['0','garage']}
const face=slot=>slot?slot-1:9
const walls=[],home=i=>!!homes[i]&&paintings.has('rooms/basement-'+homes[i][0]),standin=i=>!!homes[i]&&!home(i)&&paintings.has('rooms/standin-'+homes[i][1])
const wallName=i=>home(i)?'basement-'+homes[i][0]:standin(i)?'standin-'+homes[i][1]:'workshop-'+Math.min(8,i)
export function fetchShop(){for(let i=walls.length;i<10;i++)walls.push(load('rooms/'+wallName(i)));return walls}
// What Santa sees through the cellar's red door: the garage.
export const beyond=()=>fetchShop()[9]
fetchShop.drop=()=>{walls.length=0}
// Words for the signs the paintings leave blank, as [text, x, y, size, colour].
const words={
 0:[['DEAR SANTA',345,-17,13,'#fff4d2']],1:[['364 DAYS',522,90,11,'#ffd548'],['A YEAR',522,103,11,'#ffd548']],2:[['FOR ELVES (EMPTY)',320,-39,14,'#a32036']],3:[['PLATFORM 9',145,-2,13,'#fff4d2']],
 7:[['JACK-IN-THE-BOX TESTING',277,0,12,'#fff4d2'],['DAYS WITHOUT AN ACCIDENT',277,17,11.5,'#ffd548'],['0',277,64,44,'#ff5a66'],['STAND WELL BACK',295,112,14,'#fff4d2'],['TEST 411',125,18,11,'#4a2416'],['OUCH',125,33,12,'#a32036'],['TEST 412',125,78,11,'#4a2416'],['ALSO OUCH',125,93,12,'#a32036']],
 8:[['HAZARD PAY',320,34,26,'#f6ead0'],['OR NO TOYS!',320,60,22,'#ffd548'],['ACCIDENTS THIS YEAR: 9,412',320,81,12,'#f3a0a8']]
}
const homeWords={
 0:[['ELVES ONLY. NO BEDTIMES',320,-12,14,'#a32036']],1:[['DAYS SINCE THE LAST SIT-UP',307,-6,11,'#fff4d2'],['364',307,12,17,'#ffd548']],6:[['ODD SOCKS',283,-16,13,'#a32036'],['9,412',283,1,15,'#a32036']],
 7:[['PLAYROOM RULES:',234,-58,8.5,'#a32036'],['NONE',410,-58,8.5,'#a32036'],['JACK-IN-THE-BOX TESTING',320,-4,13,'#fff4d2'],['DAYS WITHOUT AN ACCIDENT',320,14,12,'#ffd548'],['0',320,60,42,'#ff5a66']]
}
// The temporary walls share one cream sign. The playroom has a blackboard too.
const standinWords={
 0:[['ELVES ONLY. NO BEDTIMES',320,-38,14,'#a32036']],1:[['LAST SIT-UP: 364 DAYS AGO',320,-38,13,'#a32036']],6:[['ODD SOCKS: 9,412',320,-11,17,'#a32036']],
 7:[['PLAYROOM RULES: NONE',320,-38,14,'#a32036'],['JACK-IN-THE-BOX TESTING',320,26,12,'#fff4d2'],['DAYS WITHOUT AN ACCIDENT',320,42,11,'#ffd548'],['0',320,78,34,'#ff5a66']]
}
const bits={windowL:[170,190,245,310],windowR:[1262,190,245,310],dolls:[925,330,340,110],train:[655,435,370,110],house:[418,320,125,118],mill:[530,343,82,97],blocks:[572,475,90,68],bear:[12,500,145,185],drum:[1535,575,120,112],horse:[22,165,130,110],castle:[25,380,115,100],shelf:[1505,175,167,510],tools:[1105,455,140,65],plane:[1240,480,235,70],barrel:[455,475,95,210],yarn:[595,570,115,112],lantern:[248,100,70,150]}
function kit(c){
 const {rect,glow}=paint(c)
 const box=(x,y,w,h,k,lit)=>{rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,k);if(lit)rect(x,y,w,2,lit)}
 // A cupboard or picture frame with part of the painting inside.
 const niche=(name,x,y,k,frame='#8d5130')=>{const [sx,sy,sw,sh]=bits[name],w=Math.round(sw*k),h=Math.round(sh*k);box(x-5,y-5,w+10,h+10,frame,'#e0a052');rect(x-1,y-1,w+2,h+2,ink);c.imageSmoothingEnabled=true;c.drawImage(shopArt,sx,sy,sw,sh,x,y,w,h);c.imageSmoothingEnabled=false;rect(x-5,y+h+3,w+10,3,'#5a2c1c')}
 const boards=(a,b,w=32)=>{for(let x=0;x<640;x+=w){rect(x,CEILING,w,F-CEILING,x/w%2?a:b);rect(x,CEILING,1,F-CEILING,'#00000055');rect(x+1,CEILING,1,F-CEILING,'#ffffff14')}}
 const tiles=(a,b,s=24)=>{for(let y=CEILING;y<F;y+=s)for(let x=0;x<640;x+=s){rect(x,y,s,s,(x/s+(y-CEILING)/s)%2?a:b);rect(x,y,s,1,'#ffffff18');rect(x,y,1,s,'#00000030')}}
 const cog=(x,y,r,k,n=10)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r+2,0,7);c.fill();for(let i=0;i<n;i++){c.save();c.translate(x,y);c.rotate(i/n*Math.PI*2);rect(-5,-r-8,10,12,ink);rect(-3,-r-6,6,10,k);c.restore()}c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#00000040';c.beginPath();c.arc(x,y,r*.7,0,7);c.fill();c.fillStyle=ink;c.beginPath();c.arc(x,y,r*.25,0,7);c.fill()}
 const write=(text,x,y,size,k)=>{c.font='bold '+size+'px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#00000066';c.fillText(text,x+1,y+1);c.fillStyle=k;c.fillText(text,x,y)}
 const wain=(k,lit)=>{rect(0,196,640,48,k);rect(0,194,640,4,ink);rect(0,195,640,2,lit);for(let x=8;x<640;x+=40){rect(x,204,32,34,'#00000026');rect(x,204,32,1,'#ffffff22')}}
 return {c,rect,glow,box,niche,boards,tiles,cog,write,wain}
}
const rooms=[
 // Mail room: a wall of pigeonholes full of letters to Santa.
 ({rect,glow,box,niche,boards,write})=>{
  boards('#6b2f35','#74353a');box(40,-60,250,120,'#4a2420','#c98343')
  for(let r=0;r<5;r++)for(let q=0;q<10;q++){const x=44+q*25,y=-54+r*23;rect(x,y,22,20,'#24121a');for(let i=0;i<(q*7+r*3)%4;i++)rect(x+3+i*2,y+13-i*4,15,4,['#fff4d2','#f3c9d0','#cfe4f5','#ffe08a'][(i+q)%4])}
  box(330,-58,120,26,'#a32036','#ff9a8a');write('DEAR SANTA',390,-40,13,'#fff4d2');niche('windowR',490,-50,.46);niche('drum',350,30,.5);box(30,206,70,38,'#31478f','#7f97e0');write('WISHES',65,229,11,'#fff')
  glow(170,20,130,'#ffb85030')
 },
 // Conveyor hall: cogs, pipes and green tiles.
 ({c,rect,glow,box,niche,tiles,cog,write})=>{
  tiles('#1f5a55','#235f5a');cog(120,-20,36,'#c98a34');cog(184,18,22,'#8f94b4',8);cog(300,-34,26,'#a8483a',9);cog(246,0,18,'#c98a34',7)
  for(const y of [-72,60]){rect(0,y,640,12,ink);rect(0,y+2,640,8,'#b5763c');rect(0,y+3,640,2,'#f0c080');for(let x=30;x<640;x+=90){rect(x,y-2,10,16,ink);rect(x+2,y,6,12,'#d9a35f')}}
  niche('train',420,-50,.5,'#3a6a66');box(470,86,130,24,'#2a1418','#ffce66');write('364 DAYS A YEAR',535,102,11,'#ffd548');glow(500,-20,110,'#ffce6630')
 },
 // Sweet cupboard.
 ({c,rect,glow,box,boards,write})=>{
  boards('#b54a72','#f0c4d0',24);rect(0,CEILING,640,F-CEILING,'#4a163855')
  for(const y of [-30,24,78]){rect(60,y,520,7,ink);rect(60,y+1,520,5,'#a8642f');rect(60,y+1,520,1,'#ffd27a');for(let i=0;i<13;i++){const x=72+i*39,k=['#ff4f7b','#48e9a1','#ffd548','#b67bff','#57c8ff'][(i+y/6|0)%5];rect(x-1,y-31,24,31,ink);rect(x,y-28,22,28,'#cfe9f5');rect(x+1,y-19,20,18,k);for(let j=0;j<5;j++)rect(x+3+j*7%16,y-17+j*3,3,3,'#ffffffaa');rect(x+2,y-32,18,5,'#a8283c');rect(x+2,y-27,2,24,'#ffffffcc')}}
  box(250,-80,140,24,'#fff4d2','#fff');write('FOR ELVES (EMPTY)',320,-64,11,'#a32036');glow(320,60,170,'#ffd0e040')
 },
 // Train yard at night.
 ({c,rect,glow,box,niche,write})=>{
  const sky=c.createLinearGradient(0,CEILING,0,F);sky.addColorStop(0,'#141a44');sky.addColorStop(1,'#3a4a86');rect(0,CEILING,640,334,sky)
  for(let i=0;i<60;i++)rect(i*97%640,CEILING+i*53%230,i%5?1:2,i%5?1:2,'#fff6c8')
  for(let x=-40;x<640;x+=90){c.fillStyle='#26305f';c.beginPath();c.moveTo(x,170);c.lineTo(x+60,60+x%50);c.lineTo(x+120,170);c.fill();c.fillStyle='#e8f0ff';c.beginPath();c.moveTo(x+46,86+x%50*.7);c.lineTo(x+60,60+x%50);c.lineTo(x+74,86+x%50*.7);c.fill()}
  rect(0,168,640,76,'#2c3a5f');for(const y of [184,214]){for(let x=0;x<640;x+=16)rect(x,y,9,9,'#6a4630');rect(0,y+1,640,2,'#c0c4d6');rect(0,y+6,640,2,'#8f94b4')}
  niche('train',150,-66,.62,'#31478f');niche('mill',480,-60,.7,'#31478f');box(30,-70,86,30,'#1f6a5a','#8fe0b0');write('PLATFORM 9',73,-51,12,'#fff4d2');glow(260,-20,130,'#8fb0ff30')
 },
 // Doll house: a giant open house front.
 ({c,rect,glow,box,niche})=>{
  rect(0,CEILING,640,334,'#7a5a9a');for(let y=CEILING;y<F;y+=18)for(let x=(y/18|0)%2*16;x<640;x+=32){rect(x,y,4,4,'#a884c8');rect(x+1,y-1,2,6,'#a884c8')}
  c.fillStyle=ink;c.beginPath();c.moveTo(70,-20);c.lineTo(320,-89);c.lineTo(570,-20);c.fill();c.fillStyle='#b5273c';c.beginPath();c.moveTo(86,-22);c.lineTo(320,-85);c.lineTo(554,-22);c.fill()
  box(96,-18,448,262,'#f3dcb4');for(const x of [244,392])rect(x,-18,6,262,'#a8642f');for(const y of [64,150])rect(96,y,448,6,'#a8642f')
  const k=['#d98aa0','#8ab8d9','#a8cf8a','#e0b878','#b09ad9','#8ad0c0'];for(let r=0;r<2;r++)for(let q=0;q<3;q++){const x=96+q*149,y=-18+r*86;rect(x+4,y+4,138,74,k[r*3+q]);for(let u=8;u<136;u+=16)rect(x+u,y+4,2,74,'#ffffff30')}
  niche('dolls',110,4,.36);niche('castle',274,0,.55);niche('horse',418,0,.55);niche('house',130,82,.5);niche('blocks',282,90,.6);niche('lantern',440,78,.45);glow(320,60,200,'#ffd0a030')
 },
 // Mrs. Claus's corner: green, warm and quiet.
 ({rect,glow,niche,boards,wain,box})=>{
  boards('#2f5a42','#356349',40);wain('#6a3a26','#e0a052');niche('windowL',60,-40,.5);niche('shelf',500,-74,.36);niche('yarn',230,-10,.62);niche('lantern',400,-20,.5)
  box(290,60,90,66,'#f6e6c8','#fff');for(let i=0;i<6;i++)for(let j=0;j<4;j++)rect(296+i*14,66+j*15,11,12,['#c9364c','#2f7a5a','#e0a13a','#57a0c8'][(i+j*3)%4]);glow(440,30,120,'#ffc45a66');glow(120,40,100,'#bfe0ff22')
 },
 // Paint shop: drips and splats.
 ({c,rect,glow,box,niche,write})=>{
  rect(0,CEILING,640,334,'#d8c8a8');for(let y=CEILING;y<F;y+=22)rect(0,y,640,1,'#b8a482');const k=['#e8324a','#2f9a6a','#3f7fd8','#ffb31a','#9a4ad0','#ff7ab0']
  for(let i=0;i<22;i++){const x=i*31+6,h=30+i*47%110;rect(x,CEILING,18,h,k[i%6]);c.fillStyle=k[i%6];c.beginPath();c.arc(x+9,CEILING+h,9,0,7);c.fill();rect(x+3,CEILING,3,h-6,'#ffffff55')}
  for(let i=0;i<9;i++){const x=40+i*71,y=70+i*37%90;c.fillStyle=k[(i+2)%6];c.beginPath();c.arc(x,y,12,0,7);c.fill();for(let j=0;j<7;j++)rect(x+Math.cos(j)*(16+j*2),y+Math.sin(j)*(16+j*2),4,4,k[(i+2)%6])}
  rect(0,CEILING,640,334,'#3a204055');for(let i=0;i<5;i++){box(20+i*26,220,20,24,'#c9ccdd','#fff');rect(22+i*26,226,16,10,k[i])}niche('tools',470,-30,.7);glow(320,20,170,'#fff0c030')
 },
 // Testing lab for jacks-in-the-box.
 ({rect,glow,box,niche,tiles,write})=>{
  tiles('#3c4258','#424860',32);for(const y of [-84,178])for(let x=0;x<640;x+=20){rect(x,y,10,10,'#ffce3a');rect(x+10,y,10,10,ink)}
  box(60,-60,210,74,'#2a1418','#ffce66');write('DAYS WITHOUT AN ACCIDENT',165,-38,13,'#ffd548');write('0',165,4,34,'#ff5a66')
  for(let i=0;i<3;i++){box(310+i*70,-58,54,70,'#fff4d2','#fff');rect(325+i*70,-20,24,20,['#e8324a','#2f9a6a','#31478f'][i]);rect(333+i*70,-42,8,22,'#c9ccdd');rect(328+i*70,-52,18,14,'#ffd9b8')}
  niche('plane',360,50,.5,'#5a6284');box(60,50,220,26,'#a32036','#ff9a8a');write('STAND WELL BACK',170,68,14,'#fff4d2');glow(165,0,110,'#ff5a6630')
 },
 // The bear's stage is the whole workshop painting.
 ({c,rect,write})=>{
  c.imageSmoothingEnabled=true;c.drawImage(shopArt,181,0,1312,685,0,CEILING,640,334);c.imageSmoothingEnabled=false
  write('HAZARD PAY',320,20,24,'#f6ead0');write('OR NO TOYS!',320,44,20,'#ffd548');write('ACCIDENTS THIS YEAR: 9,412',320,64,12,'#f3a0a8');rect(0,CEILING,640,334,'#1a0c2740')
 }
]
const cache=[]
function bake(slot){
 const i=face(slot)
 const cv=document.createElement('canvas');cv.width=640*3;cv.height=(270-CEILING)*3
 const c=cv.getContext('2d');c.scale(3,3);c.translate(0,-CEILING);c.imageSmoothingEnabled=false
 const k=kit(c),{rect,box}=k
 if(ready(walls[i])){c.imageSmoothingEnabled=true;c.drawImage(walls[i],0,CEILING,640,334);c.imageSmoothingEnabled=false;for(const [s,x,y,n,q] of (home(i)?homeWords:standin(i)?standinWords:words)[i]||[])k.write(s,x,y,n,q)}
 else (rooms[i]||rooms[0])(k)
 const shade=c.createLinearGradient(0,CEILING,0,F);const art=ready(walls[i]);shade.addColorStop(0,art?'#180d2510':'#180d2530');shade.addColorStop(.6,art?'#1a0c2720':'#1a0c2740');shade.addColorStop(1,art?'#0d091c40':'#0d091c78');rect(0,CEILING,640,334,shade)
 // Ceiling beam and fairy lights.
 rect(0,CEILING,640,10,ink);rect(0,CEILING,640,8,'#753125');rect(0,CEILING+7,640,1,'#ffad4d')
 for(let j=0;j<5;j++)for(let x=-j%2*29;x<640;x+=58){rect(x,F+j*6,58,6,ink);rect(x+1,F+j*6,57,5,j?'#7a4a30':'#ffc46a');rect(x+2,F+1+j*6,55,1,j?'#b5763c':'#ffe9a8')}
 // Thick timber posts close each room in. The playroom opens towards the stage.
 const block=x=>{for(let y=CEILING,n=0;y<F;y+=18,n++){rect(x,y,18,18,ink);rect(x+1,y,16,18,'#7a4a30');rect(x+1,y,3,18,'#a8683f');rect(x+14,y,3,18,'#57321f');rect(x+6+n%3*2,y,1,18,'#5f3825');if(n%6===2){rect(x+1,y+4,16,8,'#3a3f58');rect(x+1,y+4,16,1,'#6a7090');rect(x+4,y+7,2,2,'#dfe4f4');rect(x+12,y+7,2,2,'#dfe4f4')}}}
 if(i!==8){block(0);if(i!==7)block(622)}else block(622)
 for(const l of workshop.platforms.filter(l=>!l.crumble&&!l.brittle&&Math.floor(l.x/640)===slot)){
  const x=l.x-slot*640,{y,w}=l
  if(blocks(c,x,y,w))continue
  rect(x-1,y-1,w+2,11,ink);rect(x,y,w,8,'#b5763c');rect(x,y,w,2,'#ffe0a0');for(let u=0;u<w;u+=12){rect(x+u,y+3,Math.min(6,w-u),4,u/12%2?'#e8324a':'#2f9a6a')}
  for(const u of [x+6,x+w-12]){rect(u-1,y+9,8,9,ink);rect(u,y+9,6,7,'#8d5130')}
 }
 return cv
}
// Ledges are part of the baked wall, so the ones in front of a moving thing go on again.
const extras={2:'sweets',3:'trains',5:'craft'}
function redraw(c,slot){const i=face(slot);if(extras[i]||homes[i])for(const l of workshop.platforms)if(Math.floor(l.x/640)===slot&&l.y-2<135&&!l.crumble)blocks(c,l.x,l.y,l.w)}
export function drawWorkshop(c,g,cam,t){
 const {rect,glow}=paint(c)
 fetchShop()
 for(let i=Math.max(0,Math.floor(cam/640));i<10&&i*640<cam+W;i++){
  const n=face(i)
  if(ready(shopArt)){
   if(!cache[i]||cache[i].done!==!!(ready(walls[n])&&(pic('home-ledge')||pic('ledge')))+!!pic('home-ledge')){cache[i]=bake(i);cache[i].done=!!(ready(walls[n])&&(pic('home-ledge')||pic('ledge')))+!!pic('home-ledge')}
   c.save();c.imageSmoothingEnabled=true;c.drawImage(keep(cache,i),i*640,CEILING,640,270-CEILING);if(ready(walls[n]))alive(c,cache[i],home(n)||standin(n)?[]:workshopMoves[n],t,{k:3,x:i*640,top:CEILING,solid:workshop.platforms,left:cam,right:cam+W});c.restore()
   if(ready(walls[n]))drawLive(c,extras[n]||(homes[n]?.[1]&&(home(n)||standin(n))?homes[n][1]:''),i*640,t,home(n))
   redraw(c,i)
  }else rect(i*640,CEILING,640,360,'#5b2631')
  for(let x=24;x<616;x+=20){const y=CEILING+14+8*Math.sin(x%100/100*Math.PI),k=['#ff4a56','#4ee06f','#57c8ff','#ffd24a'][x/20%4|0];rect(i*640+x,y,3,4,k);if(Math.sin(t*3+x)>0)glow(i*640+x+1,y+2,8,k+'99')}
 }
 for(const b of workshop.belts){
  if(b.x>cam+W||b.x+b.w<cam)continue
  // Treadmills: a handrail and a screen stand at the end the runner faces.
  {const low=(b.y??F)-F,d=b.v<0?1:-1,x=d>0?b.x+b.w-8:b.x+8,r=(a,y,w,h,k)=>rect(d>0?x+a:x-a-w,y+low,w,h,k),u=Math.floor(t*8)%5;
   if(pic('treadmill-rail')){c.save();c.translate(x,low);c.scale(d,1);stamp(c,'treadmill-rail',0,0,126,216,-34,172);c.restore();for(let i=0;i<5;i++)r(-15+i*3,186-(i+u)%5*1.6,2,1+(i+u)%5*1.6,'#6affa0')}else{r(-3,186,7,58,ink);r(-2,187,5,57,'#8f94b4');r(-2,187,2,57,'#dfe4f4');r(-30,196,30,5,ink);r(-29,197,29,3,'#e8324a');r(-12,172,18,16,ink);r(-11,173,16,14,'#3a3f58');r(-9,175,12,7,'#1c4a3a');for(let i=0;i<4;i++)r(-8+i*3,180-(i+u)%5,2,1+(i+u)%5,'#6affa0')}}
  const y=b.y??F;rect(b.x-3,y-1,b.w+6,15,ink);rect(b.x,y,b.w,12,'#4a4f68');rect(b.x,y,b.w,2,'#c9ccdd')
  const belt=pic('treadmill')?'treadmill':'belt'
  if(pic(belt)){
   // Four frames, with the arrows 12 pixels apart. Mirrored when the belt runs left.
   const f=Math.floor(t*Math.abs(b.v)/3)%4
   c.save();c.beginPath();c.rect(b.x,y-1,b.w,14);c.clip();if(b.v<0){c.translate(2*b.x+b.w,0);c.scale(-1,1)}
   for(let u=0;u<b.w;u+=36)stamp(c,belt,f*36,0,36,14,b.x+u,y-1,36,14)
   c.restore();continue
  }
  for(let u=((t*b.v)%18+18)%18;u<b.w-6;u+=18){const q=Math.sign(b.v);for(let j=0;j<4;j++)rect(b.x+u+(q>0?j:4-j),y+3+j,3,1,'#ffd548'),rect(b.x+u+(q>0?j:4-j),y+9-j,3,1,'#ffd548')}
 }
 drawPaws(c,workshop,t);drawDoors(c,g,t)
}
export {roomAt}
