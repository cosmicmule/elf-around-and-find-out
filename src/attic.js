// The attic, one 640-wide scene after another. Codex painted art/rooms/attic-0.png to attic-8.png.
// The drawn scenes stay as loading fallbacks.
import {picture} from './picture.js'
import {paint,ready} from './route.js'
import {attic} from './levels.js'
import {W,H,CEILING} from './view.js'
import {grip} from './ropes.js'
import {shopArt} from './workshop.js'
import {keep} from './baked.js'
import {alive} from './moves.js'
import {atticMoves} from './alive-rooms.js'
const ink='#1d1022',F=244
const load=url=>{if(typeof Image==='undefined')return null;const im=new Image();im.src=picture(url);return im}
const walls=[]
export function fetchAttic(){for(let i=walls.length;i<9;i++)walls.push(load('rooms/attic-'+i));return walls}
fetchAttic.drop=()=>{walls.length=0}
const looks=[['#4b3040','#543648'],['#2c3558','#323c64'],['#54372c','#5f4034'],['#4a2f52','#54365d'],['#3c3a34','#46443c'],['#2f4644','#36504d'],['#55302f','#603837'],['#38344c','#413c58'],['#48293f','#532f48']]
// Round windows let the moon in: x across the whole attic.
const moons=[300,960,1290,2420,3060,4760]
function kit(c){
 const {rect,glow}=paint(c),box=(x,y,w,h,k,lit)=>{rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,k);if(lit)rect(x,y,w,2,lit)}
 const oval=(x,y,q,r,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,q,r,0,0,7);c.fill()}
 const disc=(x,y,r,k,lit)=>{oval(x,y,r+2,r+2,ink);oval(x,y,r,r,k);if(lit)oval(x-r*.3,y-r*.35,r*.35,r*.3,lit)}
 const write=(s,x,y,n,k)=>{c.font='bold '+n+'px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#00000066';c.fillText(s,x+1,y+1);c.fillStyle=k;c.fillText(s,x,y)}
 const line=(k,w,...p)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 const trunk=(x,w,k='#8d5130')=>{box(x,162,w,44,k,'#d9954f');rect(x,176,w,3,ink);for(const u of [x+8,x+w-14])rect(u,162,6,44,'#d9a02c');box(x+w/2-6,172,12,12,'#ffd548')}
 const crate=(x,y,s,word)=>{box(x,y,s*1.3,s,'#a9743f','#dca86a');line('#7a4a26',2,[x,y],[x+s*1.3,y+s]);if(word)write(word,x+s*.65,y+s*.62,9,'#3a1d12')}
 const web=(x,y,r,a0=0,a1=1.57)=>{c.strokeStyle='#d9ddff66';c.lineWidth=1;for(let i=0;i<5;i++){const a=a0+(a1-a0)*i/4;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.stroke()}for(let j=1;j<5;j++){c.beginPath();for(let i=0;i<5;i++){const a=a0+(a1-a0)*i/4,q=r*j/5;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.stroke()}}
 return {c,rect,glow,box,oval,disc,write,line,trunk,crate,web}
}
const scenes=[
 ({trunk,crate,box,oval,write,web,rect})=>{trunk(60,92);trunk(470,110,'#3d5a7a');crate(180,150,56,'HATS');crate(196,98,48,'MORE HATS');for(const [x,k] of [[540,'#a32036'],[566,'#2f7a4c']]){box(x,136,22,26,k,'#ffffff66');oval(x+11,134,16,5,k)}web(4,-60,90)},
 // Last summer's holiday things and a telescope at the window.
 ({c,box,oval,rect,crate,write})=>{c.save();c.translate(200,130);c.rotate(-.55);box(-10,-13,110,26,'#c98a3c','#ffe08a');box(96,-17,22,34,'#8a5a26');c.restore();for(const q of [-28,0,28]){c.save();c.translate(212,134);c.rotate(q/60);rect(-3,0,6,78,ink);rect(-2,0,4,78,'#8d5130');c.restore()}box(440,40,40,166,'#e8a05a');for(let i=0;i<8;i++)rect(440,44+i*20,40,9,'#fff0d0');oval(460,36,24,8,'#e8a05a');write('SURF',460,132,10,'#7a2532');crate(540,146,60,'SUMMER')},
 // Old toys.
 ({c,box,oval,disc,rect,trunk,write})=>{c.strokeStyle=ink;c.lineWidth=12;c.beginPath();c.arc(190,120,100,.75,2.4);c.stroke();c.strokeStyle='#c98343';c.lineWidth=8;c.stroke();oval(190,138,56,24,ink);oval(190,138,53,21,'#f0e0c8');box(228,78,24,50,'#f0e0c8');oval(252,82,22,12,ink);oval(252,82,20,10,'#f0e0c8');for(const x of [158,216])box(x,156,10,44,'#f0e0c8');for(let i=0;i<6;i++)rect(226-i*2,74+i*9,9,11,'#a8452f');box(172,112,36,12,'#a32036','#ffd548');disc(430,186,19,'#e8324a','#ffb0b0');disc(472,192,13,'#57a0c8','#fff');trunk(510,90)},
 // The wrong holidays.
 ({box,disc,rect,write,oval,crate})=>{box(90,38,200,44,'#c98343','#ffe0a0');write('WRONG HOLIDAYS',190,66,17,'#3a1d12');for(const [x,r] of [[120,28],[186,22]]){disc(x,206-r,r,'#e8822c','#ffc07a');for(const q of [-1,1])rect(x+q*r*.4-4,200-r,8,6,ink);rect(x-r*.45,214-r,r*.9,5,ink);rect(x-3,199-r*2,6,9,'#3f7a3c')}oval(400,168,30,36,ink);oval(400,168,28,34,'#f7e6f0');for(const q of [-12,12]){oval(400+q,104,9,32,ink);oval(400+q,104,7,30,'#f7e6f0');oval(400+q,106,3,22,'#ff9fc0')}disc(400,142,20,'#f7e6f0');rect(392,138,4,4,ink);rect(404,138,4,4,ink);oval(400,147,4,3,'#ff6f9c');for(let i=0;i<4;i++)disc(470+i*24,194,10,['#8fd3ff','#ffd548','#c2f0a0','#ff9fc0'][i],'#fff');crate(566,150,52,'BOO!')},
 // Clocks that all disagree.
 ({box,disc,line,rect,trunk})=>{for(const [x,y,w,h,a] of [[90,10,60,196,1],[230,50,48,156,2.6],[510,0,66,206,4.4]]){box(x,y,w,h,'#7a4427','#d99a55');disc(x+w/2,y+w*.55,w*.38,'#fff4d2');line(ink,3,[x+w/2,y+w*.55],[x+w/2+Math.cos(a)*w*.26,y+w*.55+Math.sin(a)*w*.26]);line(ink,2,[x+w/2,y+w*.55],[x+w/2+Math.cos(a*2)*w*.32,y+w*.55+Math.sin(a*2)*w*.32]);box(x+w*.25,y+w*1.2,w*.5,h-w*1.5,'#2a1620');line('#e0a43a',2,[x+w/2,y+w*1.2],[x+w/2+6,y+h-w*.6]);disc(x+w/2+6,y+h-w*.55,7,'#ffd548')}disc(390,70,52,'#8a6a3a');for(let i=0;i<12;i++){const u=i*.524;rect(390+Math.cos(u)*56-5,70+Math.sin(u)*56-5,10,10,'#8a6a3a')}disc(390,70,18,'#5c4424');trunk(350,90,'#5a4a7a')},
 // Dress-up corner, where the lamps are. Mrs. Claus has a door here.
 ({box,disc,rect,oval,crate,write})=>{for(const [x,k] of [[70,'#a32036'],[560,'#31478f']]){rect(x-3,120,6,86,ink);oval(x,206,20,5,ink);box(x-20,66,40,62,k,'#ffffff55');disc(x,50,12,'#e8d0b0')}box(420,20,80,186,'#c98a3c','#ffe08a');box(428,28,64,170,'#5f86a8','#bfe9ff');crate(232,158,46,'CAPES')},
 // The music room. Nobody is allowed to use it.
 ({box,rect,write,oval,disc,c,line})=>{box(70,110,190,96,'#4a2420','#a8632f');rect(70,146,190,14,'#fff6ec');for(let x=0;x<190;x+=12)rect(70+x,146,1,14,ink);for(let x=8;x<186;x+=12)if(x%36)rect(70+x,146,6,8,ink);box(400,140,84,66,'#8d5130','#d9954f');c.fillStyle=ink;c.beginPath();c.moveTo(440,130);c.lineTo(500,40);c.lineTo(566,78);c.lineTo(450,140);c.fill();c.fillStyle='#e0a43a';c.beginPath();c.moveTo(444,128);c.lineTo(502,46);c.lineTo(560,78);c.lineTo(450,136);c.fill();oval(532,60,36,20,'#8a5a26');box(276,10,120,62,'#f4e3bd','#fff');write('NO SINGING',336,34,14,'#a32036');write('NO HUMMING EITHER',336,52,9,'#7a2532');line('#e8324a',5,[288,64],[384,18])},
 // Yarn, and more and more cobwebs.
 ({disc,web,line,box,write})=>{const ks=['#e8324a','#57a0c8','#8fbf6a','#c27bff','#ffd548','#ff9fc0'];for(let i=0;i<13;i++){const x=60+i*44,r=14+i*7%12;disc(x,206-r,r,ks[i%6],'#ffffff55');for(let j=-1;j<2;j++)line('#00000033',2,[x-r*.7,206-r+j*6],[x+r*.7,200-r+j*8])}web(0,-70,150);web(640,-70,170,1.57,3.14);web(320,-82,120,.3,2.84);box(250,100,140,30,'#c98343');write('GRANNY’S →',320,120,14,'#3a1d12')},
 // Granny's parlour.
 ({c,rect,box,disc,web,write,glow,oval,line})=>{for(const r of [150,122,94,66,38]){c.strokeStyle='#e6e9ff55';c.lineWidth=2;c.beginPath();for(let i=0;i<=12;i++){const a=i*.5236;c[i?'lineTo':'moveTo'](320+Math.cos(a)*r*1.35,40+Math.sin(a)*r*.8)}c.stroke()}for(let i=0;i<12;i++)line('#e6e9ff55',2,[320,40],[320+Math.cos(i*.5236)*215,40+Math.sin(i*.5236)*128]);web(0,-72,170);web(640,-72,170,1.57,3.14);for(const [x,k] of [[60,'#57a0c8'],[540,'#c27bff']]){box(x,96,56,110,'#7a4427','#d99a55');for(let j=0;j<3;j++){rect(x+3,126+j*28,50,3,ink);for(let i=0;i<3;i++)disc(x+12+i*16,118+j*28,6,i%2?k:'#e8324a')}}box(236,150,168,50,'#8c2f4a','#d9688a');write('QUIET PLEASE',320,181,16,'#ffe3c0');for(const x of [150,490])glow(x,90,80,'#ffc45a55')}
]
const cache=[]
function bake(i){
 const cv=document.createElement('canvas');cv.width=1920;cv.height=(270-CEILING)*3
 const c=cv.getContext('2d');c.scale(3,3);c.translate(0,-CEILING)
 const k=kit(c),{rect,box}=k,[a,b]=looks[i]
 if(ready(walls[i])){
  c.drawImage(walls[i],0,CEILING,640,334)
  if(i===3){box(236,24,168,30,'#f7dfa4','#fff6dc');k.write('WRONG HOLIDAYS',320,44,15,'#2a0f10')}
  if(i===8){k.write('QUIET',320,-21,9,'#a32036');k.write('PLEASE',320,-12,9,'#a32036')}
 }
 else{
  // Planks, rafters and a sloping roof at both ends of the beams.
  for(let y=CEILING,n=0;y<F;y+=18,n++){rect(0,y,640,18,n%2?a:b);rect(0,y,640,1,'#00000033');for(let x=(n%3)*70;x<640;x+=210)rect(x,y,1,18,'#00000044')}
  for(const m of moons){
   const x=m-i*640;if(x<-60||x>700)continue
   k.disc(x,0,44,'#c98343');c.save();c.beginPath();c.arc(x,0,38,0,7);c.clip();if(ready(shopArt))c.drawImage(shopArt,180,200,220,220,x-38,-38,76,76);else rect(x-38,-38,76,76,'#31478f');c.restore();rect(x-2,-38,4,76,'#8d5130');rect(x-38,-2,76,4,'#8d5130')
  }
  for(let x=-10;x<640;x+=160){rect(x,CEILING,16,300,ink);rect(x+2,CEILING,12,300,'#5f3a28');rect(x+2,CEILING,3,300,'#8a5a3a');k.line(ink,14,[x+8,-10],[x+78,CEILING]);k.line('#6d4430',9,[x+8,-10],[x+78,CEILING])}
  scenes[i](k)
  rect(0,CEILING,640,16,ink);rect(0,CEILING,640,13,'#6d4430');rect(0,CEILING+10,640,2,'#a0683f')
  rect(0,206,640,38,ink);rect(0,208,640,36,'#4c3028');for(let x=0;x<640;x+=26)rect(x,208,1,36,'#2c1a1a')
 }
 rect(0,F,640,26,ink);for(let j=0;j<2;j++)for(let x=-(j%2)*50;x<640;x+=100){rect(x,F+j*13,98,12,j?'#5d3a2a':'#7a4c34');rect(x,F+j*13,98,1,'#b57a50');rect(x+4,F+4+j*13,2,2,ink);rect(x+92,F+4+j*13,2,2,ink)}
 rect(0,F,640,2,'#d39a66')
 for(const l of attic.platforms){
  if(l.crumble||l.brittle||l.x+l.w+4<i*640||l.x-4>i*640+640)continue
  const x=l.x-i*640,{y,w}=l
  box(x,y,w,8,'#a8703f','#ffd9a0');for(const u of [x+8,x+w-12]){rect(u,y+9,5,7,ink);rect(u+1,CEILING,1.5,y-CEILING,'#c9a06a')}
 }
 return cv
}
export function drawAttic(c,g,cam,t){
 const {rect,glow}=paint(c)
 fetchAttic()
 for(let i=Math.max(0,Math.floor(cam/640));i<9&&i*640<cam+W;i++){
  if(ready(shopArt)&&walls[i].complete){cache[i]??=bake(i);c.save();c.imageSmoothingEnabled=true;c.drawImage(keep(cache,i),i*640,CEILING,640,270-CEILING);if(ready(walls[i]))alive(c,cache[i],atticMoves[i],t,{k:3,x:i*640,top:CEILING,solid:attic.platforms,left:cam,right:cam+W});c.restore()}
  else rect(i*640,CEILING,640,360,looks[i][0])
 }
 // Dust drifts through the moonlight.
 for(const x of moons)if(x>cam-200&&x<cam+W+200){
  glow(x,0,70,'#9fc4ff44')
  for(let i=0;i<9;i++){const u=(t*.06+i/9)%1;c.globalAlpha=.6*Math.sin(u*3.1);rect(x-10+Math.sin(i*2+t*.5)*26+u*60,u*230,2,2,'#dfe9ff')}c.globalAlpha=1
 }
}
let dark=null
export function drawAtticDark(c,g,cam,camY){
 const p=g.player,t=g.time
 if(!dark){dark=document.createElement('canvas');dark.width=W;dark.height=H}
 const d=dark.getContext('2d'),left=Math.round(cam*3)/3,a=g.fight||g.cleared?.34:.74
 d.globalCompositeOperation='source-over';d.clearRect(0,0,W,H);d.fillStyle='rgba(7,5,24,'+a+')';d.fillRect(0,0,W,H)
 d.globalCompositeOperation='destination-out'
 const light=(x,y,r,k,core=.2)=>{
  x-=left;y-=camY;if(x<-r||x>W+r)return
  const f=d.createRadialGradient(x,y,r*core,x,y,r);f.addColorStop(0,'rgba(0,0,0,'+k+')');f.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=f;d.fillRect(x-r,y-r,r*2,r*2)
 }
 light(p.x,p.y-24,145,1,.3)
 for(const r of g.level.ropes){const q=grip(r,t),lit=g.lanterns.has(r);light(q.x,q.y-18,lit?150+4*Math.sin(t*8+r.x):46,lit?.95:.7)}
 for(const k of g.checks)light(k.x,k.y-55,k.lit?120:40,k.lit?.9:.6)
 for(const x of moons){light(x,0,95,.65);light(x+40,150,90,.3)}
 if(g.fight)light(g.fight.x,g.fight.y-35,110,.9)
 c.drawImage(dark,left,camY,W,H)
}
