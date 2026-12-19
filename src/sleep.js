// The children are asleep (Manny, 2026-12-17). Noise fills a meter. When it is full the nearest child stirs,
// and everybody plays statues until they settle: the elves freeze too, and nothing but being seen can hurt Santa.
import {inView} from './view.js'
import {hurt} from './hazards.js'
import {paint} from './route.js'
import {pic,stamp} from './pics.js'
const ink='#1d1022'
// How loud things are, how quickly the house forgets, and how long a child takes to stir and settle (seconds).
export const LOUD={ribbon:.03,weapon:.07,dash:.12,bounce:.07,bomb:.26,squeak:.36,ouch:.14,yell:.18}
const CALM=.06,WARN=1.15,LOOK=1.9,REST=2.5,NEAR=520
const busy=['KeyA','KeyD','KeyW','KeyS','Space','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
export const startSleep=level=>level.beds?{noise:0,warn:0,look:0,rest:0,slip:0,kid:null,woken:0}:null
export function noise(g,kind){
 const s=g.sleep
 if(!s||g.fight||g.cleared||s.warn>0||s.look>0||s.rest>0)return
 s.noise=Math.min(1,s.noise+LOUD[kind]*(g.mode.ears??1))
}
export function sleepers(g,dt,keys){
 const s=g.sleep
 if(!s)return
 if(g.fight||g.cleared){s.noise=s.warn=s.look=0;return}
 const p=g.player
 s.rest=Math.max(0,s.rest-dt)
 if(s.warn>0){
  s.warn-=dt
  if(s.warn<=0){s.warn=0;s.look=LOOK;s.slip=0;g.event('peek',s.kid)}
 }else if(s.look>0){
  s.look-=dt
  if(busy.some(k=>keys.has(k)))s.slip+=dt
  if(s.slip>.12){
   // Seen! A pinch of magic dust sends the child back to sleep, but it costs a heart.
   s.look=0;s.noise=0;s.rest=REST;g.hit=0;g.rush=0;hurt(g,'Spotted! Magic dust, quick!')
  }else if(s.look<=0){s.look=0;s.noise=0;s.rest=REST;g.event('settled',s.kid)}
 }else{
  if(s.noise<1){s.noise=Math.max(0,s.noise-CALM*dt);return}
  const far=b=>Math.abs(b.x+b.w/2-p.x),kid=g.level.beds.reduce((a,b)=>far(b)<far(a)?b:a)
  if(far(kid)>NEAR)return
  s.kid=kid;s.warn=WARN;s.woken++;g.event('stir',kid)
 }
}
// While a child looks, the elves hold still. Returns true when the house is frozen.
export function statues(g,dt){
 if(!(g.sleep?.look>0))return false
 for(const e of g.enemies)if(e.rushAt)e.rushAt+=dt
 if(g.nextRush)g.nextRush+=dt
 return true
}
const hairs=['#6b3a1f','#1f1722','#d98a2c','#8a4a2a','#2c2030','#e8c060','#4a2a1c','#a0522d'],skins=['#f6cfa6','#8a5636','#f3c79a','#c68a5a','#6d432c','#f9dcc0','#b5763c','#f0bf94']
const quilts=[['#e8324a','#fff1d6'],['#3d5fb8','#ffd548'],['#2f8a5a','#fff1d6'],['#d8682c','#ffe08a'],['#b5548a','#ffe3ec'],['#4a8a3c','#d8f0a0'],['#6a3b86','#ffd548'],['#2a5d9a','#bfe9ff']]
export function drawBeds(c,g){
 const {rect,glow}=paint(c),t=g.time,s=g.sleep
 const oval=(x,y,q,r,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,q,r,0,0,7);c.fill()}
 for(const l of g.level.platforms){
  if(!l.bounce||!inView(l.x-40,l.y-90,l.w+80,220))continue
  const squash=l.sprung&&t-l.sprung<.35?Math.round(Math.sin((t-l.sprung)*26)*5*(1-(t-l.sprung)/.35)):0,y=l.y+Math.max(0,squash)
  if(l.cushion){
   if(stamp(c,'cushion',Math.round(l.x/10)%4*180,0,180,90,l.x,y,l.w,30))continue
   const k=['#ff6fa0','#57c8ff','#ffd548','#8fe08a'][Math.round(l.x/10)%4]
   rect(l.x-2,y+4,l.w+4,27,ink);rect(l.x,y+5,l.w,24,k);rect(l.x-1,y-1,l.w+2,8,ink);rect(l.x+1,y,l.w-2,6,k);rect(l.x+3,y,l.w-6,2,'#ffffff88');rect(l.x,y+21,l.w,8,'#00000026');oval(l.x+l.w/2,y+16,4,3,'#fff6ec')
   for(const q of [l.x-3,l.x+l.w-2]){rect(q,y+8,5,5,'#ffe08a');rect(q,y+23,5,5,'#ffe08a')}
   continue
  }
  const i=g.level.beds.findIndex(b=>b.x===l.x),n=Math.max(0,i),[quilt,trim]=quilts[n%8],x=l.x,w=l.w,bed=g.level.beds[i]
  const here=s&&s.kid===bed&&i>=0,stir=here&&s.warn>0,up=here&&s.look>0
  if(pic('bed')&&pic('quilts')&&pic('children')){
   // Painted bed, then the child, then the quilt. The king's two beds are lower, so they are drawn at three quarters.
   const k=i<0?.75:1,bx=x+w/2-75*k,by=y-(i<0?37:51),row=n%8
   if(i<0)c.drawImage(pic('bed'),bx,by,150*k,90*k);else stamp(c,'bed',0,0,450,270,bx,by)
   if(i>=0){
    const pose=up?4+Math.floor(t*2.5)%2:stir?2+Math.floor(t*9)%2:Math.floor(t*.9+n*.5)%2
    stamp(c,'children',pose*96,row*96,96,96,bx+50/3,by+13)
   }
   if(i<0)c.drawImage(pic('quilts'),0,(x<5400?6:1)*72,300,72,bx+116/3*k,by+45*k,100*k,24*k);else stamp(c,'quilts',0,row*72,300,72,bx+116/3,by+45)
   if(i<0)continue
   if(!stir&&!up&&!s?.warn)for(let j=0;j<3;j++){const u=(t*.45+j/3+n*.2)%1;c.globalAlpha=1-u;c.font='bold '+(7+u*6)+'px Fredoka,sans-serif';c.textAlign='left';c.fillStyle='#dfe9ff';c.fillText('Z',bx+46+u*16,y-24-u*26);c.globalAlpha=1}
   if(stir||up){const h=y-44,cx=bx+50/3+16;rect(cx-6.5,h-12,13,16,ink);rect(cx-5.5,h-11,11,14,'#fff6ec');c.font='bold 11px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#b5273c';c.fillText(up?'?':'!',cx,h)}
   continue
  }
  // Frame, legs and mattress.
  rect(x-9,y-34,10,74,ink);rect(x-7,y-32,6,70,'#a8642f');rect(x-7,y-32,2,70,'#d9954f');oval(x-4,y-36,6,6,ink);oval(x-4,y-36,4,4,'#ffd27a')
  rect(x+w-1,y-12,10,52,ink);rect(x+w+1,y-10,6,48,'#a8642f');rect(x+w+1,y-10,2,48,'#d9954f');oval(x+w+4,y-13,5,5,ink);oval(x+w+4,y-13,3.4,3.4,'#ffd27a')
  rect(x-2,y+20,w+4,10,ink);rect(x,y+21,w,7,'#8d5130');rect(x,y+21,w,2,'#d9954f')
  rect(x-2,y,w+4,22,ink);rect(x,y+1,w,20,'#fff6ec');rect(x,y+15,w,6,'#d8cfe0')
  // Pillow, then the child, then the quilt on top.
  if(i>=0){
   rect(x+2,y-9,34,12,ink);rect(x+3,y-8,32,10,'#fff');rect(x+3,y-1,32,3,'#d5deef')
   const breathe=Math.sin(t*1.8+n)*.8,hx=x+19+(stir?Math.round(Math.sin(t*38)):0),hy=up?y-27:y-12+breathe*.4
   if(up){rect(hx-9,y-18,19,18,ink);rect(hx-8,y-17,17,17,trim);for(let q=0;q<3;q++)rect(hx-8,y-14+q*6,17,2,quilt)}
   oval(hx,hy,11,10,ink);oval(hx,hy,9.5,8.5,skins[n%8]);oval(hx-1,hy-5,10,5.5,hairs[n%8]);rect(hx-10,hy-5,4,8,hairs[n%8])
   if(n%2)for(const q of [-11,9]){oval(hx+q,hy-1,3.5,4.5,ink);oval(hx+q,hy-1,2.5,3.5,hairs[n%8])}
   if(up){for(const q of [-4,3]){rect(hx+q-1,hy-1,4,4,'#fff');rect(hx+q,hy+1,2,2,ink);rect(hx+q-1,hy-1,4,2,skins[n%8])}oval(hx,hy+6,2,1.6,'#7c3a3a')}
   else{for(const q of [-5,2])rect(hx+q,hy+1,4,1,ink);rect(hx-1,hy+5,3,1,'#b0605a')}
  }
  const q0=i>=0?x+32:x+6
  rect(q0-1,y-6,x+w-q0+2,24,ink);rect(q0,y-5,x+w-q0,22,quilt);rect(q0,y-5,x+w-q0,2,'#ffffff66');rect(q0,y-5,9,22,trim)
  for(let u=q0+14;u<x+w-8;u+=19){rect(u,y,9,9,trim);rect(u+3,y+3,3,3,quilt)}
  rect(q0,y+14,x+w-q0,3,'#00000030')
  if(i<0)continue
  // A night-light, snores, and a question mark when they stir.
  if(!s?.warn&&!up&&!(stir))for(let j=0;j<3;j++){const u=(t*.45+j/3+n*.2)%1;c.globalAlpha=1-u;c.font='bold '+(7+u*6)+'px Fredoka,sans-serif';c.fillStyle='#dfe9ff';c.fillText('Z',x+28+u*16,y-20-u*26);c.globalAlpha=1}
  if(stir||up){const h=up?y-52:y-34;rect(x+13,h-12,13,16,ink);rect(x+14,h-11,11,14,'#fff6ec');c.font='bold 11px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#b5273c';c.fillText(up?'?':'!',x+19.5,h)}
 }
}
// The whole room goes dim and one sleepy lamp shines while a child looks round.
export function drawPeek(c,g,cam,W,camY,H){
 const s=g.sleep
 if(!s||!(s.look>0))return
 const x=s.kid.x+19,y=s.kid.y-26
 c.save();const fog=c.createRadialGradient(x,y,50,x,y,420);fog.addColorStop(0,'rgba(255,220,140,.16)');fog.addColorStop(.35,'rgba(20,24,70,.3)');fog.addColorStop(1,'rgba(10,10,44,.58)')
 c.fillStyle=fog;c.fillRect(cam,camY,W,H);c.restore()
}
// Noise meter: an ear and a row of bars in the bottom corner. Screen coordinates.
export function drawNoise(c,g,H){
 const s=g.sleep
 if(!s||g.fight||g.cleared)return
 const {rect}=paint(c),t=g.time,y=H-27,k=s.warn>0||s.look>0?1:s.noise,hot=k>.7
 rect(8,y-3,134,22,'#24120f');rect(9,y-2,132,20,'#b8793f');rect(11,y,128,16,'#2a1418');for(let u=0;u<132;u+=7)rect(9+u,y-4+(u/7|0)%2,7,3,'#eef6ff')
 c.font='bold 9px Fredoka,sans-serif';c.textAlign='left';c.fillStyle=hot?'#ff8a8a':'#ffdb79';c.fillText(s.look>0?'FREEZE!':'SHHH',16,y+11)
 for(let i=0;i<12;i++){const on=i/12<k,h=4+i*.7;rect(58+i*6.4,y+13-h,5,h,on?(i>8?(Math.sin(t*16)>0?'#ff4a56':'#ff8a8a'):i>5?'#ffc532':'#6fe08a'):'#55343a')}
}
