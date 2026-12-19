// The ways between rooms. A door or stairway opens once the boss is in the sack,
// then Santa walks through a short connecting scene straight into the next room.
import {paint,net,parlor,house,ready} from './route.js'
import {santa,elf} from './sprites.js'
import {wall,parlorRooms} from './rooms.js'
import {roofTop} from './intro.js'
import {drawRig,drawBalloon} from './sleigh.js'
import {W,H} from './view.js'
import {sprite} from './cellar.js'
import {fetchShop,beyond} from './workshop.js'
const ink='#1d1022',wood='#7a4427',lit='#d99a55'
function arch(rect,x,y,w,h,inside){
 rect(x-w/2-6,y-h-7,w+12,h+7,ink);rect(x-w/2-5,y-h-6,w+10,h+6,wood);rect(x-w/2-5,y-h-6,w+10,2,lit)
 rect(x-w/2-1,y-h-1,w+2,h+1,ink);rect(x-w/2,y-h,w,h,inside)
}
export function drawExit(c,g,t){
 const e=g.level.exit
 if(!e||!g.linked)return
 const {rect,glow}=paint(c),{x,y}=e,open=g.cleared
 // The cellar stairs are painted on the wall, so only the arrow is needed.
 if(e.painted&&sprite('wall')){
  if(open){const bob=Math.round(Math.sin(t*6)*3);glow(x,y-30,60,'#ffb85066');for(let i=0;i<7;i++)rect(x-i,y-71-i+bob,i*2+1,1,'#ffe374');rect(x-2,y-84+bob,5,8,'#ffe374')}
  return
 }
 // On the roof the way on is Santa's own sleigh.
 if(e.kind==='sleigh'){
  drawRig(c,x-30,y-8,t,false)
  if(open){const bob=Math.round(Math.sin(t*6)*3);glow(x,y-30,60,'#ffb85066');for(let i=0;i<7;i++)rect(x-i,y-91-i+bob,i*2+1,1,'#ffe374');rect(x-2,y-104+bob,5,8,'#ffe374')}
  return
 }
 arch(rect,x,y,46,84,open?'#3a1d2b':'#24152a')
 if(open){
  glow(x,y-40,70,'#ffb85066')
  if(e.kind==='stairs')for(let i=0;i<7;i++){rect(x-23,y-6-i*9,46,10,i%2?'#8d5130':'#a35f36');rect(x-23,y-6-i*9,46,2,'#ffd27a');rect(x-9,y-5-i*9,18,9,'#a32036')}
  else{rect(x-23,y-60,46,60,'#6a3442');rect(x-23,y-18,46,18,'#a32036');for(const q of [-14,14]){rect(x+q-4,y-58,9,14,ink);rect(x+q-3,y-57,7,12,'#ffcf6a')}}
  const bob=Math.round(Math.sin(t*6)*3)
  for(let i=0;i<7;i++)rect(x-i,y-111-i+bob,i*2+1,1,'#ffe374')
  rect(x-2,y-124+bob,5,8,'#ffe374')
 }else{
  for(let i=0;i<4;i++){rect(x-23+i*12,y-84,11,84,'#5f2f2a');rect(x-23+i*12,y-84,1,84,'#8a4a3a')}
  for(const q of [-62,-20])rect(x-23,y+q,46,5,'#34283d')
  rect(x+12,y-42,6,9,ink);rect(x+13,y-41,4,5,'#ffce66')
 }
}
const FLOOR=292
// The garage is drawn a little larger than the rooms, so its floor meets the one Santa walks on.
const GARAGE=292/250
// Height of the walking surface. Stairs climb between the two landings.
function ground(kind,x){
 if(kind!=='stairs')return FLOOR
 const n=Math.max(0,Math.min(17,Math.floor((x-150)/20)+1))
 return FLOOR-n*9
}
// The way out of the cellar, in pixels of cellar.png: along the floor, up nine painted steps and in at the red door.
const steps=[[589,2858],[610,2802],[635,2748],[660,2700],[678,2652],[697,2604],[719,2556],[740,2508],[756,2460]],FOOT=600,OUT=FOOT+9*50+34
function climb(s){
 if(s<FOOT)return [s-40,2920]
 const u=(s-FOOT)/50,i=Math.floor(u),f=u-i,to=steps[Math.min(8,i)],from=i?steps[Math.min(8,i-1)]:[560,2920]
 if(i>8)return [756+Math.min(34,s-FOOT-450),2460]
 // Each step is a quick lift, then a short walk across the tread.
 const k=Math.min(1,f/.6)
 return [from[0]+(to[0]-from[0])*f,from[1]+(to[1]-from[1])*k*k*(3-2*k)]
}
export class Passage{
 constructor(kind,scene,look){this.look=look;this.scene=scene&&sprite('wall')?scene:null;this.kind=kind;this.t=0;this.x=-24;this.step=0}
 // Santa walks by himself. Holding run or pressing dash hurries him along.
 update(dt,keys){
  this.t+=dt
  if(this.kind==='sleigh'){this.x=-24+this.t*150;const step=Math.floor(this.x/48);if(this.x<200&&step!==this.step){this.step=step;this.foot=true}return this.t>4.6}
  const fast=keys.has('KeyD')||keys.has('ShiftLeft')||keys.has('ShiftRight')
  this.x+=dt*(this.scene?fast?400:280:fast?235:165)
  const step=Math.floor(this.x/(this.scene?50:48));if(step!==this.step){this.step=step;this.foot=true}
  if(this.scene&&this.x>OUT){this.scene=null;this.kind='garage';this.x=-24;this.turn=0;return false}
  if(this.turn!==undefined)this.turn+=dt
  return this.x>(this.scene?OUT:W+26)
 }
 // Santa leaves the cellar up the stairs of Cole's den, in the same painting he fought in. The view climbs with him.
 // Kevin is out of the red door first. Drawn in pixels of cellar.png, shown at two thirds.
 cellar(c){
  const {rect,glow}=paint(c),t=this.t,im=sprite('wall'),kevin=this.x*1.12+225
  const open=Math.max(0,Math.min(1,(kevin-OUT+110)/70)),me=climb(this.x)
  const camY=Math.max(2040,Math.min(2428,me[1]-410))
  c.save();c.imageSmoothingEnabled=true
  c.drawImage(im,0,camY,960,540,0,0,W,H);rect(0,0,W,H,'#0d072058')
  c.scale(2/3,2/3);c.translate(0,-camY)
  for(const [x,y,r] of [[78,2175,130],[892,2175,130],[475,2240,110]])glow(x,y,r+4*Math.sin(t*9+x),'#ffac3558')
  c.font='bold 22px Fredoka,sans-serif';c.textAlign='center';for(const [text,b] of [['TALLER STOOLS',2116],['OR NO COAL!',2142]]){c.fillStyle='#2a120c';c.fillText(text,350,b+2);c.fillStyle='#ffe0a0';c.fillText(text,348,b)}
  const x=723,y=2168,w=134,h=285
  if(open>0){
   // The garage is warm and bright on the other side.
   const den=beyond();rect(x,y,w,h,'#ffc566');if(ready(den))c.drawImage(den,500,90,390,830,x,y,w,h)
   rect(x,y,w,h,'#ffc45a38')
   const leaf=Math.max(16,w*(1-open*.88));c.drawImage(im,x,y,w,h,x+w-leaf,y,leaf,h);rect(x+w-leaf-2,y,2,h,ink)
   c.save();c.globalCompositeOperation='lighter'
   const beam=c.createRadialGradient(780,2360,30,700,2480,430);beam.addColorStop(0,'rgba(255,190,90,'+.42*open+')');beam.addColorStop(1,'rgba(255,170,70,0)')
   c.fillStyle=beam;c.fillRect(230,2000,730,968);c.restore()
   glow(790,2320,170+5*Math.sin(t*6),'#ffc45a55')
  }
  c.imageSmoothingEnabled=false
  const figure=([a,b],z,fade,fn)=>{if(fade<=0)return;c.save();c.globalAlpha=Math.min(1,fade);c.translate(Math.round(a),Math.round(b));c.globalAlpha*=.4;c.fillStyle=ink;c.fillRect(-26,-3,52,5);c.globalAlpha=Math.min(1,fade);c.scale(z,z);fn();c.restore()}
  figure(climb(kevin),2.5,(OUT-kevin)/30,()=>elf(c,0,0,1,true,t,false,0))
  figure(me,2.64,(OUT-this.x)/30,()=>santa(c,0,0,1,0,true,t,'blaster'))
  c.restore()
  for(let i=0;i<18;i++)rect((i*71+t*9)%W,(i*47+t*14)%H,1,1,'#e8d8ff')
 }
 // Up the cellar stairs, across the garage and down into the family's basement.
 garage(c){
  const {rect,glow}=paint(c),t=this.t,den=beyond(),u=Math.max(0,Math.min(1,this.x/W)),w=W*GARAGE,x=-(w-W)*u
  c.save();c.imageSmoothingEnabled=true;rect(0,0,W,H,'#2b3346');if(ready(den))c.drawImage(den,0,0,1920,1002,x,0,w,334*GARAGE)
  glow(x+w/2,38,120+3*Math.sin(t*3),'#ffc45a44');c.imageSmoothingEnabled=false
  // A lit doorway at the far end.
  rect(W-52,FLOOR-128,60,130,ink);rect(W-48,FLOOR-124,60,124,'#7a4427');rect(W-42,FLOOR-118,60,118,'#ffcf7a');glow(W-12,FLOOR-60,120,'#ffb85088')
  for(let i=0;i<22;i++)if(i%22<40){const q=(i*37+t*7)%190;rect(x+(206+(i*53)%236)*GARAGE,(50+q)*GARAGE*.28+34,2,2,'#ffffff55')}
  const figure=(a,k,fn)=>{if(a>W+30)return;c.save();c.translate(Math.round(a),FLOOR+6);c.fillStyle='#1d102266';c.fillRect(-20,-2,40,4);c.scale(k,k);fn();c.restore()}
  figure(this.x*1.12+150,1.25,()=>elf(c,0,0,1,true,t,false,0));figure(this.x,1.32,()=>santa(c,0,0,1,0,true,t,'blaster'))
  const fade=Math.max(0,1-this.turn*3);if(fade)rect(0,0,W,H,'rgba(255,200,110,'+fade+')')
  c.restore()
 }
 // Santa climbs in, the reindeer pull, and off they go after Kevin's balloon.
 takeoff(c){
  const t=this.t,up=Math.max(0,t-2),x=230+up*up*62,y=283-up*up*34-Math.max(0,up-.6)*10
  c.save();c.imageSmoothingEnabled=false;roofTop(c,t)
  const bx=430+t*22,by=110-t*7,{rect}=paint(c),art=drawBalloon(c,bx,by+48,58);if(!art)for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff4d2':'#e8324a';c.beginPath();c.moveTo(bx,by+14);c.ellipse(bx,by,22,26,0,Math.PI*2*i/8,Math.PI*2*(i+1)/8);c.fill()}if(!art){rect(bx-9,by+34,18,12,ink);rect(bx-8,by+35,16,10,'#c98343')}
  c.save();c.translate(bx,by+36);c.scale(.8,.8);elf(c,0,0,-1,false,t,false,0);c.restore();drawBalloon(c,bx,by+48,58,true)
  c.translate(x,y);c.rotate(-Math.min(.3,up*.2));c.scale(1.7,1.7);drawRig(c,0,0,t,up>0)
  if(t<1.5){c.restore();c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(this.x),296);c.scale(2.2,2.2);santa(c,0,0,1,0,true,t,'blaster');c.restore();return}
  c.save();c.translate(-4,-6);c.scale(1.2,1.2);santa(c,0,0,1,0,false,t,'blaster');c.restore();drawRig(c,0,0,t,up>0,true);c.restore()
 }
 draw(c){
  const {rect,glow,piece}=paint(c),t=this.t,{kind}=this
  if(this.scene){this.cellar(c);return}
  if(kind==='garage'){this.garage(c);return}
  if(kind==='sleigh'){this.takeoff(c);return}
  c.save();c.imageSmoothingEnabled=false
  const backdrop=wall(parlorRooms,kind==='stairs'?1:0)
  const den=this.look==='workshop'&&(this.den??=fetchShop()[5])
  if(ready(den)){c.imageSmoothingEnabled=true;c.drawImage(den,0,0,1781,1002,0,0,W,H);rect(0,0,W,H,'#1a0c2755')}
  else if(backdrop)c.drawImage(backdrop,0,0,W,H)
  else{
  rect(0,0,W,H,kind==='stairs'?'#4a2432':'#283f3c')
  for(let x=0;x<W;x+=12){rect(x,0,1,FLOOR,'#1a102455');rect(x+1,0,1,FLOOR,'#ffffff10')}
  rect(0,0,W,9,ink);rect(0,0,W,7,wood);rect(0,6,W,1,lit)
  if(house?.complete&&house.naturalWidth)[[624,487,33,47],[478,294,66,66],[665,471,34,42],[478,294,66,66],[624,487,33,47]].forEach(([sx,sy,sw,sh],i)=>{
   const w=sw*1.15,h=sh*1.15,x=56+i*132-w/2,y=kind==='stairs'?Math.max(34,ground(kind,x+w/2)-210):84
   glow(x+w/2,y+h/2,60,'#ffb14d30');rect(x-5,y-5,w+10,h+10,ink);rect(x-4,y-4,w+8,h+8,wood);rect(x-4,y-4,w+8,1,lit);c.drawImage(house,sx,sy,sw,sh,x,y,w,h)
  })
  }
  for(let x=0;x<W;x+=20){
   const y=ground(kind,x+1)
   if(!backdrop){rect(x,y-58,20,58,'#5b2b27');rect(x+2,y-52,16,46,'#743a2e');rect(x+2,y-52,16,1,'#a85c3b');rect(x,y-62,20,5,ink);rect(x,y-61,20,3,wood)};rect(x,y-61,20,1,lit)
   if(backdrop&&kind==='stairs'){rect(x,y-61,20,3,wood);rect(x,y-61,20,1,lit);rect(x+8,y-58,4,58,ink);rect(x+9,y-58,2,58,wood)}
   rect(x,y,20,H-y,'#3a1d22');rect(x,y,20,3,'#ffd27a');rect(x,y+3,20,7,'#a32036');rect(x,y+10,20,2,ink)
   if(y<FLOOR&&kind==='stairs')for(let j=y+14;j<H;j+=12)rect(x+1,j,18,10,j%24<12?'#57302a':'#4c2926')
  }
  if(!backdrop){
  if(ready(net))for(const x of [122,386])piece(net,293,0,38,60,x-13,kind==='stairs'?ground(kind,x)-128:150,28,46)
  for(const x of [122,386])glow(x,(kind==='stairs'?ground(kind,x)-128:150)+24,48+3*Math.sin(t*11+x),'#ffac3560')
  for(let x=0;x<W;x+=7){const y=14+11*Math.sin((x%120)/120*Math.PI);rect(x,y,8,4,'#265439');if(x%14===0){const k=['#ff4a56','#4ee06f','#57c8ff','#ffd24a'][x/14%4];rect(x+3,y+3,3,3,k);if(Math.sin(t*4+x)>0)glow(x+4,y+4,9,k+'99')}}
  }
  for(const q of [10,W-10]){const y=ground(kind,q);rect(q-12,y-92,24,92,ink);rect(q-9,y-89,18,89,'#e8913c55')}
  c.imageSmoothingEnabled=false
  const figure=(x,y,k,fn)=>{c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);fn();c.restore()}
  // Kevin is always one step ahead.
  const k=this.x*1.12+150
  if(k<W+30)figure(k,ground(kind,k),1.25,()=>elf(c,0,0,1,true,t,false,0))
  figure(this.x,ground(kind,this.x),1.32,()=>santa(c,0,0,1,0,true,t,'blaster'))
  c.restore()
 }
}
