import {paint} from './route.js'
import {flap} from './sprites.js'
import {drawWrap} from './ribbons.js'
import {sprite} from './cellar.js'
let house=null
if(typeof Image!=='undefined'){house=new Image();house.src='./art/concepts/house.png'}
const ink='#1d1022'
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
function bear(c,rect,b,t){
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
const art={ned,crumble,sooty,cole,bear}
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
  else if(o.kind==='note'){rect(-5,1,7,6,ink);rect(-4,2,5,4,'#ffd548');rect(1,-9,3,14,ink);rect(2,-8,1,12,'#ffd548');rect(2,-9,7,4,ink);rect(3,-8,5,2,'#ffd548')}
  else if(o.kind==='box'){
   const since=o.sat===undefined?-1:o.age-o.sat,up=since>.85&&since<1.6?Math.min(1,(since-.85)*12,(1.6-since)*8):0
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
 c.save();c.translate(Math.round(b.x),Math.round(b.y))
 c.globalAlpha=.35;rows(rect,0,g.level.arena.y-b.y,b.w+6,2,ink);c.globalAlpha=1
 if(b.state==='drum')c.translate(Math.sin(t*60)*1.5,0)
 if(b.state==='charge'){c.rotate(b.dx*.5);c.translate(0,8)}
 const painted=b.kind==='cole'&&sprite('cole')
 // Cole's painted sheet faces right. The drawn bosses face left.
 if(painted?b.dx<0:b.dx>0&&b.kind!=='sooty')c.scale(-1,1)
 if(b.flash){c.globalAlpha=.6;c.translate(Math.sin(t*90)*2,0)}
 art[b.kind](c,rect,b,t);c.globalAlpha=1
 // Each stretch of progress leaves another ribbon round the boss.
 if(!b.tied&&!(painted&&['dive','burrow','pop'].includes(b.state)))for(let i=0;i<Math.floor(b.wrapped/b.max*5);i++){
  const y=-b.h*.22-i*b.h*.12,k=['#ff304c','#ffc532','#17cd78','#c552fb','#ff61ae'][i]
  for(let x=-b.w;x<=b.w;x+=2){const u=y+(i%2?1:-1)*x*.18;rect(x,u-1,2,6,ink);rect(x,u,2,4,k);rect(x,u,2,1,'#fff3c0')}
 }
 c.restore()
 if(b.tied&&!painted){c.save();c.translate(b.x,b.y-b.h*.1);c.scale(2,2);drawWrap(c,0,0,b.color??0,t);c.restore()}
 if(b.state==='drum')for(let i=0;i<3;i++)rect(b.x-10+i*9,b.y-b.h-14-((t*12+i*3)%6),3,3,'#ffe374')
 if((b.state==='dizzy'||b.state==='dazed'||b.state==='rundown'||b.tied)&&!(painted&&!b.tied))for(let i=0;i<5;i++){const a=t*5+i*1.26;rect(b.x+Math.cos(a)*25,b.y-b.h-13+Math.sin(a)*5,4,4,'#ffe374')}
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
