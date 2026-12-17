import {paint} from './route.js'
import {flap} from './sprites.js'
import {drawWrap} from './ribbons.js'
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
const art={ned,crumble,sooty}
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
  else{c.rotate(o.age*13);blob(rect,0,0,8,8,'#4a4458','#8d86a4');rows(rect,0,0,5,5,'#2c2838');box(rect,9,-2,12,4,'#a8632f')}
  c.restore()
 }
 c.save();c.translate(Math.round(b.x),Math.round(b.y))
 c.globalAlpha=.35;rows(rect,0,g.level.arena.y-b.y,b.w+6,2,ink);c.globalAlpha=1
 if(b.dx>0&&b.kind!=='sooty')c.scale(-1,1)
 if(b.flash){c.globalAlpha=.6;c.translate(Math.sin(t*90)*2,0)}
 art[b.kind](c,rect,b,t);c.globalAlpha=1
 // Each stretch of progress leaves another ribbon round the boss.
 if(!b.tied)for(let i=0;i<Math.floor(b.wrapped/b.max*5);i++){
  const y=-b.h*.22-i*b.h*.12,k=['#ff304c','#ffc532','#17cd78','#c552fb','#ff61ae'][i]
  for(let x=-b.w;x<=b.w;x+=2){const u=y+(i%2?1:-1)*x*.18;rect(x,u-1,2,6,ink);rect(x,u,2,4,k);rect(x,u,2,1,'#fff3c0')}
 }
 c.restore()
 if(b.tied){c.save();c.translate(b.x,b.y-b.h*.1);c.scale(2,2);drawWrap(c,0,0,b.color??0,t);c.restore()}
 if(b.state==='dizzy'||b.tied)for(let i=0;i<5;i++){const a=t*5+i*1.26;rect(b.x+Math.cos(a)*25,b.y-b.h-13+Math.sin(a)*5,4,4,'#ffe374')}
}
// A candy-cane gate guards the boss until every gift is delivered.
export function drawGate(c,g){
 const a=g.level.arena
 if(!a||g.level.tall)return
 const {rect}=paint(c),shut=!g.ready||g.fight
 const lift=shut?0:84,x=a.x-7
 rect(x-9,118,32,10,ink);rect(x-8,119,30,7,'#b8793f');rect(x-8,119,30,2,'#ffe08a')
 c.save();c.beginPath();c.rect(x-4,127,22,118);c.clip()
 rect(x-2,127-lift,18,118,ink)
 for(let y=127-lift;y<245-lift;y+=12){rect(x-1,y,7,6,'#e8324a');rect(x-1,y+6,7,6,'#fff6ec');rect(x+8,y+6,7,6,'#e8324a');rect(x+8,y,7,6,'#fff6ec')}
 c.restore()
 if(!g.ready){rect(x-1,178,16,15,ink);rect(x,179,14,13,'#ffce66');rect(x+5,183,4,6,ink);rect(x+3,172,8,7,ink);rect(x+5,174,4,5,'#34283d')}
}
