// Santa crashes out of the coal chute into the cellar at the end of the intro (Manny, 2026-12-19: it was a still picture).
// Codex's painting art/cellar/fall.png, cut into layers by tools/cut-fall.cjs. Everything here is in pixels of the painting.
import {sprite} from './cellar.js'
import {flap} from './sprites.js'
export const HIT=2.2 // When he lands, in seconds of the scene.
const OUT=.42,names=['fall-room','fall-santa','fall-arm-l','fall-arm-r','fall-sack','fall-lamp','fall-pile','fall-lumps']
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,u)=>a+(b-a)*u
export const landingReady=()=>names.every(sprite)
// Corners of the layers, printed by the tool.
const SANTA=[437,234],ARML=[371,271],ARMR=[672,256],PILE=[447,484]
let cloud
function puff(c,x,y,r,a){
 if(a<=0||r<=0)return
 if(!cloud){cloud=document.createElement('canvas');cloud.width=cloud.height=32;const q=cloud.getContext('2d');for(const [col,d] of [['#7d6283',0],['#a5859a',-2],['#c8a5a6',-5]])for(const [i,j,k] of [[10,18,8],[21,18,9],[15,11,8],[16,21,9]]){q.fillStyle=col;q.beginPath();q.arc(i+d*.5,j+d,k+d*.7,0,7);q.fill()}}
 c.globalAlpha=Math.min(1,a);c.drawImage(cloud,x-r,y-r,r*2,r*2);c.globalAlpha=1
}
const lump=(c,i,x,y,a,k=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.drawImage(sprite('fall-lumps'),i%9*60,0,60,60,-30,-30,60,60);c.restore()}
// Draws a layer whose corner is (a, b) in the painting, turned and stretched about (x, y).
function part(c,name,a,b,x,y,turn=0,sx=1,sy=1){c.save();c.translate(x,y);c.rotate(turn);c.scale(sx,sy);c.drawImage(sprite(name),a-x,b-y);c.restore()}
// `bonk` is when the last lump drops on his hat.
export function landing(c,t,{talk=false,bonk=99}={}){
 const u=t-HIT,hit=Math.max(0,u),wob=u>0?Math.exp(-u*4.5):0,b=t-bonk,knock=b>0?Math.exp(-b*7)*Math.cos(b*20):0
 c.save();c.imageSmoothingEnabled=true
 const k=u>0?5*Math.exp(-u*6):0;c.translate(-6+Math.sin(t*70)*k,-4+Math.cos(t*83)*k);c.scale(652/1280,368/720)
 c.drawImage(sprite('fall-room'),0,0)
 // The lantern swings on its hook, hardest just after the crash.
 const g=c.createRadialGradient(637,85,8,637,85,150);g.addColorStop(0,'rgba(255,190,80,'+(.34+Math.sin(t*9)*.05)+')');g.addColorStop(1,'rgba(255,170,60,0)');c.fillStyle=g;c.fillRect(480,0,310,240)
 part(c,'fall-lamp',604,24,635,22,Math.sin(t*3.6)*(.05+.2*Math.exp(-hit*.9)*(u>0)))
 // Coal keeps tumbling out of the chute and bounces off the pile.
 for(let i=0;i<11;i++){const v=(t*(1.05+i%3*.12)+i/11*1.7)%1.7,d=i*53%110-40,fall=.62
  if(v<fall){const q=v/fall;lump(c,i,322+q*(40+d*.5),170+q*q*(285+i%4*12),t*4+i,.62)}
  else if(v<1){const q=(v-fall)/.38;lump(c,i,362+d*.5+q*(i%2?-46:-70),455+i%4*12-Math.sin(q*Math.PI)*38+q*40,t*4+i,.62*(1-q*.35))}}
 // Dust hangs in the light.
 for(let i=0;i<9;i++){const q=(t*.16+i/9)%1;puff(c,300+i*83+Math.sin(t*.7+i)*14,520-q*150,26+q*34,Math.sin(q*Math.PI)*.4)}
 // Santa shoots out of the chute, lands on his seat and bounces.
 const fly=clamp((u+OUT)/OUT)
 if(u>-OUT){
  const sq=u>0?1+.15*wob*Math.cos(u*17)-.05*Math.abs(knock):1,rest=u>1?Math.sin(t*2.6)*.008:0,hop=u>0?Math.abs(Math.sin(u*8.5))*20*Math.exp(-u*5):0
  c.save();c.translate(mix(330,600,fly),mix(150,548,fly*fly)-hop);const size=mix(.4,1,fly);c.rotate((1-fly)*-1.5+wob*Math.sin(u*13)*.05+knock*.03);c.scale(size*(2-sq-rest),size*(sq+rest));c.translate(-600,-548)
  const wave=u>0?.34*Math.exp(-u*1.1)*Math.sin(u*15)+(talk?Math.sin(t*11)*.1:Math.sin(t*2.6)*.025)+knock*.2:Math.sin(t*30)*.3
  c.drawImage(sprite('fall-santa'),SANTA[0],SANTA[1]);part(c,'fall-arm-l',ARML[0],ARML[1],474,372,wave);part(c,'fall-arm-r',ARMR[0],ARMR[1],706,350,-wave)
  // His mouth closes between words.
  if(u>.55&&b<0&&!flap(talk)){c.fillStyle='#e58a72';c.beginPath();c.ellipse(623,378,13.5,20,0,0,7);c.fill();c.fillStyle='#5a1a22';c.fillRect(614,375,19,4);c.fillRect(611,372,4,4);c.fillRect(632,372,4,4)}
  c.restore()
 }
 c.drawImage(sprite('fall-pile'),PILE[0],PILE[1])
 // His sack follows half a second later, bounces twice and slumps against the wall.
 const s=u-.15
 if(s>0){
  const A=.5,B=.45,C=.28;let x,y,r=0,q=1
  if(s<A){const v=s/A;x=mix(330,860,v);y=mix(170,575,v*v)-Math.sin(v*Math.PI)*130;r=-2+v*2;q=mix(.5,1,v)}
  else if(s<A+B){const v=(s-A)/B;x=mix(860,925,v);y=575-Math.sin(v*Math.PI)*95;r=Math.sin(v*Math.PI)*.22}
  else if(s<A+B+C){const v=(s-A-B)/C;x=mix(925,945,v);y=575-Math.sin(v*Math.PI)*26;r=-Math.sin(v*Math.PI)*.08}
  else{x=945;y=575}
  const e=s>A?Math.min(...[A,A+B,A+B+C].filter(z=>s>=z).map(z=>s-z)):9,f=.14*Math.exp(-e*9)*Math.cos(e*18)
  part2(c,'fall-sack',x,y,r,q*(1+f),q*(1-f))
 }
 // The crash throws coal and dust up.
 if(u>0&&u<1.5){
  for(let i=0;i<16;i++){const a=-.25-i/15*2.65,v=420+i*97%300,x=600+Math.cos(a)*v*u*1.1,y=520+Math.sin(a)*v*u*1.25+900*u*u;if(y<610)lump(c,i,x,y,u*9+i,.5+i%4*.15)}
  for(let i=0;i<26;i++){const a=-(i*.618%1)*Math.PI,v=.5+i*.37%1,q=clamp(u/(.8+i*.23%.6)),o=1-(1-q)*(1-q);puff(c,600+Math.cos(a)*(150+300*v*o),560+Math.sin(a)*170*v*o,(26+i*7%22)+o*46,(1-q)*.9)}
 }
 // One more for luck, right on the hat.
 if(b>-.45&&b<1){if(b<0){const v=(b+.45)/.45;lump(c,0,585,-40+v*v*285,v*5,.9)}else{const x=585+b*330,y=245-b*420+b*b*1150;lump(c,0,x,y,5+b*8,.9)}}
 if(b>0&&b<.45)for(const a of [-2.3,-1.57,-.85]){c.save();c.translate(585,245);c.rotate(a);c.fillStyle='#2a1420';c.fillRect(40+b*70,-6,34,12);c.fillStyle='#ffe23a';c.fillRect(43+b*70,-3,28,6);c.restore()}
 c.restore()
 if(u>-OUT&&u<-OUT+.12||u>0&&u<.1){c.globalAlpha=.55;c.fillStyle='#fff';c.fillRect(0,0,640,360);c.globalAlpha=1}
}
// The sack is held by the middle of its underside.
function part2(c,name,x,y,turn,sx,sy){const im=sprite(name);c.save();c.translate(x,y);c.translate(0,-im.naturalHeight/2);c.rotate(turn);c.translate(0,im.naturalHeight/2);c.scale(sx,sy);c.drawImage(im,-im.naturalWidth/2-6,-im.naturalHeight);c.restore()}
