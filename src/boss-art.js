import {picture} from './picture.js'
import {paint} from './route.js'
import {flap,elf} from './sprites.js'
import {megaphone} from './intro.js'
import {drawRig} from './sleigh.js'
import {drawWrap} from './ribbons.js'
import {sprite} from './cellar.js'
import {pic,stamp} from './pics.js'
let house=null
if(typeof Image!=='undefined'){house=new Image();house.src=picture('concepts/house')}
const ink='#1d1022'
// The twins and the captain are painted 96 pixels to a cell and drawn a little smaller to match Santa.
const TALL=.8
// Bosses whose painted sheets show their own ribbon and stars.
const own=b=>['king','bear','bubbles','granny','kevin'].includes(b.kind)&&!!pic(b.kind)
// Pixel ellipses built from whole rows keep the bosses as crisp as the small sprites.
function rows(rect,x,y,rx,ry,k){
 for(let j=-Math.round(ry);j<=Math.round(ry);j++){
  const w=Math.round(rx*Math.sqrt(Math.max(0,1-(j/(ry+.5))**2)));rect(Math.round(x-w),Math.round(y+j),w*2+1,1,k)
 }
}
function blob(rect,x,y,rx,ry,k,light){
 rows(rect,x,y,rx+1.5,ry+1.5,ink);rows(rect,x,y,rx,ry,k)
 if(light)rows(rect,x-rx*.3,y-ry*.4,rx*.45,ry*.35,light)
}
function box(rect,x,y,w,h,k,light){rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,k);if(light)rect(x,y,w,1,light)}
function ned(c,rect,b,t){
 const k=.78,walk=b.state==='march'?Math.floor(t*9)%2:-1,low=b.state==='squat'?6:0
 const part=(sx,sy,sw,sh,dy=0)=>c.drawImage(house,320+sx,736+sy,sw,sh,(sx-25.5)*k,(sy-124)*k+dy,sw*k,sh*k)
 c.imageSmoothingEnabled=true
 part(12,85,13,39,walk===0?-5:0);part(25,85,14,39,walk===1?-5:0)
 part(0,48,51,43,low);part(4,28,43,20,low);part(9,0,33,28,low)
 const open=b.state==='aim'||b.state==='fire'?b.state==='aim'?3+Math.min(6,b.t*12):9:flap(shouting(b,t))*2
 if(open){
  const y=-60+low
  rect(-7,y,15,open+4,ink);rect(-5,y+1,11,open,'#7c1626')
  for(let i=0;i<3;i++){rect(-5+i*4,y+1,3,2,'#fff6e0');rect(-5+i*4,y+open-1,3,2,'#fff6e0')}
  rect(-6,y+open+2,13,5,'#fff6e0');rect(-4,y+open+7,9,3,'#d9cfe0')
 }
}
function crumble(c,rect,b,t){
 const cookie='#b5672f',lit='#dc9450',ice='#fff3f6',slide=b.state==='slide',dizzy=b.state==='dizzy'
 const sway=dizzy?Math.sin(t*8)*3:b.state==='windup'?Math.sin(t*45)*2:0
 if(slide)for(let i=0;i<6;i++)rect(-26-i*7-(t*80)%7,-3-i%3*4,6,2,'#fff')
 blob(rect,-10,-7,9,7,cookie,lit);blob(rect,11,-7,9,7,cookie,lit)
 rect(-16,-8,12,2,ice);rect(5,-8,12,2,ice)
 blob(rect,-24+sway,slide?-32:-28,7,9,cookie,lit);blob(rect,24+sway,slide?-34:-30,7,9,cookie,lit)
 blob(rect,sway*.5,-25,21,16,cookie,lit)
 rows(rect,sway*.5,-21,14,11,'#fffaf0');rect(-9+sway*.5,-33,18,4,'#fffaf0')
 for(const [y,k] of [[-27,'#ff4f7b'],[-19,'#51d6c0']])box(rect,-1+sway*.5,y,3,3,k)
 blob(rect,sway,-49,17,13,cookie,lit)
 for(let i=0;i<7;i++)rect(-13+i*4+sway,-39+(i%2),3,2,ice)
 if(dizzy){for(const x of [-7,5]){rect(x+sway,-53,5,1,ink);rect(x+2+sway,-55,1,5,ink)}}
 else{
  for(const x of [-6,6]){rows(rect,x+sway,-51,3,3,'#fff');rect(x+sway+(x>0?0:-1),-51,3,3,ink)}
  rect(-11+sway,-57,7,2,ink);rect(5+sway,-57,7,2,ink)
 }
 rect(-8+sway,-45,17,3,ice);rect(-10+sway,-43,4,3,ice);rect(7+sway,-43,4,3,ice);rect(-4+sway,-41,9,(dizzy?2:3)+flap(shouting(b,t))*2,ink)
 box(rect,-11+sway,-67,23,7,'#fffaf0','#fff');blob(rect,-7+sway,-73,7,6,'#f0e4ea','#fff');blob(rect,8+sway,-73,7,6,'#f0e4ea','#fff');blob(rect,sway,-76,8,7,'#fffaf0','#fff')
 box(rect,27+sway,-52,3,20,'#a8632f');blob(rect,28+sway,-56,5,5,'#e0b070','#ffe2ac')
}
function sooty(c,rect,b,t){
 const stuck=b.state==='stuck',y=stuck?-14:-23,k='#34283d',lit='#5b4a68',shake=b.state==='hunt'?Math.sin(t*40)*2:0
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+t*.8,r=stuck?18:16
  blob(rect,Math.cos(a)*r*1.15+shake,y+Math.sin(a)*r*.75,9+Math.sin(t*5+i)*1.5,8,k,lit)
 }
 rows(rect,shake,y,21,15,k)
 for(let i=0;i<5;i++)rect(-9+i*4+shake,y-27-(i%2)*3,2,9,i%2?'#c98343':'#e0a050')
 box(rect,-11+shake,y-20,22,4,'#8d3434','#d9534a')
 for(const x of [-8,8]){
  if(stuck){rect(x-3,y-3,7,2,'#ffb13d');continue}
  rows(rect,x+shake,y-3,5,5,'#ffcf4a');rows(rect,x+shake+b.dx,y-2,2,3,ink);rect(x-5+shake,y-9+(x<0?0:1),10,3,k)
 }
 const m=b.state==='drift'&&b.shots&&b.t%1<.25?7:3+flap(shouting(b,t))*2
 rect(-7+shake,y+6,15,m+1,ink);rect(-5+shake,y+7,11,m-1,'#ff6a2a')
 for(let i=0;i<7;i++){const f=(t*.9+i/7)%1;c.globalAlpha=1-f;rect(Math.sin(i*9+t)*24,y-20-f*26,3,3,i%2?'#6d5c78':'#ff9b3d')}
 c.globalAlpha=1
}
// Coal Cole: a grumpy lump of coal in a miner's helmet, with a shovel. Codex's sheet has one row per pose, four frames each.
const COLE=['ready','throw','dive','burrow','pop','dizzy','tied','shout']
// The Wind-Up Bear: tin plush with a drum major's hat, cymbals and a big brass key in his back. Placeholder until Codex draws him.
// Codex's bear.png faces right. Rows: 0 march, 1 cymbals, 2 throwing a box, 3 winding up and spinning, 4 run down, 5 angry march, 6 shouting and tied.
function bearFrame(b,t){
 if(b.tied)return [6,2+Math.floor(t*4)%2]
 if(b.state==='clang')return [1,b.t<.7?Math.min(1,Math.floor(b.t/.35)):b.t<1.1?2+Math.floor(t*12)%2:4+Math.floor(t*4)%2]
 if(b.state==='boxes'){
  // The box leaves his paws on the last frame, when the bolt appears.
  const n=b.angry?4:2,k=b.t-.4-b.shots*.4
  return [2,b.shots>=n?3:b.shots&&k<-.28?3:k<-.2?0:k<-.1?1:2]
 }
 if(b.state==='spin')return b.t<.8?[3,Math.floor(t*10)%2]:[3,2+Math.floor(t*14)%4]
 if(b.state==='rundown')return [4,Math.floor(t*3)%4]
 if(shouting(b,t)&&b.state!=='ready')return [6,Math.floor(t*6)%2]
 return [b.angry?5:0,Math.floor(t*(b.angry?11:8))%6]
}
function bear(c,rect,b,t){
 if(pic('bear')){
  const [row,f]=bearFrame(b,t)
  c.save();if(b.state==='spin'&&!b.tied)b.t<.8?c.translate(Math.round(Math.sin(t*55)*2),0):Math.floor(t*9)%2&&c.scale(-1,1)
  stamp(c,'bear',f*96,row*96,96,96,-48,-90,96,96);c.restore();return
 }
 const fur='#b5783c',lit='#dca060',cream='#f0cf98',down=b.state==='rundown',spin=b.state==='spin'&&b.t>.8,clang=b.state==='clang'
 const step=b.state==='ready'?Math.floor(t*6)%2:0,sway=down?Math.sin(t*3)*1.5:b.state==='spin'&&!spin?Math.sin(t*55)*2:0
 if(spin){
  // A whirl of fur, brass and ribbon.
  for(let j=0;j<9;j++){const y=-6-j*8,w=15+8*Math.sin(j*.9+1)+3*Math.sin(t*30+j);rows(rect,Math.sin(t*26+j*1.3)*4,y,w+2,5,ink);rows(rect,Math.sin(t*26+j*1.3)*4,y,w,4,[fur,lit,'#e8324a','#ffd548'][(j+Math.floor(t*18))%4])}
  for(const q of [-1,1])rect(q*(24+4*Math.sin(t*40))-3,-40,6,14,'#ffd548');return
 }
 c.translate(sway,down?5:0)
 // Key: turns while he runs, stops when the spring is done.
 c.save();c.translate(22,-34);rect(-4,-3,12,6,ink);rect(-4,-2,12,4,'#c98a34');const k=down?.25:Math.cos(t*(b.angry?9:6))
 const h=Math.max(2,Math.abs(k)*13);rect(7,-h-1,9,h*2+2,ink);rect(8,-h,7,h*2,k>0?'#ffd548':'#d9a02c');if(h>6){rect(10,-h+3,3,h-5,ink);rect(10,2,3,h-5,ink)};c.restore()
 for(const q of [-1,1])blob(rect,q*11,-5-(step&&q<0||!step&&q>0&&b.state==='ready'?3:0),9,6,fur,lit)
 blob(rect,0,-26,21,19,fur,lit);rows(rect,-3,-23,12,12,cream)
 rect(-8,-30,3,3,ink);rect(-7,-21,3,3,ink)
 const hy=-56+(down?9:0)
 for(const q of [-1,1]){blob(rect,q*14,hy-11,6,6,fur);rows(rect,q*14,hy-11,3,3,cream)}
 blob(rect,0,hy,17,14,fur,lit);rows(rect,-6,hy+5,9,6,cream);rect(-10,hy+1,7,4,ink);rect(-9,hy+1,2,1,'#fff')
 if(down){rect(-12,hy-5,6,2,ink);rect(0,hy-5,6,2,ink)}else{rect(-11,hy-7,4,5,ink);rect(1,hy-7,4,5,ink);rect(-11,hy-7,2,2,b.angry?'#ff4a56':'#fff');rect(1,hy-7,2,2,b.angry?'#ff4a56':'#fff')}
 const open=flap(shouting(b,t))*2+(clang?3:0);rect(-9,hy+8,8,2+open,'#7c1626')
 // Bow tie and drum major's hat.
 rect(-10,-41+(down?4:0),20,7,ink);rect(-9,-40+(down?4:0),7,5,'#e8324a');rect(2,-40+(down?4:0),7,5,'#e8324a');rect(-2,-40+(down?4:0),4,5,'#ffd548')
 box(rect,-9,hy-29,18,16,'#a32036','#ff8a8a');rect(-9,hy-17,18,4,'#ffd548');rect(-3,hy-27,6,6,'#ffd548');rect(-2,hy-37,4,8,'#fff6ec')
 // Cymbals swing apart, then crash.
 const far=down?4:clang?b.t<.7?24*Math.min(1,b.t*2.5):3:13+Math.sin(t*9)*2,y=down?-16:-36
 for(const q of [-1,1]){const x=-12+q*far;rect(Math.min(x,q*16),y+4,Math.abs(x-q*16),6,ink);rect(Math.min(x,q*16),y+5,Math.abs(x-q*16),4,fur);blob(rect,x,y+6,4,11,'#ffd548','#fff3b0')}
 if(clang&&b.t>.7&&b.t<1)for(let i=0;i<8;i++){const a=i*.785;rect(-12+Math.cos(a)*(20+b.t*9),y+6+Math.sin(a)*(20+b.t*9),4,4,'#fff3b0')}
}
// The Banister Twins: two lanky elves in matching stockings, one red and one green. Codex painted twins.png, facing left.
// Rows: 0 idle, 1 throw a tag, 2 wobble, 3 slide, 4 dizzy, 5 tied, then the same six for the green twin.
function twinFrame(q,t,b){
 if(b.tied)return [5,Math.floor(t*4)%2]
 if(b.state==='dizzy')return [4,Math.floor(t*5)%4]
 if(b.state==='tags'&&b.who===q){
  // The tag leaves the hand on frame 2, when the bolt appears.
  const gap=b.angry?.38:.5,k=b.t-.5-b.shots*gap
  return [1,b.shots&&k<-gap+.16?b.t<.5?0:3:k<-.2?0:k<-.08?1:2]
 }
 if(q.d>4)return [3,Math.floor(t*10)%4]
 if(b.state==='cross'||b.state==='slide'&&b.who===q)return [2,Math.floor(t*9)%2]
 return [0,Math.floor(t*5+(q.side>0?2:0))%4]
}
function twinElf(c,rect,q,t,b){
 if(pic('twins')){
  const [row,f]=twinFrame(q,t,b)
  c.save();c.translate(Math.round(q.x),Math.round(q.y));if(q.face>0)c.scale(-1,1)
  stamp(c,'twins',f*96,(row+(q.side<0?0:6))*96,96,96,-48*TALL,-90*TALL,96*TALL,96*TALL);c.restore();return
 }
 const red=q.side<0,coat=red?'#d6213d':'#1f8a5a',lit=red?'#ff7a84':'#5fd09a',dizzy=b.state==='dizzy',ride=(b.state==='slide'||b.state==='cross')&&q.d>4,tell=(b.state==='cross'||b.state==='slide'&&b.who===q)&&!ride
 c.save();c.translate(Math.round(q.x+(tell?Math.sin(t*50)*1.5:0)),Math.round(q.y));if(q.face>0)c.scale(-1,1)
 if(ride)c.rotate(-.35);if(dizzy)c.rotate(Math.sin(t*6)*.1)
 // Striped legs stick out in front while sliding.
 for(const s of [0,1]){if(ride||dizzy){for(let i=0;i<5;i++){rect(-6-i*4,-10+s*6,5,5,ink);rect(-6-i*4,-9+s*6,4,3,i%2?'#fff6ec':coat)}rect(-29,-13+s*6,6,8,ink);rect(-28,-12+s*6,4,6,'#ffd548')}
  else{for(let i=0;i<5;i++){rect(-6+s*7,-20+i*4,6,5,ink);rect(-5+s*7,-20+i*4,4,4,i%2?'#fff6ec':coat)}rect(-10+s*7,-4,10,5,ink);rect(-9+s*7,-3,8,3,'#ffd548')}}
 const y=ride||dizzy?8:0
 c.translate(0,y)
 box(rect,-8,-38,16,19,coat,lit);rect(-8,-25,16,3,ink);rect(-2,-26,4,5,'#ffd548');rect(-1,-38,2,12,'#fff6ec')
 const wave=b.state==='tags'&&b.who===q?Math.sin(t*14)*5:0
 box(rect,-16,-37-wave,8,4,coat);rect(-19,-38-wave,4,5,'#f3c79a');box(rect,8,-36,6,10,coat);rect(9,-26,4,4,'#f3c79a')
 blob(rect,0,-46,9,8,'#f3c79a','#ffe0b8');rect(8,-48,7,3,ink);rect(8,-47,6,2,'#f3c79a')
 if(dizzy){for(const x of [-6,0]){rect(x,-48,1,3,ink);rect(x+2,-48,1,3,ink);rect(x+1,-47,1,1,ink)}}else{rect(-6,-49,3,4,ink);rect(0,-49,3,4,ink);rect(-6,-49,1,1,'#fff');rect(0,-49,1,1,'#fff')}
 rect(-4,-42,6,ride||flap(shouting(b,t))?4:1,'#7c1626')
 for(let i=0;i<7;i++){rect(-9+i+3*(i>4),-55-i*3,18-i*2.4,4,ink);rect(-8+i+3*(i>4),-54-i*3,16-i*2.4,3,coat)}rect(-10,-54,20,4,'#fff6ec');blob(rect,4,-76,3,3,'#ffd548')
 c.restore()
}
// Captain Bubbles: an elf with a beard of foam, a shower cap and a scrubbing brush for a sword. Codex painted bubbles.png.
// Rows: 0 standing, 1 floating, 2 falling, 3 dizzy, 4 down the plughole, 6 tied, 7 snorkel. Row 5 is empty, see duck-ride.png.
function bubblesFrame(b,t){
 if(b.tied)return [6,Math.floor(t*4)%2]
 if(b.state==='float')return [1,Math.floor(t*5)%4]
 if(b.state==='fall'||b.state==='enter')return [2,Math.floor(t*8)%2]
 if(b.state==='dizzy')return [3,Math.floor(t*5)%4]
 if(b.state==='drain')return [4,Math.min(5,Math.floor((b.sink||0)*6))]
 return [0,Math.floor(t*5)%4]
}
function bubbles(c,rect,b,t){
 const dizzy=b.state==='dizzy',duck=b.state==='slide'||b.state==='windup'
 const oval=(x,y,q,r,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,q,r,0,0,7);c.fill()}
 if(b.state==='geyser'){
  // Only the snorkel and the top of the shower cap show.
  for(let i=0;i<3;i++){const u=(t*1.4+i/3)%1;c.globalAlpha=1-u;oval(0,-1,10+u*16,2+u*2,'#eafaff')}
  c.globalAlpha=1
  if(stamp(c,'bubbles',Math.floor(t*4)%2*96,7*96,96,96,-48*TALL,-90*TALL,96*TALL,96*TALL)){rect(-18,0,36,2,'#ffd27a');rect(-18,2,36,7,'#a8642f');return}
  oval(0,-2,13,8,ink);oval(0,-2,11.5,6.5,'#ff8fb6');oval(-3,-5,5,2,'#ffd9e6');rect(8,-22,5,21,ink);rect(9,-21,3,20,'#ffd548');rect(8,-24,10,5,ink);rect(9,-23,8,3,'#e8324a');rect(-18,0,36,2,'#ffd27a');rect(-18,2,36,7,'#a8642f');return
 }
 const painted=pic('bubbles')&&pic('duck-ride')
 // Sliding into the plughole, or out of it. Nothing shows below the floor.
 if(b.sink>0&&!(painted&&b.state==='drain')){c.beginPath();c.rect(-70,-140,140,141);c.clip();c.translate(Math.sin(t*22)*3,b.sink*84)}
 if(painted){
  if(duck)stamp(c,'duck-ride',Math.floor(t*8)%4*144,0,144,96,-72*TALL+(b.state==='windup'?Math.sin(t*50)*1.5:0),-93*TALL,144*TALL,96*TALL)
  else{const [row,f]=bubblesFrame(b,t);stamp(c,'bubbles',f*96,row*96,96,96,-48*TALL,-90*TALL,96*TALL,96*TALL)}
 }else{
 if(duck){
  oval(2,-14,36,17,ink);oval(2,-14,33,14,'#ffcf33');oval(8,-18,20,6,'#ffe98a');oval(-27,-36,15,15,ink);oval(-27,-36,12.5,12.5,'#ffcf33');rect(-47,-37,12,8,ink);rect(-46,-36,11,5,'#ff8a2e');rect(-32,-41,5,6,ink);rect(-32,-41,2,2,'#fff')
  c.translate(6,-20);if(b.state==='windup')c.translate(Math.sin(t*50)*1.5,0)
 }
 if(dizzy)c.rotate(Math.sin(t*6)*.08)
 if(!duck){box(rect,-11,-9,9,9,'#8d5130');box(rect,3,-9,9,9,'#8d5130')}
 box(rect,-14,-32,28,23,'#24508f','#7fb2ff');rect(-2,-31,4,21,'#fff4d2');for(const y of [-28,-21,-14])rect(-7,y,3,3,'#ffd548'),rect(5,y,3,3,'#ffd548');box(rect,-17,-33,8,5,'#ffd548');box(rect,9,-33,8,5,'#ffd548')
 const sway=dizzy?0:Math.sin(t*5)*3
 box(rect,-23,-30+sway,9,6,'#24508f');box(rect,-27,-30+sway,6,6,'#f3c79a');rect(-29,-52+sway,5,24,ink);rect(-28,-51+sway,3,22,'#c98343');box(rect,-34,-58+sway,14,7,'#c98343','#ffd27a');rect(-34,-51+sway,14,4,'#fff6ec')
 box(rect,14,-29,7,12,'#24508f')
 blob(rect,0,-45,13,11,'#f3c79a','#ffe0b8');rect(11,-48,9,4,ink);rect(11,-47,8,3,'#f3c79a')
 // The foam beard never stops fizzing.
 for(const [x,y,r] of [[-9,-36,6],[0,-33,7],[8,-36,6],[-4,-29,5],[4,-27,4],[-12,-41,4],[11,-41,4]]){oval(x,y,r+1.5+Math.sin(t*4+x)*.6,r+1.5,'#8fb6e0');oval(x,y-.5,r+Math.sin(t*4+x)*.6,r,'#fff')}
 rect(-6,-40,9,flap(shouting(b,t))||duck?4:2,'#7c1626')
 if(dizzy)for(const x of [-8,1]){rect(x,-50,1,4,ink);rect(x+3,-50,1,4,ink);rect(x+1,-49,2,2,ink)}else{rect(-9,-50,4,5,ink);rect(-8,-50,1,2,'#fff');rect(-1,-51,9,8,ink);rect(-9,-53,20,2,ink)}
 oval(0,-57,17,9,ink);oval(0,-57,15.5,7.5,'#ff8fb6');oval(-4,-60,6,2.5,'#ffd9e6');rect(-17,-54,34,4,ink);rect(-16,-53,32,2,'#fff');for(const x of [-9,1,10])oval(x,-57,1.8,1.8,'#fff')
 }
 if(b.state==='float'){
  const k=b.shield/b.full,q=40+Math.sin(t*3)+(b.wobble?Math.sin(t*60)*3:0)
  oval(0,-30,q,q,'rgba(150,225,255,.22)');c.lineWidth=2.5;c.strokeStyle=k>.5?'#d8f6ff':k>.25?'#ffd9a0':'#ff9a9a';c.beginPath();c.ellipse(0,-30,q,q,0,0,7);c.stroke();oval(-16,-48,9,5,'#ffffffaa');oval(18,-12,4,3,'#ffffff88')
  c.lineWidth=1.5;c.strokeStyle='#fff';for(let i=0;i<b.full-b.shield;i++){const w=i*2.1;c.beginPath();c.moveTo(Math.cos(w)*q,-30+Math.sin(w)*q);c.lineTo(Math.cos(w+.2)*q*.75,-30+Math.sin(w+.2)*q*.75);c.lineTo(Math.cos(w-.1)*q*.6,-30+Math.sin(w-.1)*q*.6);c.stroke()}
 }
}
function coleFrame(b,t){
 const loop=n=>Math.floor(t*n)%4,once=len=>Math.min(3,Math.floor(b.t/len*4))
 if(b.tied)return ['tied',loop(5)]
 if(b.state==='throw')return ['throw',b.t<.35?Math.min(1,Math.floor(b.t/.18)):Math.floor((b.t-.35)/.3*4+2)%4]
 if(b.state==='dive')return ['dive',once(.5)]
 if(b.state==='pop')return ['pop',once(.3)]
 if(b.state==='burrow'||b.state==='dizzy')return [b.state,loop(8)]
 return [shouting(b,t)?'shout':'ready',loop(6)]
}
function cole(c,rect,b,t){
 const sheet=sprite('cole')
 if(sheet){
  const [pose,f]=coleFrame(b,t)
  c.save();c.imageSmoothingEnabled=false;c.drawImage(sheet,f*192,COLE.indexOf(pose)*160,192,160,-48,-77,96,80);c.restore()
  return
 }
 const sink=(b.sink||0)*b.h,hop=b.state==='throw'&&b.shots?Math.abs(Math.sin(t*10))*2:0
 c.save();c.beginPath();c.rect(-60,-120,120,120);c.clip();c.translate(0,sink-hop)
 for(const x of [-8,4])box(rect,x,-9,6,9,'#2b2433','#4a4058')
 rows(rect,0,-30,19,22,ink);rows(rect,0,-30,17,20,'#2c2838')
 for(const [x,y] of [[-9,-40],[6,-22],[-4,-18],[10,-36],[-12,-26]])rect(x,y,3,2,'#6d6684')
 rows(rect,-6,-38,6,5,'#4a4458')
 // Helmet and lamp.
 rows(rect,0,-50,15,7,ink);rows(rect,0,-50,13,6,'#e0a43a');rect(-16,-47,32,3,'#b8792a');box(rect,-4,-58,8,6,'#fff3a0','#ffffff')
 // Ember eyes, a scowl and a moustache of soot.
 const dizzy=b.state==='dizzy'
 for(const x of [-7,5]){if(dizzy){rect(x,-35,5,1,'#ffb13d');rect(x+2,-37,1,5,'#ffb13d')}else{rect(x,-37,5,4,'#ff9b3d');rect(x+1,-36,2,2,'#ffe374')}rect(x-1,-40,7,2,'#141018')}
 const m=2+flap(shouting(b,t))*2
 rect(-8,-27,16,3,'#141018');rect(-4,-24,8,m,ink);rect(-3,-23,6,Math.max(1,m-1),'#ff6a2a')
 // Shovel.
 box(rect,17,-44,3,30,'#a8632f');box(rect,13,-16,11,8,'#8d93a8','#c0c4d6')
 c.restore()
 // The coal pile he hides in.
 if(b.sink>0){for(let i=0;i<9;i++){const x=-24+i*6,h=6+Math.abs(Math.sin(i*1.7))*8+b.sink*6;rect(x,-h,7,h,ink);rect(x+1,-h+1,5,h-1,i%2?'#2c2838':'#3d3650')}}
 if(b.state==='burrow')for(let i=0;i<4;i++)rect(-16+i*10,-14-((t*30+i*7)%10),3,3,'#4a4458')
}
// The Pillow King: a very round elf in pyjamas, and a cardboard crown. Codex painted king.png.
// Rows: 0 throw, 1 crouch, 2 belly flop, 3 nap, 4 feathers, 5 tied. The code drawing below is the loading fallback.
function kingFrame(b,t){
 if(b.tied)return [5,Math.floor(t*4)%2]
 if(b.state==='toss'){
  // The pillow leaves his hands on frame 3, when the bolt appears.
  const gap=b.angry?.36:.48
  if(b.t<.5)return [0,Math.min(2,Math.floor(b.t/.17))]
  const k=(b.t-.5)%gap/gap,left=b.shots<(b.angry?6:4)
  return [0,k<.35||!left?3:Math.min(2,Math.floor((k-.35)/.22))]
 }
 if(b.state==='crouch')return [1,b.t<.12?0:1]
 if(b.state==='leap')return [2,Math.floor(t*7)%2]
 if(b.state==='nap')return [3,Math.floor(t*4)%4]
 if(b.state==='storm')return [4,Math.floor(t*9)%4]
 return [1,0]
}
function king(c,rect,b,t){
 if(pic('king')){const [row,f]=kingFrame(b,t);stamp(c,'king',f*128,row*128,128,128,-128/3,-80,256/3,256/3);return}
 const oval=(x,y,q,r,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,q,r,0,0,7);c.fill()}
 const pillow=(x,y,w,k='#fff')=>{oval(x,y,w+2,9,ink);oval(x,y,w,7,k);oval(x-w*.3,y-2,w*.4,2.5,'#ffffffaa');oval(x,y+4,w*.8,2,'#b9c6e455')}
 const nap=b.state==='nap'||b.tied,air=b.state==='leap',low=b.state==='crouch'?7+Math.sin(t*40):nap?5+Math.sin(t*2.4)*1.5:0
 if(air)c.rotate(-.22)
 if(!air){pillow(-16,-6,17,'#bfe0ff');pillow(16,-6,17,'#ffd0de');pillow(0,-13,20)}
 c.translate(0,low-(air?0:8))
 // The quilt cape.
 const flare=air?10:b.state==='storm'?Math.sin(t*18)*7:0
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){const x=-2+i*5+j*(.7+flare*.12),y=-46+j*7;rect(x,y,7,8,ink);rect(x+1,y+1,5,6,(i+j)%2?'#6a3b86':'#ffd548')}
 oval(0,-25,21,20,ink);oval(0,-25,19,18,'#6fb3e8');oval(-5,-30,9,8,'#a5d6ff')
 for(const [x,y] of [[-11,-24],[2,-33],[7,-18],[-4,-14]]){rect(x-1,y-3,2,7,'#fff6a8');rect(x-3,y-1,6,2,'#fff6a8')}
 for(const x of [-13,5]){box(rect,x,-9,10,8,'#6fb3e8','#a5d6ff');oval(x+4,0,8,4.5,ink);oval(x+4,0,6.5,3.2,'#ff8fb6')}
 const wave=b.state==='toss'?Math.sin(t*13)*6:b.state==='storm'?Math.sin(t*18)*8:0
 oval(-20,-30-wave,6,6,ink);oval(-20,-30-wave,4.6,4.6,'#f3c79a');oval(18,-26+wave*.5,6,6,ink);oval(18,-26+wave*.5,4.6,4.6,'#f3c79a')
 if(b.state==='toss')pillow(-24,-40-wave,10)
 // Head, ears, crown and a very sleepy moustache.
 c.translate(0,nap?3:0)
 rect(11,-53,11,4,ink);rect(11,-52,10,3,'#f3c79a');oval(0,-51,14,12,ink);oval(0,-51,12.5,10.5,'#f3c79a');oval(-7,-47,3,2,'#f09a8a');oval(6,-47,3,2,'#f09a8a')
 if(nap)for(const x of [-8,1]){rect(x,-53,6,1,ink);rect(x+1,-52,4,1,ink)}
 else for(const x of [-8,1]){rect(x,-56,5,6,ink);rect(x+1,-55,3,4,'#fff');rect(x+1,-53,2,2,ink);rect(x-1,-58,7,2,ink)}
 oval(-5,-44,6,3,'#fff');oval(5,-44,6,3,'#fff');oval(0,-41,nap?4+Math.sin(t*2.4)*1.5:flap(shouting(b,t))||air?4:2,nap?3:flap(shouting(b,t))||air?3.5:1.2,'#7c1626')
 rect(-12,-67,25,9,ink);rect(-11,-66,23,7,'#ffcf33');for(const x of [-11,-2,7]){rect(x-1,-73,6,8,ink);rect(x,-72,4,8,'#ffcf33');rect(x+1,-71,2,2,'#e8324a')}rect(-11,-66,23,2,'#fff3a0')
 if(b.state==='nap'){const q=3+3*Math.abs(Math.sin(t*2.4));oval(-11,-42,q+1,q+1,'#8fd3ff');oval(-11,-42,q,q,'#e4f7ff')}
}
// Granny Cobweb: a tiny old elf with a bun full of needles, a shawl and eight-legged slippers. Codex painted granny.png.
// Rows: 0 knitting, 1 spitting a web, 2 climbing, 3 swinging, 4 tangled, 5 hands over her ears, 6 tied.
function grannyFrame(b,t){
 if(b.tied)return [6,Math.floor(t*4)%2]
 if(b.state==='webs'){
  // The web flies on the last frame, when the bolt appears.
  const k=b.t-.45-b.shots*.6,done=b.shots>=(b.angry?3:2)
  return [1,b.shots&&(done||k<-.42)?k<-.42?2:0:k<-.15?0:1]
 }
 if(b.state==='climb'||b.state==='enter')return [2,Math.floor(t*6)%2]
 if(b.state==='swing')return [3,Math.floor(t*4)%2]
 if(b.state==='dizzy')return b.deaf?[5,Math.floor(t*7)%2]:[4,Math.floor(t*5)%4]
 return [0,Math.floor(t*7)%4]
}
// Kevin's rows: 0 running, 1 throwing a sheet, 2 megaphone, 3 riding, 4 dizzy, 5 tied.
function kevinFrame(b,t){
 if(b.tied)return [5,Math.floor(t*4)%2]
 if(b.state==='joyride')return [3,Math.floor(t*6)%2]
 if(b.state==='dizzy')return [4,Math.floor(t*5)%4]
 if(b.state==='cards'||b.state==='borrow'){
  // The sheet leaves his hand on the last frame, when the bolt appears.
  const gap=b.state==='borrow'?9:b.angry?.55:.7,k=b.state==='borrow'?b.t-.75-(b.shots>1?gap:0):b.t-.45-b.shots*gap
  return [1,(b.state==='borrow'?b.shots>1:b.shots)&&k<-gap+.25?2:k<-.15?0:1]
 }
 if(b.state==='shout'||b.line||shouting(b,t))return [2,Math.floor(t*8)%3]
 return [0,(b.state==='ready'||b.state==='board')&&!(b.hop>0)?Math.floor(t*9)%4:0]
}
// Painted sheets with 128-pixel cells are drawn at two thirds, with the feet on row 120.
const actor=(c,name,[row,f])=>stamp(c,name,f*128,row*128,128,128,-128/3,-80,256/3,256/3)
function granny(c,rect,b,t){
 if(pic('granny')){actor(c,'granny',grannyFrame(b,t));return}
 const oval=(x,y,q,r,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,q,r,0,0,7);c.fill()}
 const dizzy=b.state==='dizzy'||b.tied,swing=b.state==='swing',knit=b.state==='knit'?Math.sin(t*16)*3:0
 if(swing)c.rotate(-.3)
 if(dizzy)c.rotate(Math.sin(t*9)*.08)
 for(const x of [-9,8]){oval(x,-3,8,5,ink);oval(x,-3,6.5,3.6,'#6a3b86');for(const q of [-5,0,5])rect(x+q-.5,-9,1.5,4,ink)}
 c.fillStyle=ink;c.beginPath();c.moveTo(-11,-38);c.lineTo(-20,-4);c.lineTo(20,-4);c.lineTo(11,-38);c.fill();c.fillStyle='#57406f';c.beginPath();c.moveTo(-10,-37);c.lineTo(-18,-6);c.lineTo(18,-6);c.lineTo(10,-37);c.fill()
 for(let i=0;i<5;i++)rect(-16+i*7,-9,5,3,'#b9a1d8')
 // A knitted shawl with a web pattern.
 c.fillStyle=ink;c.beginPath();c.moveTo(-18,-34);c.lineTo(0,-14);c.lineTo(18,-34);c.lineTo(0,-42);c.fill();c.fillStyle='#c9cfe8';c.beginPath();c.moveTo(-15,-33);c.lineTo(0,-17);c.lineTo(15,-33);c.lineTo(0,-40);c.fill()
 c.strokeStyle='#7f88b5';c.lineWidth=1;c.beginPath();for(const x of [-12,-6,0,6,12]){c.moveTo(0,-40);c.lineTo(x,-20-Math.abs(x))}c.stroke()
 for(const q of [-1,1]){const y=dizzy&&b.deaf?-44:-27+knit*q;oval(q*15,y,5.5,5.5,ink);oval(q*15,y,4,4,'#f3c79a')}
 if(!dizzy){c.save();c.translate(-15,-28-knit);c.rotate(-.5);rect(-1,-16,3,20,ink);rect(0,-15,1.5,18,'#ffe08a');c.restore();c.save();c.translate(-8,-28+knit);c.rotate(.4);rect(-1,-16,3,20,ink);rect(0,-15,1.5,18,'#ffe08a');c.restore()}
 rect(9,-48,12,4,ink);rect(9,-47,10,3,'#f3c79a');oval(0,-46,12.5,11,ink);oval(0,-46,11,9.5,'#f3c79a');oval(0,-52,11.5,6,ink);oval(0,-53,10.5,5,'#e4e7f5')
 oval(3,-61,8,7,ink);oval(3,-61,6.5,5.6,'#e4e7f5');c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.moveTo(-5,-68);c.lineTo(12,-56);c.stroke();c.strokeStyle='#e8324a';c.lineWidth=1.4;c.stroke()
 // Round spectacles that flash when she is cross.
 for(const x of [-7,3]){oval(x,-46,5,5,ink);oval(x,-46,3.6,3.6,b.angry?'#ff9b9b':'#bfe9ff');if(dizzy)rect(x-2,-47,4,1.5,ink);else rect(x-2+Math.sin(t)*.6,-47,2,2.5,ink)}
 oval(-4,-38,dizzy?4:flap(shouting(b,t))?4:2.5,dizzy?3:flap(shouting(b,t))?3:1,'#7c1626')
 if(dizzy&&!b.deaf){c.strokeStyle='#ff6fae';c.lineWidth=2.5;for(let i=0;i<4;i++){c.beginPath();c.ellipse(0,-12-i*10,20-i*2,4,Math.sin(i*2)*.4,0,7);c.stroke()}}
}
function kevin(c,rect,b,t){
 const ride=b.state==='joyride',talk=!!b.line||shouting(b,t)||b.state==='shout'
 if(ride){c.save();c.scale(-1,1);drawRig(c,-10,-6,t,false);c.restore();c.translate(22,-18)}
 if(pic('kevin'))actor(c,'kevin',kevinFrame(b,t))
 else{c.save();c.scale(1.55,1.55);elf(c,0,0,-1,b.state==='ready'&&!(b.hop>0),t,false,0,flap(talk));c.scale(-1,1);if(!b.tied&&b.state!=='dizzy')megaphone(c,talk,t);c.restore()}
 if(ride){c.save();c.translate(-22,18);c.scale(-1,1);drawRig(c,-10,-6,t,false,true);c.restore()}
}
const art={granny,kevin,king,bubbles,ned,crumble,sooty,cole,bear}
// The demand shows as he lands and every few seconds after that.
export const shouting=(b,t)=>!b.tied&&(b.state==='enter'||t%8<2.2)
export function drawBoss(c,g){
 const b=g.fight,t=g.time
 if(!b)return
 const {rect}=paint(c)
 for(const o of g.bolts){
  c.save();c.translate(Math.round(o.x),Math.round(o.y))
  if(o.kind==='wave'){for(let i=0;i<3;i++){const h=13-i*4;rect(-Math.sign(o.vx)*i*7-3,-h,6,h,i?'#bcd0ff':'#fff')}}
  else if(o.kind==='walnut'){blob(rect,0,0,5,5,'#a8632f','#dc9450');rect(0,-5,1,10,'#6b3a25')}
  else if(o.kind==='soot'){blob(rect,0,0,5+Math.sin(o.age*20),5,'#34283d','#ff9b3d')}
  else if(o.kind==='ember'){
   if(o.wait>0){c.globalAlpha=.5+.5*Math.sin(o.age*30);rows(rect,0,0,6,3,'#ff9b3d');rect(-1,4,2,200,'#ff6a2a33');c.globalAlpha=1}
   else{blob(rect,0,0,4,5,'#ff6a2a','#ffe374');rect(-1,-12,2,7,'#ff9b3d88')}
  }
  else if(o.kind==='coal'&&sprite('lumps')&&sprite('warning')){
   c.imageSmoothingEnabled=false
   if(o.wait>0)c.drawImage(sprite('warning'),Math.floor(o.age*12)%4*48,0,48,32,-12,-4,24,16)
   else{c.rotate(Math.round(o.age*9/.785)*.785);c.drawImage(sprite('lumps'),Math.abs(Math.round(o.vx))%3*20,0,20,16,-7,-6,14,11)}
  }
  else if(o.kind==='coal'){
   if(o.wait>0){c.globalAlpha=.5+.5*Math.sin(o.age*30);rows(rect,0,0,6,2,'#4a4458');for(let i=0;i<4;i++)rect(-4+i*3,3+((o.age*60+i*7)%14),2,2,'#6d6684');c.globalAlpha=1}
   else{c.rotate(o.age*9);blob(rect,0,0,5,4,'#2c2838','#6d6684');rect(1,-1,2,2,'#ff9b3d')}
  }
  else if(o.kind==='pin'){c.rotate(o.age*16);box(rect,-13,-3,26,6,'#d9a56b','#f4cf98');box(rect,-19,-2,6,4,'#a8632f');box(rect,13,-2,6,4,'#a8632f')}
  else if(o.kind==='pillow'){c.rotate(o.age*8);if(!stamp(c,'pillow',0,0,72,48,-12,-8)){box(rect,-11,-7,22,14,'#fff','#fff');rect(-11,3,22,4,'#c9d6ee');rect(-8,-4,16,2,'#8fb8ff');for(const [x,y] of [[-13,-9],[10,-9],[-13,5],[10,5]])rect(x,y,4,4,'#8fb8ff')}}
  else if(o.kind==='feather'){if(o.wait>0)c.globalAlpha=.5;c.rotate(Math.sin(o.age*3+o.sway)*.7);if(!stamp(c,'feather',0,0,84,48,-14,-8)){for(const [g,k] of [[1.6,ink],[0,'#fff']]){c.fillStyle=k;c.beginPath();c.moveTo(-13-g,-5-g);c.quadraticCurveTo(0,-11-g,10+g,0);c.quadraticCurveTo(0,8+g,-13-g,-5-g);c.fill()}c.strokeStyle='#8fa8d8';c.lineWidth=1.2;c.beginPath();c.moveTo(-11,-4);c.quadraticCurveTo(2,-3,16,3);c.stroke();for(const u of [-6,-1,4]){c.beginPath();c.moveTo(u,-2);c.lineTo(u-4,3);c.moveTo(u,-2);c.lineTo(u-4,-6);c.stroke()}}c.globalAlpha=1}
  else if(o.kind==='yarn'){if(o.ground)c.translate(0,-9);c.rotate(o.age*9*Math.sign(o.vx||1));if(stamp(c,'yarn',Math.abs(Math.round(o.vx))%3*54,0,54,54,-9,-9)){c.restore();continue}const k=['#e8324a','#57a0c8','#8fbf6a'][Math.abs(Math.round(o.vx))%3];blob(rect,0,0,9,9,k,'#ffffff77');c.strokeStyle='#00000055';c.lineWidth=1.4;for(const q of [-.6,0,.6]){c.beginPath();c.ellipse(0,0,9,3.4,q,0,7);c.stroke()}}
  else if(o.kind==='web'){c.rotate(o.age*5);c.strokeStyle=ink;c.lineWidth=3;for(let z=0;z<2;z++){c.beginPath();for(let i=0;i<6;i++){const a=i*1.047;c.moveTo(0,0);c.lineTo(Math.cos(a)*10,Math.sin(a)*10)}c.moveTo(6,0);for(const r of [6,9])for(let i=0;i<=6;i++)c[i?'lineTo':'moveTo'](Math.cos(i*1.047)*r,Math.sin(i*1.047)*r);c.stroke();c.strokeStyle='#fff';c.lineWidth=1.3}}
  else if(o.kind==='spider'){
   if(o.wait>0){c.globalAlpha=.5+.5*Math.sin(o.age*30);rect(-1,0,2,200,'#e6e9ff66');rect(-12,205,24,3,'#ff4a56');c.globalAlpha=1}
   rect(-1,-300,1.5,296,'#e6e9ff');if(stamp(c,'spider',Math.floor(t*9)%4*96,0,96,84,-16,-17)){c.restore();continue}c.strokeStyle=ink;c.lineWidth=2.5;for(const q of [-1,1])for(let i=0;i<4;i++){c.beginPath();c.moveTo(q*5,-2);c.lineTo(q*13,-9+i*5+Math.sin(t*20+i)*2);c.stroke()}blob(rect,0,0,8,8,'#6a3b86','#8a56ac');for(const q of [-4,2]){rect(q,-4,4,5,'#fff');rect(q+1,-2,2,2,ink)}
  }
  else if(o.kind==='demand'){c.rotate(Math.sin(o.age*10)*.5);box(rect,-9,-11,18,22,'#f7ebc8','#fff');rect(-9,-11,18,2,'#bfe9ff');c.font='bold 9px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#a32036';c.fillText(o.no,0,-1);for(const q of [2,5,8])rect(-6,q,12,1,'#6b4a3a')}
  else if(o.kind==='blast'){
   const y=o.high?0:-12,s=Math.sign(o.vx);for(let i=0;i<3;i++){c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.ellipse(-s*i*8,y,5,14-i*3,0,s>0?-1.5:1.64,s>0?1.5:4.64);c.stroke();c.strokeStyle=o.high?'#57c8ff':'#ffd548';c.lineWidth=3;c.stroke()}
  }
  else if(o.kind==='bubble'){c.fillStyle='rgba(170,235,255,.45)';c.beginPath();c.arc(0,0,9,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();rect(-5,-5,4,2,'#fff')}
  else if(o.kind==='tag'){c.rotate(Math.sin(o.age*12)*.5);if(stamp(c,'tag',0,0,40,24,-10,-6,20,12)){c.restore();continue}box(rect,-9,-5,18,10,'#fff4d2','#fff');rect(-7,-1,3,3,ink);rect(-2,-2,8,1,'#a32036');rect(-2,1,6,1,'#a32036')}
  else if(o.kind==='note'){rect(-5,1,7,6,ink);rect(-4,2,5,4,'#ffd548');rect(1,-9,3,14,ink);rect(2,-8,1,12,'#ffd548');rect(2,-9,7,4,ink);rect(3,-8,5,2,'#ffd548')}
  else if(o.kind==='box'){
   const since=o.sat===undefined?-1:o.age-o.sat,up=since>.85&&since<1.6?Math.min(1,(since-.85)*12,(1.6-since)*8):0
   if(pic('box')){
    // Cells: in the air, shaking, half out, all the way out.
    if(since>.25&&!up)c.translate(Math.round(Math.sin(t*60)*1.5),0)
    if(since<0){c.translate(0,-12);c.rotate(o.age*7);c.translate(0,12)}
    stamp(c,'box',(since<0||since<=.25&&!up?0:!up?1:up<.7?2:3)*32,0,32,64,-16,-64,32,64)
    if(since>.25&&!up){rect(-1,-42,3,8,'#ffe374');rect(-1,-32,3,3,'#ffe374')}
    c.restore();continue
   }
   if(since>.25&&!up){c.translate(Math.round(Math.sin(t*60)*1.5),0);rect(-1,-38,3,8,'#ffe374');rect(-1,-28,3,3,'#ffe374')}
   if(up){for(let i=0;i<5;i++)rect(-5+i%2*2,-20-up*6*i,10,4,i%2?'#ffd35b':'#e8324a');blob(rect,0,-24-up*26,8,8,'#ffd9b8');rect(-4,-27-up*26,3,3,ink);rect(2,-27-up*26,3,3,ink);rect(-4,-21-up*26,8,2,'#b5273c');rect(-10,-38-up*26,8,7,'#2f9a6a');rect(3,-38-up*26,8,7,'#6a3b86')}
   if(since<0)c.rotate(o.age*7);box(rect,-11,-19,22,19,'#31478f','#8fb0ff');rect(-4,-14,8,9,'#ffd548');if(!up)box(rect,-12,-22,24,4,'#57a0c8')
  }
  else if(o.kind==='soldier'){
   const step=Math.floor(o.age*8)%2,f=Math.sign(o.vx)||1
   c.scale(f,1)
   box(rect,-4,-6,3,6-step*2,'#1d2d6b');box(rect,1,-6,3,4+step*2,'#1d2d6b')
   box(rect,-5,-16,10,10,'#d6213d','#ff6a7a');rect(-5,-12,10,2,'#ffd548')
   box(rect,-4,-22,8,6,'#f3c79a');rect(1,-20,2,2,ink)
   box(rect,-4,-31,8,9,'#1d1022','#433057');rect(-4,-24,8,2,'#ffd548')
   box(rect,5,-20,2,10,'#c0c4d6')
   if(o.hp<2){c.globalAlpha=.8;rect(-6,-14,12,2,'#ff61ae');c.globalAlpha=1}
  }
  else{c.rotate(o.age*13);blob(rect,0,0,8,8,'#4a4458','#8d86a4');rows(rect,0,0,5,5,'#2c2838');box(rect,9,-2,12,4,'#a8632f')}
  c.restore()
 }
 const a=g.level.arena
 // Crumble's icing flood: a shimmer warns, then the whole floor is frosted.
 if(b.flood){
  const k=b.flood<0?.35+.3*Math.sin(t*20):1
  c.save();c.globalAlpha=k
  for(let x=a.x;x<a.x+a.w;x+=6){const h=b.flood<0?2:4+Math.round(2*Math.sin(x*.7+t*3));rect(x,a.y-h,6,h+2,'#fff3f6');rect(x,a.y-h,6,1,'#ff9cc0')}
  if(b.flood>0)for(let x=a.x+11;x<a.x+a.w;x+=29)rect(x,a.y-9-((t*7+x)%5),3,3,['#ff4f7b','#51d6c0','#ffd548'][x%3])
  c.restore()
 }
 if(b.twin?.hp>0){c.save();c.translate(Math.round(b.twin.x),Math.round(b.twin.y));c.scale(.6,.6);sooty(c,rect,{...b,state:'drift',shots:0,dx:p0(g,b.twin)},t);c.restore()}
 // The heap Cole dived into stays behind while he burrows.
 if(b.kind==='cole'&&b.state==='burrow'&&sprite('pile')){c.save();c.imageSmoothingEnabled=false;c.drawImage(sprite('pile'),Math.round(b.burrow)-25,b.y-19,50,20);c.restore()}
 if(b.kind==='bubbles'&&(b.state==='drain'||b.state==='geyser'&&b.t<.5||b.state==='windup'&&b.t<.8)){
  // The plughole, with the water swirling into it.
  const x=b.hole,k=b.state==='drain'?Math.min(1,b.t*4):1
  for(const [q,r,col] of [[34,7,ink],[32,6,'#e0a43a'],[27,4.6,'#12202f']]){c.fillStyle=col;c.beginPath();c.ellipse(x,a.y+1,q*k,r*k,0,0,7);c.fill()}
  for(let i=0;i<8;i++){const w=t*9+i*.785,q=25*k*(1-((t+i*.13)%.6));rect(x+Math.cos(w)*q-2,a.y+Math.sin(w)*q*.17,4,2,'#8fe0ff')}
 }
 for(const s of b.spouts||[]){
  // The floor bubbles first, then a column of water shoots up.
  if(s.t<.85){rect(s.x-16,a.y-2,32,3,'#57c8ff');for(let i=0;i<6;i++)rect(s.x-14+i*5,a.y-4-((t*60+i*7)%16),3,3,'#eafaff')}
  else{const h=Math.min(1,(s.t-.85)*9)*Math.min(1,(1.6-s.t)*9)*190;rect(s.x-16,a.y-h,32,h,'#2f8fc4');rect(s.x-13,a.y-h,26,h,'#8fe0ff');rect(s.x-5,a.y-h,6,h,'#fff');for(let i=0;i<5;i++)rect(s.x-20+i*9,a.y-h-6+Math.sin(t*20+i)*4,6,6,'#eafaff')}
 }
 if(b.pair){
  b.pair.forEach((q,i)=>{
   const at=b.tied?{...q,x:b.x+(i?13:-13),y:b.y,face:i?-1:1}:b.state==='enter'?{...q,y:q.y-(a.y-b.y),face:q.side<0?1:-1}:b.state==='dizzy'?{...q,face:q.side<0?1:-1}:{...q,face:q.x<g.player.x?1:-1}
   if(b.flash)at.x+=Math.sin(t*90)*2
   twinElf(c,rect,at,t,b)
   if(b.state==='dizzy'&&!pic('twins'))for(let j=0;j<4;j++){const u=t*5+j*1.57;rect(at.x+Math.cos(u)*14,at.y-70+Math.sin(u)*4,4,4,'#ffe374')}
   if(!b.tied)for(let j=0;j<Math.floor(b.wrapped/b.max*4);j++)rect(at.x-10,at.y-14-j*7,20,3,['#ff61ae','#ffc532','#17cd78','#c552fb'][j])
  })
  if(b.tied&&!pic('twins')){c.save();c.translate(b.x,b.y-4);c.scale(2,1.8);drawWrap(c,0,0,b.color??0,t);c.restore()}
  return
 }
 for(const q of b.bells||[]){
  // Sleigh bells hang from the rafters. They go quiet under a cobweb for a while after ringing.
  const a0=Math.max(0,1.4-(t-q.hit)),ready=!q.rest;c.save();c.translate(q.x,q.y-16);rect(-1,-200,2,200,'#8d5130');if(ready)paint(c).glow(0,14,34+4*Math.sin(t*5),'#ffd54866');c.rotate(Math.sin(t*26)*.5*a0)
  if(stamp(c,'bell',ready?0:96,0,96,108,-16,-3)){c.restore();continue}
  c.fillStyle=ink;c.beginPath();c.moveTo(-15,28);c.quadraticCurveTo(-11,0,0,0);c.quadraticCurveTo(11,0,15,28);c.fill();c.fillStyle=ready?'#ffd548':'#8a7a4c';c.beginPath();c.moveTo(-12,26);c.quadraticCurveTo(-9,3,0,3);c.quadraticCurveTo(9,3,12,26);c.fill();if(ready)rect(-6,8,3,13,'#fff6c8');blob(rect,0,30,3,3,'#c98343');rect(-7,-4,6,6,'#e8324a');rect(1,-4,6,6,'#e8324a')
  if(!ready&&a0===0){c.strokeStyle='#e6e9ffaa';c.lineWidth=1;for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,0);c.lineTo(-14+i*7,30);c.stroke();c.beginPath();c.ellipse(0,i*7,3+i*2.6,2,0,0,3.14);c.stroke()}}
  c.restore()
 }
 if(b.kind==='granny'&&['climb','swing','enter'].includes(b.state)){c.strokeStyle='#e6e9ff';c.lineWidth=1.6;c.beginPath();const hand=pic('granny')?[b.x+b.dx*(b.state==='swing'?23:15),b.y-68]:[b.x,b.y-56];c.moveTo(b.state==='swing'?a.x+a.w/2:hand[0],a.y-330);c.lineTo(...hand);c.stroke()}
 c.save();c.translate(Math.round(b.x),Math.round(b.y))
 c.globalAlpha=.35;rows(rect,0,g.level.arena.y-b.y,b.w+6,2,ink);c.globalAlpha=1
 if(b.state==='drum')c.translate(Math.sin(t*60)*1.5,0)
 if(b.state==='charge'){c.rotate(b.dx*.5);c.translate(0,8)}
 const painted=b.kind==='cole'&&sprite('cole')
 // Cole's and the bear's painted sheets face right. The other bosses face left.
 if(painted||b.kind==='bear'&&pic('bear')?b.dx<0:b.dx>0&&b.kind!=='sooty')c.scale(-1,1)
 if(b.flash){c.globalAlpha=.6;c.translate(Math.sin(t*90)*2,0)}
 art[b.kind](c,rect,b,t);c.globalAlpha=1
 // Each stretch of progress leaves another ribbon round the boss.
 if(!b.tied&&!(painted&&['dive','burrow','pop'].includes(b.state)))for(let i=0;i<Math.floor(b.wrapped/b.max*5);i++){
  const y=-b.h*.22-i*b.h*.12,k=['#ff304c','#ffc532','#17cd78','#c552fb','#ff61ae'][i]
  for(let x=-b.w;x<=b.w;x+=2){const u=y+(i%2?1:-1)*x*.18;rect(x,u-1,2,6,ink);rect(x,u,2,4,k);rect(x,u,2,1,'#fff3c0')}
 }
 c.restore()
 if(b.tied&&!painted&&!own(b)){c.save();c.translate(b.x,b.y-b.h*.1);c.scale(2,2);drawWrap(c,0,0,b.color??0,t);c.restore()}
 if(b.state==='drum')for(let i=0;i<3;i++)rect(b.x-10+i*9,b.y-b.h-14-((t*12+i*3)%6),3,3,'#ffe374')
 if(b.state==='nap'&&!b.tied)for(let i=0;i<3;i++){const u=(t*.6+i/3)%1;c.globalAlpha=1-u;c.font='bold '+(10+u*10)+'px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('Z',b.x+18+u*22,b.y-b.h-4-u*34);c.globalAlpha=1}
 if((b.state==='dizzy'||b.state==='dazed'||b.state==='rundown'||b.tied)&&!((painted||['bubbles','granny','kevin'].includes(b.kind)&&own(b))&&!b.tied))for(let i=0;i<5;i++){const a=t*5+i*1.26;rect(b.x+Math.cos(a)*25,b.y-b.h-13+Math.sin(a)*5,4,4,'#ffe374')}
}
// The candy-cane gate at the end of a level leads to the boss.
export function drawGate(c,g){
 const a=g.level.arena
 if(!a||g.level.tall)return
 const {rect}=paint(c),x=a.x-7
 // The candy-cane gate rises as Santa comes near and slams shut behind him.
 const lift=g.fight?0:Math.round(88*Math.max(0,Math.min(1,(260-a.x+g.player.x)/120)))
 rect(x-9,118,32,10,ink);rect(x-8,119,30,7,'#b8793f');rect(x-8,119,30,2,'#ffe08a')
 c.save();c.beginPath();c.rect(x-4,127,22,118);c.clip()
 rect(x-2,127-lift,18,118,ink)
 for(let y=127-lift;y<245-lift;y+=12){rect(x-1,y,7,6,'#e8324a');rect(x-1,y+6,7,6,'#fff6ec');rect(x+8,y+6,7,6,'#e8324a');rect(x+8,y,7,6,'#fff6ec')}
 c.restore()
}
const p0=(g,w)=>g.player.x<w.x?-1:1
// Sooty's soot cloud darkens everything but a small circle around Santa.
export function drawDark(c,g){
 const b=g.fight
 if(!b?.dark)return
 const p=g.player,x=p.x,y=p.y-24
 c.save();c.globalAlpha=b.dark*.9
 const fog=c.createRadialGradient(x,y,38,x,y,120)
 fog.addColorStop(0,'rgba(15,8,20,0)');fog.addColorStop(1,'#0f0814')
 c.fillStyle=fog;c.fillRect(x-700,y-500,1400,1000)
 c.restore()
}
