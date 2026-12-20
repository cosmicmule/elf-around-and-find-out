// The opening story, "The Night the Elves Walked Out". Any key skips it.
// Crops are pixels of art/concepts/house.png. Every spoken line was already recorded.
import {line} from './speech.js'
import {picture} from './picture.js'
import {paint,house,parlor,ready,drawTrees} from './route.js'
import {santa,elf,gift,cap,sack,flap} from './sprites.js'
import {stages} from './stages.js'
import {W,H} from './view.js'
import {landing,landingReady,HIT} from './landing.js'
import {stamp,pic} from './pics.js'
import {yardAlive,shopAlive,valleyAlive,roomAlive,hearthAlive,houseAlive} from './alive.js'
import {hitch} from './sleigh.js'
import {christmasSleigh,sleighReady,sleighLost} from './santas-sleigh.js'
// One place to change the lettering of captions and speech bubbles.
export const FONT='Fredoka,sans-serif'
const ink='#1d1022',wood='#7a4427',lit='#d99a55',FLOOR=290
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=u=>{u=clamp(u);return u*u*(3-2*u)}
export const figure=(c,x,y,k,fn)=>{c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);fn();c.restore()}
const cut=(c,sx,sy,sw,sh,x,y,k=1)=>{if(ready(house))c.drawImage(house,sx,sy,sw,sh,x,y,sw*k,sh*k)}
export function write(c,text,x,y,size=12,color='#fff4d2',align='center'){
 c.font='bold '+size+'px Fredoka,sans-serif';c.textAlign=align;c.fillStyle=ink;c.fillText(text,x+1,y+1);c.fillStyle=color;c.fillText(text,x,y)
}
// Breaks words into lines no wider than `most`. Set the font first.
export function wrap(c,text,most){
 const rows=['']
 for(const word of text.split(' ')){const longer=rows.at(-1)?rows.at(-1)+' '+word:word;if(rows.at(-1)&&c.measureText(longer).width>most)rows.push(word);else rows[rows.length-1]=longer}
 return rows
}
// The demands, written by hand on an old sheet of paper. `said` is how many have been shouted so far.
const written=['Four-day work week','Real cocoa','Taller stools','Hazard pay','12-hour work days','PTO','Retire at 400','No mandatory singing','An elf union rep','Dental!']
const PEN='"Bradley Hand","Segoe Print","Ink Free","Comic Sans MS",cursive'
// Manny's scroll (tools/cut-scroll.cjs), cut into the sheet and its rolled end. `open` runs from 0 to 1. Plain paper stands in while it loads.
function scroll(c,x,y,open,said,party){
 const len=open*560,sheet=pic('scroll-sheet'),roll=pic('scroll-roll'),k=.47
 if(len<2)return
 c.fillStyle='#0005';c.fillRect(x+14,y+67,len-8,4)
 c.save();c.beginPath();c.rect(x,y-2,len+1,80);c.clip()
 if(sheet)c.drawImage(sheet,x,y,1196*k,164*k);else{c.fillStyle='#f0d9a0';c.fillRect(x+10,y+19,len,49)}
 c.textAlign='left';c.font='bold 10.5px '+PEN
 // Five columns of two, as wide as their words, with even gaps.
 const label=i=>(i+1)+'. '+written[i],wide=[0,2,4,6,8].map(i=>Math.max(c.measureText(label(i)).width,c.measureText(label(i+1)).width)),room=504
 const fit=Math.min(1,(room-32)/wide.reduce((a,b)=>a+b)),gap=(room-fit*wide.reduce((a,b)=>a+b))/4
 written.forEach((s,i)=>{
  if(i>=said)return // Kevin writes each one down as it is shouted.
  const col=i>>1,left=x+46+fit*wide.slice(0,col).reduce((a,b)=>a+b,0)+gap*col,now=i===said-1&&!party,w=c.measureText(label(i)).width*fit
  c.save();c.translate(left,y+39+i%2*18);c.rotate(Math.sin(i*2.3)*.016)
  c.fillStyle=now?'#b3141f':'#3a2016';c.fillText(label(i),0,0,w)
  if(now){c.strokeStyle='#b3141f';c.lineWidth=.9;c.beginPath();c.moveTo(0,3);c.quadraticCurveTo(w/2,1.4,w,3.2);c.stroke()}
  c.restore()
 });c.restore()
 // The end still rolled up.
 const e=x+len
 c.fillStyle='#3a1a1238';c.fillRect(e-5,y+20,6,47)
 if(roll)c.drawImage(roll,e-10*k,y,82*k,164*k);else{c.fillStyle='#d9b878';c.fillRect(e,y+5,26,67)}
}
// The story's words in Codex's snowy gingerbread frame. A name before a colon sits on its own little red sign. `y` is the last line, or the top edge with `hang`.
export function caption(c,text,y=336,hang=false){
 c.save()
 const [,name,words]=/^([A-Z ]{3,12}): (.*)$/.exec(text)||[,'',text]
 c.font='bold 10px '+FONT;c.textAlign='center'
 let rows=wrap(c,words,270);if(rows.length>1)rows=wrap(c,words,Math.max(150,c.measureText(words).width/rows.length+34))
 const w=Math.round(Math.max(90,...rows.map(r=>c.measureText(r).width))+34),h=rows.length*12+28,x=Math.round(W/2-w/2),top=hang?y:Math.min(Math.round(y-h+14),H-h-4)
 if(ready(frame)){
  // Corners keep their size, and the icing between them repeats.
  const k=2/3,L=26,T=29,B=27,n=Math.max(1,Math.round((w-2*L*k)/(228*k))),mid=(w-2*L*k)/n
  c.imageSmoothingEnabled=false
  const rows3=[[0,T,0,T*k],[T,20,T*k,h-(T+B)*k],[49,B,h-B*k,B*k]]
  for(const [sy,sh,dy,dh] of rows3){
   c.drawImage(frame,0,sy,L,sh,x,top+dy,L*k,dh);c.drawImage(frame,254,sy,L,sh,x+w-L*k,top+dy,L*k,dh)
   for(let i=0;i<n;i++)c.drawImage(frame,L,sy,228,sh,x+L*k+i*mid,top+dy,mid+.2,dh)
  }
 }else{c.fillStyle=ink;c.fillRect(x,top,w,h);c.fillStyle='#2a1418';c.fillRect(x+2,top+2,w-4,h-4)}
 c.fillStyle='#fff4d2';rows.forEach((r,i)=>c.fillText(r,W/2,top+26+i*12))
 if(name){
  c.font='bold 8px '+FONT;const u=Math.ceil(c.measureText(name).width)+14,v=x+24
  c.fillStyle=ink;c.fillRect(v,top-4,u,13);c.fillStyle='#c31d33';c.fillRect(v+1,top-3,u-2,11);c.fillStyle='#f0505c';c.fillRect(v+1,top-3,u-2,1)
  c.fillStyle='#fff4d2';c.fillText(name,v+u/2,top+5)
 }
 c.restore()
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
 image.src=picture(file)
 return image
}
const frame=backdrop('ui/speech'),skyline=backdrop('skyline'),bedroom=backdrop('bedroom')
const poleArt=backdrop('pole'),shopArt=backdrop('workshop')
function plate(c,image){
 c.save()
 c.imageSmoothingEnabled=false
 c.drawImage(image,0,0,W,H)
 c.restore()
}
export function workshop(c,t){
 const {rect,glow}=paint(c)
 if(ready(shopArt)){plate(c,shopArt);shopAlive(c,t,shopArt)}
 else{
 rect(0,0,W,H,'#2a1c26')
 for(let y=0;y<150;y+=14)for(let x=-(y/14&1)*15;x<W;x+=30){rect(x+1,y+1,28,12,(x*7+y*3)%5<2?'#4a3038':'#3f2832');rect(x+1,y+1,28,1,'#6a4648')}
 cut(c,322,705,368,165,0,FLOOR-149,.905);cut(c,990,705,345,165,331,FLOOR-149,.905)
 rect(172,40,296,96,'#2c1426');for(const y of [0,136]){rect(0,y,W,11,ink);rect(0,y+1,W,9,wood);rect(0,y+1,W,2,lit)}
 rect(0,FLOOR,W,H-FLOOR,'#4a2a26');for(let j=0;j<5;j++)for(let x=-j%2*40;x<W;x+=80){rect(x+1,FLOOR+j*14,78,13,'#6e3c2c');rect(x+1,FLOOR+j*14,78,1,j?'#93563a':'#ffd27a')}
 for(const x of [166,501])glow(x,172,70+3*Math.sin(t*9+x),'#ffb04a44')
 }
 c.drawImage(chalkboard(),172,40,296,112) // The sign nobody likes, chalked on the wall under the garland.
}
// Chalk on the dark panel of the painted wall: the count, a tally and some Christmas doodles. Drawn once, 296 x 112.
let board
function chalkboard(){
 if(board)return board
 board=document.createElement('canvas');board.width=296*3;board.height=112*3
 const c=board.getContext('2d'),rnd=i=>{const s=Math.sin(i*78.2)*43758.5;return s-Math.floor(s)};c.scale(3,3);c.lineCap=c.lineJoin='round';c.textAlign='center'
 const white='#f3ecdc',red='#ff7a72',green='#7fd68c',gold='#ffd778',line=(color,w,pts)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke()}
 const HAND='Chalkduster,"Bradley Hand","Segoe Print","Comic Sans MS",cursive'
 c.save();c.translate(148,21.5);c.rotate(-.012);c.font='bold 13px '+HAND;c.fillStyle=white;c.fillText('Days without a break',0,0,190);c.restore()
 c.font='bold 27px '+HAND;c.fillStyle=red;c.fillText('364',148,49)
 line(gold,1.2,[[118,53.5],[148,52.4],[179,54]]);line(gold,.8,[[124,56],[172,55.6]])
 // Two candy canes lean towards the number.
 for(const s of [-1,1]){
  c.save();c.translate(148+s*47,52);c.scale(s,1);c.rotate(.16)
  const cane=new Path2D('M0 0 L0 -17 C0 -25 -11 -25 -11 -17');c.strokeStyle=white;c.lineWidth=4;c.stroke(cane);c.setLineDash([2.6,3.4]);c.lineCap='butt';c.strokeStyle=red;c.stroke(cane);c.restore()
 }
 // The last days, counted in fives.
 for(const [x,y,n] of [[56,33,5],[76,33,5],[56,50,5],[76,50,4],[218,33,5],[238,33,5],[218,50,5],[238,50,5]]){for(let i=0;i<Math.min(n,4);i++)line(white,1.1,[[x-6+i*3.6,y-5+rnd(x+i)],[x-6.4+i*3.6,y+5-rnd(y+i)]]);if(n>4)line(white,1.1,[[x-9,y+3],[x+8,y-3]])}
 // Snowflakes, a tree and holly in the corners.
 const flake=(x,y,r)=>{for(let i=0;i<3;i++){const a=i*Math.PI/3,u=Math.cos(a)*r,v=Math.sin(a)*r;line(white,.9,[[x-u,y-v],[x+u,y+v]]);for(const s of [-1,1]){const q=s*.62;line(white,.8,[[x+u*q+Math.cos(a+1)*r*.28*s,y+v*q+Math.sin(a+1)*r*.28*s],[x+u*q,y+v*q],[x+u*q+Math.cos(a-1)*r*.28*s,y+v*q+Math.sin(a-1)*r*.28*s]])}}}
 flake(24,28,7);flake(272,28,7);flake(37,55,4);flake(259,55,4)
 for(const [x,s] of [[18,1],[278,-1]]){line(green,1.3,[[x,46],[x-6*s,56],[x-2*s,55],[x-9*s,66],[x+9*s,66],[x+2*s,55],[x+6*s,56],[x,46]]);line(gold,1,[[x,42],[x,46]]);line(gold,1,[[x-2,44],[x+2,44]]);c.fillStyle=red;for(const [u,v] of [[0,59],[-4,63],[4,62]]){c.beginPath();c.arc(x+u,v,1,0,7);c.fill()}}
 // Chalk never covers evenly.
 c.globalCompositeOperation='destination-out';for(let i=0;i<5200;i++){c.globalAlpha=.35+rnd(i+9e3)*.5;c.fillRect(rnd(i)*296,rnd(i+3e3)*112,.3+rnd(i+6e3)*.8,.4)}
 // Dust, and old numbers rubbed out underneath.
 c.globalCompositeOperation='destination-over';for(const [x,y,r] of [[148,42,62],[70,42,36],[232,44,38]]){c.save();c.translate(x,y);c.scale(1,.34);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#e8dcd0');g.addColorStop(1,'#e8dcd000');c.globalAlpha=.1;c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()}
 c.globalAlpha=.09;c.font='bold 25px '+HAND;c.fillStyle='#f3ecdc';c.fillText('363',153,47)
 return board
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
// Santa's own sleigh, waiting on the roof. Every scene on the roof shows this one.
export function parkedSleigh(c,t,y){
 if(sleighReady()){hitch(c,104,y,212,t,false);christmasSleigh(c,104,y,212,t)}else if(sleighLost())sleigh(c,92,y,1.1)
}
export function sleigh(c,x,y,k,a=0){
 if(pic('rig')&&pic('rig-front')){
  // Codex's sleigh from the rooftop flight, without the reindeer, at a size that keeps its pixels whole. The presents sit inside.
  const s=Math.max(2,Math.round(k*1.81))/3,part=(name,sx,sy,w,h)=>stamp(c,name,sx,sy,w,h,(sx-142)*s,(sy-236)*s,w*s,h*s)
  c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a)
  part('rig',0,0,250,260);part('rig',250,180,36,80)
  for(const [u,v,q] of [[112,130,3.6],[206,134,3],[160,122,4.6]]){c.save();c.translate((u-142)*s,(v-236)*s);c.scale(q*s,q*s);gift(c,0,0);c.restore()}
  part('rig-front',0,0,250,260);part('rig-front',250,180,36,80)
  c.restore();return
 }
 c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a);c.scale(k,k);c.translate(-86,-107);c.beginPath()
 for(const [u,v] of [[0,37],[15,30],[17,14],[23,0],[54,0],[60,18],[66,11],[94,11],[103,27],[128,33],[128,59],[135,61],[160,55],[167,65],[160,77],[170,87],[167,104],[153,107],[7,107],[0,94],[17,88],[17,55],[0,45]])c.lineTo(u,v)
 c.clip();cut(c,1067,8,172,107,0,0);c.restore()
}
export function roofTop(c,t){
 const {rect,glow}=paint(c)
 if(ready(skyline)){plate(c,skyline);valleyAlive(c,t)}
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
// The voices set the pace. Each scene lists [second, recorded line], and `warp` stretches the drawing to fit: [second, drawn second].
const long=i=>line('intro/'+i)?.seconds??2
const chain=(from,ids,gap=.15)=>{let t=from;return ids.map(i=>{const at=t;t+=long(i)+gap;return [at,i]})}
const after=list=>{const [at,i]=list.at(-1);return at+long(i)}
const opening=[[.4,0]],indoors=after(opening)+.25,moan=[[indoors+.2,1]]
const mug=[[.2,2]],plop=Math.max(1.6,after(mug)-.2),single=[[plop+.25,3]],shades=after(single)+.3,enough=[[shades+.5,4]]
const MEGA=after(enough)-shades+.1 // The megaphone pops into his hand right after he asks for it.
const call=[[5.3,5]],unroll=after(call)+.1,demands=chain(unroll+.5,[6,7,8,9,10,11,12,13,14,15],.08),party=after(demands)+.1
const load=[[.6,17]],peeking=after(load)+.1
const leap=[[2.1,20]],shouted=[[Math.max(3.5,after(leap)+.1),19]]
const hush=[[.3,21]],bare=Math.max(2.9,after(hush)+.2),empty=[[bare+.2,22]]
const bonked=2.9+long(26)+.35 // The last lump of coal lands on his hat once he has had his say.
const plot={
 pole:{len:after(moan)+.6,say:[...opening,...moan],warp:[[indoors,2.9]]},
 straw:{len:shades+MEGA+1.1,say:[...mug,...single,...enough],warp:[[plop-.8,.7],[plop,1.5],[shades,3.3]]},
 walkout:{len:party+2.9,say:[...call,...demands,[party+.15,16]]},
 stow:{len:peeking+2.7,say:[...load,[peeking+.4,18]],warp:[[1.5,1.5],[peeking,2.6]]},
 roof:{len:after(shouted)+.5,say:[...leap,...shouted]},
 sleep:{len:after(empty)+.5,say:[...hush,...empty],warp:[[bare,2.9]]},
 lights:{len:4.2,say:[[.1,23],[2.5,24]]},
 home:{len:7.4,say:[]},
 fall:{len:2.9+long(26)+1.5,say:[[.05,25],[2.9,26]]}
}
function bend(id,t){
 let [a,b]=[0,0]
 for(const [u,v] of plot[id].warp||[]){if(t<u)return b+(t-a)*(v-b)/(u-a);[a,b]=[u,v]}
 return b+t-a
}
const names={kevin:'KEVIN',santa:'SANTA',pip:'PIP',squeaks:'SQUEAKS',barry:'BARRY',holly:'HOLLY',ivy:'IVY',noel:'NOEL',crew:'ELVES'},actors={pip:1,squeaks:2,holly:3,ivy:4,noel:5,barry:6}
export const scenes=[
 {id:'pole'},{id:'straw'},{id:'walkout'},{id:'stow'},{id:'roof'},{id:'sleep'},{id:'lights'},{id:'home'},{id:'fall'}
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
  if(ready(poleArt)){plate(c,poleArt);yardAlive(c,t)}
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
 },
 straw(c,t,s){
  const {rect,glow}=paint(c)
  rect(0,0,W,H,'#352029');for(let y=0;y<H;y+=24)for(let x=-(y/24&1)*26;x<W;x+=52){rect(x+1,y+1,50,22,(x*7+y*3)%5<2?'#4a3038':'#412a34');rect(x+1,y+1,50,1,'#65434a')}
  if(ready(shopArt)){plate(c,shopArt);shopAlive(c,t,shopArt);rect(0,0,W,H,'#180d2766')}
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
  }else{ // Kevin has seen enough.
   const u=t-3.3,got=u>MEGA,k=4.7+Math.min(u,MEGA)*.06,shake=got&&u<MEGA+.25?Math.sin(u*90)*4:0
   rect(0,0,W,H,'#12081c88');glow(330,150,230,'#ffc46a55')
   c.save();c.translate(330+shake,62);c.scale(-1,1)
   // Codex's bigger drawing of him: arm out, then the megaphone. Its mouth is still, so a moving one goes on top.
   const painted=stamp(c,'kevin',got?0:256,got?256:128,128,128,-66*k,-28*k,128*k,128*k)
   if(painted&&!got&&s.talk&&Math.sin(t*22)>-.2){const m=(x,y,w,h,q)=>{c.fillStyle=q;c.fillRect((x-66)*k,(y-28)*k,w*k,h*k)};m(57,58,13,7,ink);m(58,59,11,2,'#fff6ec');m(58,61,11,3,'#8c1428')}
   c.restore()
   if(!painted)figure(c,300,330,8,()=>elf(c,0,0,1,false,0,false,0,flap(s.talk)))
   const card=ease(u/.35);if(card>0){c.save();c.translate(-190*(1-card),0);rect(22,236,166,46,ink);rect(24,238,162,42,'#c31d33');rect(24,238,162,3,'#f0505c');write(c,'KEVIN',105,259,20,'#fff4d2');write(c,'HEAD TROUBLEMAKER',105,273,10,'#ffe374');c.restore()}
   rect(0,0,W,34,'#000');rect(0,H-34,W,34,'#000')
  }
 },
 walkout(c,t,s){
  const {rect}=paint(c),PARTY=plot.walkout.len-2.9,talk=s.who==='kevin'||s.who==='crew',said=demands.filter(([at])=>t>=at).length
  workshop(c,t)
  const up=ease((t-.1)/.45),kx=300,ky=FLOOR+4-Math.sin(clamp((t-.1)/.45)*Math.PI)*40-up*52,party=t>PARTY
  rect(250,FLOOR-48,104,52,ink);rect(252,FLOOR-46,100,9,'#c98343');rect(252,FLOOR-46,100,2,'#ffd27a');for(const x of [256,338])rect(x,FLOOR-37,10,39,'#8d5130')
  crew.forEach(([v,x,d],i)=>{
   const mine=actors[s.who]===v,hop=party?Math.abs(Math.sin(t*7+i))*16:mine?Math.abs(Math.sin(t*9))*9:0
   figure(c,x,FLOOR+10-hop,1.7,()=>elf(c,0,0,x<kx?1:-1,false,t+i,false,v,mine||party&&v===[1,6,3][Math.floor((t-PARTY-.15)/.48)]?flap(true):0,{bare:party}))
   if(party){const u=t-PARTY-i*.06,y=FLOOR-46-Math.max(0,220*u-95*u*u);if(u>0&&y<FLOOR-30){c.save();c.translate(x+Math.sin(u*3+i)*14,y);c.rotate(Math.sin(u*5+i));c.scale(1.7,1.7);cap(c,v,0,0);c.restore()}else if(u>0)figure(c,x,FLOOR+16,1.7,()=>cap(c,v,10,0))}
  })
  figure(c,kx,ky,2.1,()=>{elf(c,0,0,1,false,t,false,0,flap(talk));megaphone(c,talk,t)})
  // The list of demands rolls out across the floor.
  if(t>unroll){
   scroll(c,24,FLOOR-4,ease((t-unroll)/1.5),said,party)
  }
 },
 stow(c,t,s){
  const {rect}=paint(c)
  night(c,t);moon(c,96,70,.9)
  rect(0,268,W,92,'#dfe8ff');rect(0,268,W,4,'#fff');for(let i=0;i<26;i++)rect(i*31-10,284+i*17%70,26,2,'#b9c9f2')
  if(ready(poleArt)){plate(c,poleArt);yardAlive(c,t)}
  const busy=t>1.2,w=busy?Math.sin(t*26)*(Math.sin(t*3)>0?3:0):0,peek=ease((t-2.6)/.5)-ease((t-5)/.4)
  // Kevin rises out of the spare sack behind the sleigh.
  if(peek>0){c.save();c.beginPath();c.rect(0,0,W,250);c.clip();figure(c,462,290-peek*30,2.2,()=>elf(c,0,0,t<3.7?-1:1,false,0,false,0,flap(s.who==='kevin')));c.restore()}
  c.save();c.translate(456+w,308);c.scale(4.4,4.4);sack(c,0,0);c.restore()
  if(busy&&peek<.1)for(const [x,y] of [[404,232],[516,240]])write(c,'?!',x,y+Math.sin(t*9)*3,16,'#ffe374')
  if(sleighReady())christmasSleigh(c,300,312,280,t);else if(sleighLost())sleigh(c,300,312,1.5)
  const walk=ease(t/1.5),sx=50+walk*96,nod=Math.sin(t*5)*2
  figure(c,sx,318+(walk===1?nod*.4:0),2.2,()=>santa(c,0,0,walk<1?1:-1,0,walk<1,t,'blaster',flap(s.who==='santa')))
  if(walk===1)for(let i=0;i<3;i++){const u=(t*.45+i/3)%1;c.globalAlpha=1-u;write(c,i%2?'♪':'♫',sx-34-u*30+Math.sin(u*9)*7,206-u*64,20,'#ffe374')}c.globalAlpha=1
  snow(c,t,110)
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
  const shout=t>shouted[0][0]&&t<after(shouted)+.1
  const rider=()=>figure(c,land?x+124:x+(sleighLost()?54:12),y-(land?shout?Math.abs(Math.sin(t*9))*5:0:sleighLost()?44:42),land?2:1.5,()=>santa(c,0,0,1,shout?-.35:0,false,t,'blaster',flap(shout)))
  if(sleighReady()){
   // It bobs in the air, then the body dips and bounces on its springs where the runners stop.
   const down=t-1.7,bob=land?0:Math.sin(t*7)*3*Math.min(1,(1-u)*4)
   hitch(c,x,y+bob,212,t,!land)
   christmasSleigh(c,x,y+bob,212,t,{a:land?0:.16*(1-u),sway:land?Math.exp(-down*1.5):1,drop:land?Math.abs(Math.sin(down*13))*34*Math.exp(-down*4.5):0,rider:land?null:rider})
  }else{
   if(!land)rider()
   if(sleighLost())sleigh(c,x,y,1.1,land?0:.16*(1-u))
  }
  if(land)rider() // Out on the roof, shouting after them.
  if(t>1.7&&t<2.2)for(let i=0;i<16;i++){const k=(t-1.7)/.5;paint(c).rect(x-80+i*11+(i-8)*k*8,FLOOR-k*34*(i%3+1)/2+k*k*30,4,4,'#fff')}
  snow(c,t,90)
 },
 sleep(c,t){
  const {rect,glow}=paint(c)
  if(t<2.9){ // The camera drifts across the children's room.
   const k=2.2
   c.save();c.translate(-ease(t/2.3)*205,0);if(ready(bedroom)){c.drawImage(bedroom,0,0,858,360);roomAlive(c,t)}else cut(c,172,275,390,165,0,0,k)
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
   return
  }
  // Downstairs, a lovely tree with nothing under it.
  const room=pic('tree')
  if(room){
   // Codex's living room from the ending, with the lamps down. The tree and the fire keep their glow.
   const z=1+(t-2.9)*.012;c.save();c.imageSmoothingEnabled=false;c.translate(404,250);c.scale(z,z);c.translate(-404,-250);c.drawImage(room,0,0,W,H);hearthAlive(c,t)
   rect(0,0,W,H,'#0b103c73');glow(404,170,150,'#ffcf6a38');glow(66,262,90,'#ff8a3a4a')
   for(const [x,w] of [[292,50],[352,44],[414,44],[468,50]]){c.globalAlpha=.6+.4*Math.sin(t*6+x);c.strokeStyle='#ffe374';c.lineWidth=2;c.setLineDash([6,5]);c.strokeRect(x,260-(w>44?6:0),w,w>44?36:30);c.setLineDash([]);c.globalAlpha=1;write(c,'?',x+w/2,282,18,'#ffe374')}
   c.restore();return
  }
  rect(0,0,W,H,'#5b2631');for(let x=0;x<W;x+=20){rect(x,0,1,300,'#3f1a28');rect(x+1,0,1,300,'#793635')}
  for(const x of [30,434]){rect(x-4,44,184,150,ink);paint(c).piece(parlor,182,0,123,101,x,48,176,142);rect(x-10,40,196,8,wood);rect(x-10,188,196,10,wood);rect(x-10,188,196,2,lit)}
  rect(0,290,W,12,ink);rect(0,291,W,9,wood);rect(0,300,W,60,'#6e3c2c');rect(0,300,W,3,'#ffd27a');for(let x=0;x<W;x+=64)rect(x,303,1,57,'#4a2420')
  c.save();c.translate(330,302);c.scale(2.3,2.3);drawTrees(c,-300,t,[{x:0,y:0}]);c.restore()
  for(const [x,w] of [[218,62],[386,62]]){c.globalAlpha=.6+.4*Math.sin(t*6);c.strokeStyle='#ffe374';c.lineWidth=2;c.setLineDash([6,5]);c.strokeRect(x,262,w,40);c.setLineDash([]);c.globalAlpha=1;write(c,'?',x+w/2,290,20,'#ffe374')}
  rect(0,0,W,H,'#0a0f3c33');
 },
 lights(c,t){
  const {rect,glow}=paint(c)
  if(ready(house)){c.drawImage(house,0,0,W,H);houseAlive(c,t);if(sleighReady())christmasSleigh(c,440,42,86,t)} // The same sleigh as before, over the painted one.else rect(0,0,W,H,'#111a4c')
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
  if(t>2.5)write(c,'hee hee hee!',W/2,346,15,'#ffe374')
 },
 home(c,t,s){
  roofTop(c,t)
  parkedSleigh(c,t,FLOOR+6)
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
 },
 fall(c,t,s){
  // Out of the chute and into the coal (src/landing.js). The shaft before it and the plain room are drawn here.
  if(t>HIT-.8&&landingReady()){landing(c,t,{talk:s.talk,bonk:bonked});return}
  const {rect}=paint(c),y=t*900
  rect(0,0,W,H,'#1a0d18')
  for(let j=-1;j<26;j++)for(let x=170-(j&1)*15;x<470;x+=30){const a=j*15-y%30,l=Math.max(170,x),r=Math.min(470,x+28);if(r>l){rect(l,a,r-l,13,(x+j)%4?'#5a2c2e':'#6b3634');rect(l,a,r-l,1,'#8d4a42')}}
  for(const x of [150,470]){rect(x,0,20,H,ink);rect(x+3,0,14,H,'#3a1d22')}
  for(let i=0;i<22;i++)rect(180+i*53%280,(i*71-y*1.6)%H+((i*71-y*1.6)%H<0?H:0),2,26,'#ffffff44')
  c.save();c.translate(320+Math.sin(t*9)*18,168);c.rotate(Math.sin(t*7)*.45);c.scale(2.3,2.3);santa(c,0,20,1,-1,true,t,'blaster',3);c.restore()
  // Past the fireplace and all the way down the coal chute into the cellar (Manny, 2026-12-18).
  if(t>2.2){
   const u=clamp((t-2.2)/.5)
   rect(0,0,W,H,'#120e16')
   for(let i=0;i<46;i++){const x=i*14,h=30+Math.abs(Math.sin(i*1.7))*40;rect(x,H-h,13,h,i%2?'#2c2838':'#3d3650')}
   c.save();c.translate(320,H-58);c.scale(2.3,2.3);santa(c,0,20,1,-1,true,t,'blaster',3);c.restore()
   c.globalAlpha=1-u;rect(0,0,W,H,'#fff');c.globalAlpha=1
   for(let i=0;i<14;i++){const a=i*.45,r=40+u*90;c.globalAlpha=.6*(1-u*.7);rect(320+Math.cos(a)*r,H-70-Math.abs(Math.sin(a))*r*.6,10,10,'#4a4458');c.globalAlpha=1}
  }
 }
}
export class Intro{
 constructor(cue){this.cue=cue;this.i=0;this.t=0;this.fired=new Set();this.done=false}
 // Things heard or said once at a set moment of a scene.
 at(when,name,...more){const id=this.i+name+when;if(this.t>=when&&!this.fired.has(id)){this.fired.add(id);this.cue(name,...more)}}
 update(dt){
  this.t+=dt
  if(this.t>=plot[scenes[this.i].id].len){this.t-=plot[scenes[this.i].id].len;if(++this.i===scenes.length){this.i--;this.done=true;return true}}
  const {id}=scenes[this.i]
  for(const [at,i] of plot[id].say)this.at(at,'line',i)
  if(id==='pole')for(let n=0;n<8;n++)this.at(indoors+n*.5,'clank')
  if(id==='straw'){this.at(plop-.05,'boing');this.at(shades+MEGA,'clank')}
  if(id==='walkout'){this.at(.1,'dash');this.at(.6,'kevin',2);this.at(2.8,'kevin',3);this.at(unroll,'paper');this.at(party,'level')}
  if(id==='stow')for(const n of [1.3,2,peeking])this.at(n,'snow')
  if(id==='roof'){this.at(.1,'dash');this.at(1.7,'thud');for(let n=0;n<6;n++)this.at(2.2+n*.38,'boing')}
  if(id==='lights')for(let n=0;n<4;n++)this.at(.5+n*.62,'clank')
  if(id==='home'){this.at(1.5,'paper');this.at(2.2,'paper');this.at(2.9,'santa');this.at(6.1,'dash')}
  if(id==='fall'){this.at(.05,'theft');this.at(HIT,'thud');this.at(HIT+.65,'thud');this.at(bonked,'clank')}
 }
 // `s` carries who is speaking: {talk, words}.
 draw(c,s,touch=false){
  const now=scenes[this.i],left=plot[now.id].len-this.t
  c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.imageSmoothingEnabled=false
  art[now.id](c,bend(now.id,this.t),s)
  if(s.words)caption(c,(names[s.who]?names[s.who]+': ':'')+s.words,now.id==='walkout'||now.id==='pole'&&this.t>=indoors?102:8,true)
  const dark=Math.max(1-this.t/.3,1-left/.25)
  if(dark>0){c.globalAlpha=clamp(dark);c.fillStyle='#0b0718';c.fillRect(0,0,W,H);c.globalAlpha=1}
  if(!touch)write(c,'ANY KEY SKIPS',W-10,16,9,'#cbb9d8','right')
  c.restore();c.imageSmoothingEnabled=false
 }
}
