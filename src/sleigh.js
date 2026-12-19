// The last level starts in the air. The sleigh flies by itself over the town while Santa steers it with WASD and fires ribbons.
// Elves in wooden toy planes rob him, throw snowballs and dive at him. Then he lands on Kevin's roof and walks.
import {christmasSleigh,sleighReady} from './santas-sleigh.js'
import {picture} from './picture.js'
import {pic,stamp} from './pics.js'
import {hurt} from './hazards.js'
import {rallies} from './kevin.js'
import {paint,ready} from './route.js'
import {floor} from './surfaces.js'
const ink='#1d1022',clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const load=url=>{if(typeof Image==='undefined')return null;const im=new Image();im.src=picture(url);return im}
const house=load('concepts/house')
export const startSleigh=level=>level.fly?{x:0,v:0,land:0,landed:false}:null
export const aloft=g=>!!g.sleigh&&!g.sleigh.landed&&!g.fight&&!g.cleared
// Left edge of the view.
export const skyView=g=>clamp(g.sleigh.x,0,g.level.fly.to)
// One pilot for every elf the difficulty asks for, spread along the flight. Every third one throws or dives.
export function squadron(level,mode){
 const n=mode.elves,cast=[6,3,1,4,2,5,3,4,5,2,6],end=level.fly.to-260
 return Array.from({length:n},(_,i)=>{
  const u=(i+.5)/n,kind=['wave','wave','dive','wave','pitch'][i%5]
  return {sky:kind,voice:kind==='pitch'?1:cast[i%cast.length],x:620+u*(end-620),y:40+((i*67)%9)*19,base:40+((i*67)%9)*19,age:i,dx:-1,stun:0,carrying:false,vy:0,home:0,left:0,right:0,speed:40,tint:i%4}
 })
}
export const rocketAt=(o,t)=>{const s=(t+(o.offset||0))/o.period,n=Math.floor(s),age=(s-n)*o.period;return {n,warn:age<.9,y:age<.9?null:floor-30-(age-.9)*290}}
function leave(g,dt){
 // The runners touch the snow and Santa hops out.
 const s=g.sleigh,p=g.player,{to}=g.level.fly
 s.land+=dt;s.x=to;const k=Math.min(1,dt*4);p.x+=(to+170-p.x)*k;p.y+=(floor-p.y)*k;p.vx=p.vy=0
 if(s.land<1.3)return
 touchdown(g);p.x=to+170
}
function touchdown(g){
 const s=g.sleigh,{to}=g.level.fly
 s.landed=true;s.x=to;g.player.y=floor;g.player.vy=0;g.player.ground=true
 // Nothing is lost in the air. Whatever the pilots still hold drops onto the roof.
 let n=0
 for(const e of g.enemies)if(e.carrying)g.items.push({x:0,y:60,base:floor,vy:0})
 for(const i of g.items)Object.assign(i,{x:to+250+n++*34%230,y:Math.min(i.y,120),base:floor,vy:0,float:false})
 g.enemies=[];g.baubles=[];g.event('landed')
}
// The whole step while Santa is flying.
export function soar(g,dt,keys,held,pressed){
 const s=g.sleigh,p=g.player,{fly,sky}=g.level,t=g.time
 // After a jump in place, such as a lamp, the view comes along. Past the landing strip he is on foot.
 if(p.x>fly.to+60&&!s.land){touchdown(g);return false}
 if(p.x<s.x-30||p.x>s.x+700)s.x=clamp(p.x-200,0,fly.to)
 if(s.x>=fly.to-1){leave(g,dt);return true}
 const goal=g.time<1.2?0:fly.speed*(g.mode.tide??1)
 s.v+=clamp(goal-s.v,-200*dt,90*dt);s.x=Math.min(fly.to,s.x+s.v*dt)
 const ax=+held('KeyD')-held('KeyA'),ay=+(held('KeyS'))-(held('KeyW')||held('Space')),n=Math.hypot(ax,ay)||1,ease=Math.min(1,dt*9)
 p.vx+=(ax/n*185-p.vx)*ease;p.vy+=(ay/n*170-p.vy)*ease
 if((pressed('ShiftLeft')||pressed('ShiftRight'))&&!g.dash){g.dash=1.15;g.rush=.2;s.dash=[ax||(ay?0:1),ay];g.event('dash')}
 const [bx,by]=g.rush?s.dash:[0,0]
 p.x=clamp(p.x+(s.v+p.vx+bx*330)*dt,s.x+48,s.x+560);p.y=clamp(p.y+(p.vy+by*260)*dt,18,214)
 p.ground=false;p.moving=false;p.facing=1;p.jumps=g.jumps
 const aimed=held('ArrowRight')||held('ArrowLeft')||held('ArrowUp')||held('ArrowDown')
 if(!aimed){p.dx=1;p.dy=0}
 g.arms(dt,held,pressed,aimed)
 // Ribbons leave a moving sleigh, so they keep its speed.
 for(const b of g.shots)if(!b.sky){b.sky=true;b.vx+=s.v}
 if(g.cookie&&!g.cookie.taken&&Math.hypot(g.cookie.x-p.x,g.cookie.y-p.y+18)<30){g.cookie.taken=true;g.event('life')}
 for(const k of g.checks)if(k.sky&&!k.lit&&p.x>k.x){k.lit=true;g.hp=Math.min(g.max,g.hp+1);g.check={x:k.x,y:k.y};g.event('lamp',k)}
 rallies(g,dt)
 const hit=(x,y,w,h)=>p.x+30>x&&p.x-34<x+w&&p.y+4>y&&p.y-36<y+h
 for(const o of sky){
  if(o.x<s.x-60||o.x>s.x+720)continue
  if(o.kind==='chimney'&&hit(o.x-17,floor-o.h,34,o.h+40))hurt(g,'Mind the chimney!')
  if(o.kind==='lights'&&hit(o.x-8,-120,16,o.h+90))hurt(g,'Tangled in fairy lights!')
  if(o.kind==='rocket'){
   const r=rocketAt(o,t);if(r.y===null){if(r.warn&&!o.told){o.told=true}continue}
   if(o.told){o.told=false;g.event('dash')}
   if(o.broken!==r.n&&r.y>-120&&hit(o.x-6,r.y-12,12,24)){o.broken=r.n;g.pops.push({x:o.x,y:r.y,tint:2,start:t,boom:true});hurt(g,'Fireworks! Too close!')}
  }
 }
 pilots(g,dt)
 if(g.status!=='play')return true
 g.baubles=g.baubles.filter(b=>{
  b.age+=dt;b.vy+=b.gravity*dt;b.x+=b.vx*dt;b.y+=b.vy*dt
  const ribbon=g.shots.find(q=>Math.hypot(q.x-b.x,q.y-b.y)<13)
  if(ribbon||hit(b.x-5,b.y-5,10,10)){if(ribbon){ribbon.age=9;g.event('paper')}else hurt(g,'Snow in my beard!');g.pops.push({...b,start:t});return false}
  return b.age<4&&b.x>s.x-20&&b.y<floor+20
 })
 if(g.status!=='play')return true
 // Dropped gifts float down on little parachutes and bob over the roofs until Santa scoops them up.
 g.items=g.items.filter(i=>{
  i.float=true;i.y=Math.min(196+5*Math.sin(t*3+i.x*.02),i.y+30*dt);i.x=clamp(i.x+s.v*.72*dt,s.x+70,s.x+560)
  if(!(Math.abs(i.x-p.x)<38&&Math.abs(i.y-p.y)<42||g.gear.perks.has('magnet')&&Math.hypot(i.x-p.x,i.y-p.y)<125))return true
  g.carried++;g.event('paper');return false
 })
 g.pops=g.pops.filter(b=>t-b.start<(b.boom?.5:.32))
 g.scoop(held)
 return true
}
function pilots(g,dt){
 const s=g.sleigh,p=g.player,t=g.time
 g.throwDelay=Math.max(0,g.throwDelay-dt)
 for(const e of g.enemies){
  if(e.x>s.x+700)continue
  e.age+=dt
  if(e.stun>0){
   // The plane tips over and the tied elf drifts down under a paper parachute.
   e.stun=Math.max(0,e.stun-dt);e.y+=24*dt;e.x+=s.v*.6*dt;e.base=e.y;continue
  }
  if(e.carrying){
   // A thief cannot outrun the sleigh. It stays in view until somebody ties it.
   e.x+=(s.x+500+30*Math.sin(e.age)-e.x)*Math.min(1,dt*1.6);e.y+=(90+78*Math.sin(e.age*1.3)-e.y)*Math.min(1,dt*2);e.dx=1
  }else if(e.sky==='pitch'&&(e.stay??5)>0&&e.x<s.x+560){
   e.stay=(e.stay??5)-dt;e.x=s.x+Math.min(560,e.x-s.x)+s.v*0;e.y=e.base+16*Math.sin(e.age*2);e.dx=-1
   if(e.wind){e.wind-=dt;if(e.wind<=0){e.wind=0;const T=1.15,y=e.y-30;g.baubles.push({kind:'snow',x:e.x-14,y,vx:(e.aim+s.v*T*.9-e.x)/T,vy:(p.y-18-y)/T-.5*260*T,gravity:260,tint:1,age:0});g.event('dash')}}
   else if(!g.throwDelay){e.wind=.7;e.aim=p.x;g.throwDelay=1.5*g.mode.throws}
  }else{
   e.wind=0;e.dx=-1;e.x-=(e.sky==='dive'?92:46)*g.mode.pace*1.3*dt
   if(e.sky==='dive'&&e.x>p.x)e.y+=clamp(p.y-e.y,-1,1)*62*g.mode.pace*dt
   else e.y=e.base+34*Math.sin(e.age*2)*Math.min(1,e.age%99)
   e.y=clamp(e.y,24,218);if(e.sky==='dive')e.base=e.y
  }
  if(!g.rush&&!g.hit&&Math.abs(p.x-e.x)<42&&Math.abs(p.y-e.y)<30){
   if(g.carried&&!e.carrying){g.carried--;e.carrying=true;e.age=0;g.hit=1.85*g.mode.grace;g.hp--;g.event('theft');if(!g.hp){g.status='lost';return}}
   else hurt(g,'Mid-air bump!')
  }
 }
 g.enemies=g.enemies.filter(e=>e.carrying||e.x>s.x-60&&e.y<floor+30)
}
// The sleigh, cut out of the house painting, with one reindeer in front.
function reindeer(c,rect,t,run=true){
 const oval=(x,y,q,r,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,q,r,0,0,7);c.fill()},leg=(x,a)=>{c.save();c.translate(x,-14);c.rotate(a);rect(-3,0,6,17,ink);rect(-2,0,4,14,'#8a5230');rect(-2,13,4,3,'#2a1818');c.restore()}
 const q=run?Math.sin(t*9):0
 leg(-12,.5+q*.5);leg(10,-.5-q*.5);leg(-8,.2-q*.5);leg(14,-.2+q*.5)
 oval(0,-19,21,10,ink);oval(0,-19,19,8.5,'#a5673c');oval(-2,-23,12,3.5,'#c98a58');oval(-19,-24,5,4,'#fff0dc')
 c.save();c.translate(16,-24);c.rotate(-.75);rect(-3,-5,17,11,ink);rect(-2,-4,15,9,'#a5673c');c.restore()
 rect(8,-30,6,14,'#e8324a');rect(10,-18,3,4,'#ffd548')
 oval(31,-38,11,7.5,ink);oval(31,-38,9.5,6,'#b5764a');oval(38,-36,5,4,'#dcae80');oval(42,-38,3.6,3.6,'#ff3148');rect(40,-40,1,1,'#fff');rect(30,-41,3,3,ink);oval(23,-43,5,3,'#8a5230')
 c.strokeStyle=ink;c.lineWidth=4.4;for(let z=0;z<2;z++){for(const u of [25,31]){c.beginPath();c.moveTo(u,-44);c.lineTo(u-3,-56);c.lineTo(u-9,-61);c.moveTo(u-3,-55);c.lineTo(u+4,-63);c.moveTo(u-1,-50);c.lineTo(u+5,-53);c.stroke()}c.strokeStyle='#e0b878';c.lineWidth=2}
}
// Kevin's striped balloon, with the basket floor at (x, y). `front` draws only the basket, over the rider.
export function drawBalloon(c,x,y,w,front=false){
 const k=w/280,cut=front?338:0
 return stamp(c,'balloon',0,cut,280,420-cut,x-w/2,y-(420-cut)*k,w,(420-cut)*k)
}
// Santa's own sleigh is the one from the intro (Manny, 2026-12-19). Kevin keeps the older one, `drawRig`.
// The seat is at (x, y). Codex's reindeer (art/rooftop/reindeer.png) pulls it: cells 0 to 5 gallop, 6 and 7 stand.
export function santasRig(c,x,y,t,flying=true,front=false){
 if(!sleighReady()){drawRig(c,x,y,t,flying,front);return}
 const {rect}=paint(c),bob=flying?Math.sin(t*4)*1.5:0
 c.save();c.translate(Math.round(x),Math.round(y+bob))
 if(!front){
  if(flying)for(let i=0;i<12;i++){const u=(t*1.4+i/12)%1;c.globalAlpha=1-u;rect(-62-u*70,2+Math.sin(i*7+t*3)*9+u*8,3,3,i%2?'#ffe374':'#fff')}c.globalAlpha=1
  drawReindeer(c,-7,14,t,flying)
 }
 christmasSleigh(c,-7,14,125,t,{sway:flying?.5:0,half:front?'front':'back'});c.restore()
}
// The same team for a sleigh of another size, as the cutscenes draw it.
export function hitch(c,x,y,w,t,flying=true){c.save();c.translate(x,y);c.scale(w/125,w/125);drawReindeer(c,0,0,t,flying);c.restore()}
// The reindeer, its rope and its nose, for a sleigh 125 wide whose runners rest at (x, y).
export function drawReindeer(c,x,y,t,flying=true){
 if(!pic('reindeer'))return false
 // Standing, it breathes and now and then lowers its head. Galloping, it rises as the legs gather, half a second a stride.
 const stride=t*Math.PI*4,rest=t%4.6>3.1,cell=flying?Math.floor(t*12)%6:rest?7:6,lift=flying?Math.sin(stride)*2.2:0,lean=flying?Math.sin(stride+.9)*.035:0,breath=flying?1:1+Math.sin(t*2.4)*.009
 const left=71,foot=y,hx=x+left+10,hy=foot-37.7+lift // Where the rope meets the harness.
 c.save()
 // The rope runs from the curl of the sleigh to the ring and ripples in the wind.
 const ax=x+49,ay=y-43,sag=flying?9+Math.sin(t*7)*3:13+Math.sin(t*1.5)*.6,mx=(ax+hx)/2+(flying?Math.sin(t*9)*1.5:0),my=(ay+hy)/2+sag
 c.lineCap='round';for(const [w,col] of [[3.4,'#24152a'],[1.8,'#a8201f'],[.7,'#ffcf5a']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(mx,my,hx,hy);c.stroke()}
 c.translate(hx,hy);c.rotate(lean);c.translate(0,37.7);c.scale(1,breath);c.translate(0,-37.7)
 stamp(c,'reindeer',cell*300,0,300,270,-10,-48.3,100,90)
 // The nose glows softly, and the light goes wherever the head goes.
 const nx=78,ny=cell===7?-21.4:-24.3,pulse=.5+.5*Math.sin(t*3.2),r=11+pulse*5,g=c.createRadialGradient(nx,ny,1,nx,ny,r)
 g.addColorStop(0,'rgba(255,90,80,'+(.5+pulse*.3)+')');g.addColorStop(.45,'rgba(255,50,60,'+(.2+pulse*.14)+')');g.addColorStop(1,'rgba(255,40,60,0)')
 c.fillStyle=g;c.fillRect(nx-r,ny-r,r*2,r*2);c.restore();return true
}
export function drawRig(c,x,y,t,flying=true,front=false){
 const {rect,glow}=paint(c),bob=flying?Math.sin(t*4)*1.5:0,name=front?'rig-front':'rig'
 c.save();c.translate(Math.round(x),Math.round(y+bob))
 if(!front){
  if(flying)for(let i=0;i<12;i++){const u=(t*1.4+i/12)%1;c.globalAlpha=1-u;rect(-50-u*70,-2+Math.sin(i*7+t*3)*9+u*8,3,3,i%2?'#ffe374':'#fff')}c.globalAlpha=1
 }
 if(pic(name)){
  // Six galloping frames. The near side of the sleigh is a second sheet, drawn over the rider.
  stamp(c,name,(flying?Math.floor(t*12)%6:3)*560,0,560,260,-49,-65);if(!front)glow(134,-41,14,'#ff4a5a88');c.restore();return
 }
 if(!front){
  c.strokeStyle='#8a5230';c.lineWidth=2;c.beginPath();c.moveTo(36,-14);c.quadraticCurveTo(54,-6,70,-18);c.stroke()
  c.save();c.translate(78,flying?-2+Math.sin(t*4+1)*2:8);reindeer(c,rect,t,flying);c.restore();glow(120,-38,14,'#ff4a5a88')
 }
 if(ready(house)){c.save();c.translate(0,12);c.scale(.62,.62);c.translate(-86,-107);c.beginPath();for(const [u,v] of front?[[60,60],[94,66],[128,59],[135,61],[160,55],[167,65],[160,77],[170,87],[167,104],[153,107],[7,107],[0,94],[17,88],[17,62]]:[[0,37],[15,30],[17,14],[23,0],[54,0],[60,18],[66,11],[94,11],[103,27],[128,33],[128,59],[135,61],[160,55],[167,65],[160,77],[170,87],[167,104],[153,107],[7,107],[0,94],[17,88],[17,55],[0,45]])c.lineTo(u,v);c.clip();c.imageSmoothingEnabled=true;c.drawImage(house,1067,8,172,107,0,0,172,107);c.restore()}
 else{rect(-44,-20,80,28,ink);rect(-42,-18,76,24,'#b5273c')}
 c.restore()
}
const paints=['#e8324a','#2f9a6a','#3f86c8','#e0a43a']
// A wooden toy plane, drawn over the elf's legs.
export function drawPlane(c,e,t){
 const {rect}=paint(c),k=paints[e.tint%4],s=e.dx>0?1:-1
 c.save();c.translate(Math.round(e.x),Math.round(e.y))
 if(e.stun>0){
  // Parachute of wrapping paper.
  if(stamp(c,'parachute',e.tint%4*168,0,168,168,-28,-90)){c.restore();return}
  c.strokeStyle='#fff4d2';c.lineWidth=1;for(const u of [-24,-10,10,24]){c.beginPath();c.moveTo(u,-72);c.lineTo(u*.25,-34);c.stroke()}
  c.fillStyle=ink;c.beginPath();c.arc(0,-70,28,Math.PI,0);c.fill();for(let i=0;i<4;i++){c.fillStyle=i%2?'#fff6ec':k;c.beginPath();c.moveTo(0,-70);c.arc(0,-70,26,Math.PI+i*Math.PI/4,Math.PI+(i+1)*Math.PI/4);c.fill()}
  c.restore();return
 }
 c.scale(s,1);c.rotate(Math.sin(t*3+e.age)*.06)
 // The painted planes face left.
 if(pic('planes')){c.scale(-1,1);stamp(c,'planes',Math.floor(t*16)%2*192,e.tint%4*120,192,120,-31,-25);c.restore();return}
 rect(-26,-13,46,15,ink);rect(-24,-11,42,11,k);rect(-24,-11,42,3,'#ffffff66');rect(-31,-24,10,16,ink);rect(-29,-22,6,13,k)
 rect(-10,-3,24,7,ink);rect(-8,-2,20,4,'#ffe08a');rect(17,-12,6,12,ink);rect(18,-11,4,10,'#c98343')
 const h=Math.abs(Math.sin(t*34))*15+2;rect(23,-6-h,3,h*2,ink);rect(23.5,-5-h,2,h*2-2,'#f4e3bd')
 c.restore()
}
export function drawSky(c,g,cam,W){
 const {rect,glow}=paint(c),t=g.time
 const box=(x,y,w,h,k,lit)=>{rect(x-2,y-2,w+4,h+4,ink);rect(x,y,w,h,k);if(lit)rect(x,y,w,2,lit)}
 for(const o of g.level.sky){
  if(o.x<cam-60||o.x>cam+W+60)continue
  if(o.kind==='chimney'){
   const y=floor-o.h
   // The top with its snow once, then bricks as far down as the view goes.
   if(pic('chimney')){stamp(c,'chimney',0,0,132,460,o.x-22,y-13);for(let v=y-13+460/3;v<272;v+=100)stamp(c,'chimney',0,100,132,300,o.x-22,v)}
   else{box(o.x-17,y,34,o.h+40,'#93493d');for(let j=0,v=y+6;v<270;v+=9,j++){rect(o.x-17,v,34,1,'#5e2a2a');for(let u=-17+(j%2)*8;u<17;u+=16)rect(o.x+u,v-8,1,8,'#5e2a2a')}
   box(o.x-22,y-8,44,9,'#a85542');rect(o.x-23,y-13,46,6,'#fff');rect(o.x-16,y-8,5,5,'#fff')}
   for(let i=0;i<5;i++){const u=(t*.35+i/5+o.x*.01)%1;c.globalAlpha=(1-u)*.4;c.fillStyle='#c9cdf2';c.beginPath();c.arc(o.x+u*26,y-16-u*54,4+u*10,0,7);c.fill()}c.globalAlpha=1
  }else if(o.kind==='lights'){
   if(pic('lights')){for(let y=-90;y<o.h-30;y+=4){const n=(y+90)*3%600;stamp(c,'lights',0,n,48,Math.min(12,(o.h-30-y)*3),o.x-8+Math.round(Math.sin(y*.06+t*1.4)*9)/3,y)}for(let y=-84,i=0;y<o.h-34;y+=13,i++)if(Math.sin(t*5+i)>0)glow(o.x+Math.sin(y*.06+t*1.4)*3,y,11,['#ff4a56','#4ee06f','#57c8ff','#b98aff'][i%4]+'aa')}
   else for(let y=-90,i=0;y<o.h-30;y+=9,i++){const x=o.x+Math.sin(y*.06+t*1.4)*3;rect(x-1,y,2,9,'#1f5a38');const k=['#ff4a56','#4ee06f','#57c8ff','#ffd24a'][i%4];rect(x+(i%2?1:-6),y+2,5,6,ink);rect(x+(i%2?2:-5),y+3,3,4,k);if(Math.sin(t*5+i)>0)glow(x,y+4,11,k+'aa')}
   box(o.x-6,o.h-32,12,12,'#ffd548')
  }else{
   const r=rocketAt(o,t),shown=stamp(c,'rocket',60,0,60,120,o.x-10,floor-18);if(!shown)box(o.x-9,floor-16,18,40,'#8d5130','#ffd27a')
   if(r.warn){glow(o.x,floor-20,22,'#ff6a2acc');for(let i=0;i<3;i++)rect(o.x-3,floor-40-i*26-((t*50)%26),6,10,'#ff5a66aa')}
   else if(r.y>-130&&o.broken!==r.n){if(!stamp(c,'rocket',0,0,60,120,o.x-10,r.y-22)){box(o.x-5,r.y-10,10,22,'#e8324a','#fff');rect(o.x-3,r.y-17,6,6,'#ffd548')}for(let i=0;i<6;i++)rect(o.x-3+Math.sin(t*40+i)*4,r.y+14+i*6,5,5,i%2?'#ffe374':'#ff8a2e')}
  }
 }
 // The lamps in the sky stand on little clouds.
 for(const k of g.checks)if(k.sky)for(const [dx,dy,r,f] of [[-16,6,11,'#b9c8f2'],[14,6,12,'#b9c8f2'],[-9,2,11,'#fff'],[6,1,13,'#fff'],[20,5,9,'#fff']]){c.fillStyle=f;c.beginPath();c.arc(k.x+dx,k.y+dy,r,0,7);c.fill()}
 for(const i of g.items)if(i.float){if(stamp(c,'parachute',336,0,168,168,i.x-17,i.y-48,34,34))continue;c.strokeStyle='#fff4d2';c.lineWidth=1;for(const u of [-11,0,11]){c.beginPath();c.moveTo(i.x+u,i.y-34);c.lineTo(i.x,i.y-16);c.stroke()}c.fillStyle=ink;c.beginPath();c.arc(i.x,i.y-33,14,Math.PI,0);c.fill();c.fillStyle='#57c8ff';c.beginPath();c.arc(i.x,i.y-33,12.5,Math.PI,0);c.fill();c.fillStyle='#fff6ec';c.beginPath();c.arc(i.x,i.y-33,5,Math.PI,0);c.fill()}
}
