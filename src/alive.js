// A few quiet movements on the painted pictures of the intro (Manny, 2026-12-19): two to four in each, never more.
// Positions are in the 640 x 360 view. Each function is called right after its picture is drawn.
import {elf} from './sprites.js'
const hash=i=>{const s=Math.sin(i*91.7)*43758.5;return s-Math.floor(s)}
const halos={}
function halo(color){
 if(halos[color])return halos[color]
 const m=halos[color]=document.createElement('canvas');m.width=m.height=48
 const c=m.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,color+'d0');g.addColorStop(.35,color+'50');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(0,0,48,48);return m
}
// Painted bulbs, each on its own beat: a glow while bright, a little shade while dim.
export function twinkle(c,list,t,{r=7,color='#ffc24a',dim='#2a120a',size=2}={}){
 const m=halo(color)
 c.save()
 list.forEach(([x,y],i)=>{
  const v=Math.sin(t*(1.6+hash(i)*2.2)+hash(i+50)*7)
  if(v>0){c.globalCompositeOperation='lighter';c.globalAlpha=v*.85;c.drawImage(m,x-r,y-r,r*2,r*2)}
  else{c.globalCompositeOperation='source-over';c.globalAlpha=-v*.5;c.fillStyle=dim;c.fillRect(x-size/2,y-size/2,size,size)}
 });c.restore()
}
export function flicker(c,list,t,color='#ffb04a'){
 c.save();c.globalCompositeOperation='lighter';const m=halo(color)
 list.forEach(([x,y,r],i)=>{c.globalAlpha=.3+.14*Math.sin(t*7+i*2)+.1*Math.sin(t*17.3+i);c.drawImage(m,x-r,y-r,r*2,r*2)});c.restore()
}
// Blocky puffs that rise, grow and drift to the right.
export function smoke(c,list,t,{rise=44,drift=26,size=3,speed=.16,n=5,color='#a996e0',alpha=.5}={}){
 c.save();c.fillStyle=color
 list.forEach(([x,y],j)=>{for(let i=0;i<n;i++){
  const u=(t*speed+i/n+hash(j)*.9)%1,r=size*(.6+u*1.5),px=x+u*u*drift+Math.sin(u*6+j+i)*1.6,py=y-u*rise
  c.globalAlpha=alpha*Math.min(1,u*6)*(1-u)
  c.fillRect(px-r,py-r*.55,r*2,r*1.1);c.fillRect(px-r*.6,py-r,r*1.2,r*2)
 }});c.restore()
}
// Snow that falls behind the glass: each pane is [x, y, w, h].
export function outside(c,panes,t,n=7){
 c.save();c.fillStyle='#eef3ff'
 panes.forEach(([x,y,w,h],j)=>{for(let i=0;i<n;i++){const a=x+(hash(j*13+i)*w+Math.sin(t*1.3+i)*2+w)%w,b=y+(hash(j*7+i+40)*h+t*(9+hash(i)*7))%h;c.globalAlpha=.55+hash(i+j)*.4;c.fillRect(Math.round(a*3)/3,Math.round(b*3)/3,i%3?1:1.6,i%3?1:1.6)}});c.restore()
}
// An elf's shadow hurries past the lit windows. Each window is [middle, top, half its width, bottom], with a round top.
let cast
function shadow(c,windows,t,y,{from,to,every,at=0,voice=1}){
 const u=((t+at)%every)/(every*.8);if(u>1)return
 cast??=Object.assign(document.createElement('canvas'),{width:180,height:180});const s=cast.getContext('2d')
 s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='source-over';s.clearRect(0,0,180,180);s.setTransform(3,0,0,3,90,165);elf(s,0,0,Math.sign(to-from),true,t,false,voice)
 s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='source-in';s.fillStyle='#7a3d12';s.fillRect(0,0,180,180)
 c.save();c.beginPath();for(const [x,top,r,bottom] of windows){c.moveTo(x-r,bottom);c.lineTo(x-r,top+18);c.ellipse(x,top+18,r,18,0,Math.PI,0);c.lineTo(x+r,bottom);c.closePath()}c.clip()
 c.globalAlpha=.85;c.drawImage(cast,from+(to-from)*u-25,y-46-Math.abs(Math.sin(t*9))*1.2,50,50);c.restore()
}
// The workshop from outside: chimney smoke, an elf at the windows, lights on the trees.
const eaves=[[168,181],[129,177],[204,177],[188,177],[147,176],[102,176],[442,175],[487,175],[543,175],[514,175],[458,175],[531,176]]
const firs=[[36,245],[27,175],[16,215],[43,214],[28,143],[43,157],[40,192],[57,171],[56,209],[24,235],[49,232],[18,192],[581,160],[594,173],[605,157],[620,191],[610,244],[598,182],[599,203],[609,143],[628,231],[592,215],[619,215],[588,235]]
export function yardAlive(c,t){
 smoke(c,[[144,44],[433,49],[466,44]],t,{size:4.5,rise:50,drift:44,color:'#b7a3ec'})
 const panes=[[131,192,24,215],[189.5,192,23.5,215],[457.5,182,23.5,215],[515,182,23,215]]
 shadow(c,panes,t,235,{from:88,to:232,every:7});shadow(c,panes,t,229,{from:556,to:416,every:8.5,at:4,voice:4})
 twinkle(c,eaves,t);twinkle(c,firs,t,{r:6})
 flicker(c,[[90,212,20],[261,212,22],[383,212,22],[552,212,20]],t)
}
// The little windmill on the workshop shelf. Its four sails are lifted off the painting once and then turn.
let mill
const hub=[218.1,147.1],K=1672/640
function sails(art){
 if(mill!==undefined)return mill
 const s=art.naturalWidth/1672,make=()=>{const m=document.createElement('canvas');m.width=120;m.height=130;return m}
 const arms=[[[376,290],[478,84],[566,162],[404,308]],[[322,314],[130,197],[208,112],[342,286]],[[336,340],[160,473],[246,550],[350,366]],[[378,360],[510,540],[586,450],[398,338]]]
 const path=c=>{c.beginPath();for(const a of arms){a.forEach(([x,y],i)=>i?c.lineTo(x/6,y/6):c.moveTo(x/6,y/6));c.closePath()}}
 const vane=make(),v=vane.getContext('2d');v.save();path(v);v.clip();v.drawImage(art,510*s,330*s,120*s,130*s,0,0,120,130);v.restore()
 // What was behind them grows in from the edges, then the sides of the red tower go back on top.
 const back=make(),b=back.getContext('2d'),W=120,N=W*130,mask=make(),q=mask.getContext('2d');path(q);q.lineWidth=3.5;q.lineJoin='round';q.fill();q.stroke()
 b.drawImage(art,510*s,330*s,120*s,130*s,0,0,120,130)
 const im=b.getImageData(0,0,120,130),d=im.data,m=q.getImageData(0,0,120,130).data,hole=new Uint8Array(N);for(let p=0;p<N;p++)hole[p]=m[p*4+3]>20?1:0
 const inside=hole.slice();let left=[];for(let p=0;p<N;p++)if(hole[p])left.push(p)
 while(left.length){
  const now=[],next=[]
  for(const p of left){let n=0,r=0,g=0,u=0;const x=p%W,y=p/W|0;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const k=p+j*W+i;if(x+i<0||x+i>=W||y+j<0||y+j>=130||hole[k])continue;if(d[k*4]>110)continue;n++;r+=d[k*4];g+=d[k*4+1];u+=d[k*4+2]}if(n>2)now.push([p,r/n,g/n,u/n]);else next.push(p)}
  if(!now.length)break
  for(const [p,r,g,u] of now){d[p*4]=r;d[p*4+1]=g;d[p*4+2]=u;hole[p]=0}left=next
 }
 for(let p=0;p<N;p++)if(!inside[p])d[p*4+3]=0
 b.putImageData(im,0,0);b.save();path(b);b.clip();b.globalCompositeOperation='source-over'
 b.fillStyle='#24101c';b.beginPath();b.moveTo(54,62);b.lineTo(65,62);b.lineTo(78,100);b.lineTo(40,100);b.fill()
 const g=b.createLinearGradient(42,0,76,0);g.addColorStop(0,'#8f1030');g.addColorStop(.5,'#c8182f');g.addColorStop(1,'#7c0c30');b.fillStyle=g;b.beginPath();b.moveTo(55,62);b.lineTo(64,62);b.lineTo(76,100);b.lineTo(42,100);b.fill();b.restore()
 return mill={vane,back}
}
// Inside the workshop: snow at the windows, a turning windmill, steam from the toy train and lights on the garland.
const garland=[[213,9],[237,13],[405,12],[437,20],[474,41],[513,47],[388,18],[266,21],[355,15],[138,43],[82,46],[460,49],[286,16],[195,37],[559,45],[251,18],[374,21],[181,50],[523,38],[451,31],[165,41],[501,56],[116,38],[153,48],[545,46]]
export function shopAlive(c,t,art){
 const rows=[[97,20],[122,28],[157,27]]
 outside(c,rows.flatMap(([y,h],i)=>[[i?80:86,y,i?28:22,h],[114,y,i?28:21,h],[i?498:503,y,i?28:22,h],[532,y,i?27:21,h]]),t,5)
 const m=sails(art),w=120/K,h=130/K,x=510/K,y=330/K
 c.save();c.imageSmoothingEnabled=true;c.drawImage(m.back,x,y,w,h);c.translate(hub[0],hub[1]);c.rotate(t*.9);c.drawImage(m.vane,x-hub[0],y-hub[1],w,h);c.restore()
 c.save();c.fillStyle='#e0603c';c.fillRect(hub[0]-2,hub[1]-2,4,4);c.fillStyle='#7c0c30';c.fillRect(hub[0]-.8,hub[1]-.8,1.6,1.6);c.restore()
 smoke(c,[[275,166]],t,{size:2.6,rise:26,drift:-14,speed:.4,n:4,color:'#f2e6dc',alpha:.6})
 twinkle(c,garland,t,{r:6});flicker(c,[[109,78,22],[532,78,22],[94,192,16]],t)
}
// One star falls every six seconds or so.
export function shooting(c,t){
 const u=(t%6.5-1.1)/.75
 if(u>0&&u<1){const k=Math.floor(t/6.5),x=70+hash(k+3)*150+u*150,y=20+hash(k)*22+u*38;c.save();for(let i=0;i<16;i++){c.globalAlpha=(1-i/16)*Math.sin(u*Math.PI);c.fillStyle=i<3?'#fff':'#bcd2ff';c.fillRect(x-i*2.6,y-i*.66,i<3?2:1.3,i<3?2:1.3)}c.restore()}
}
// The valley: stars, a shooting star now and then, windows in the village and smoke from its chimneys.
const stars=[[303,9],[274,20],[352,29],[529,29],[513,56],[265,91],[579,77],[47,48],[109,66],[42,48],[171,34],[238,70],[333,100],[487,82],[148,18],[601,10],[385,87],[190,62],[322,66],[497,48]]
const village=[[61,283],[51,296],[70,296],[150,292],[186,291],[187,279],[245,303],[375,292],[392,292],[435,251],[438,325],[487,311],[461,318],[537,283],[512,284],[568,332],[584,332],[575,308],[628,308],[368,256],[170,243],[280,272]]
export function valleyAlive(c,t){
 twinkle(c,stars,t,{r:5,color:'#cfe0ff',dim:'#0a0a46',size:2.4})
 shooting(c,t)
 smoke(c,[[84,259],[168,262],[228,271],[509,255],[616,265]],t,{size:2.2,rise:34,drift:14,speed:.13,color:'#9aa4ea',alpha:.55})
 twinkle(c,village,t*.55,{r:8,color:'#ffae3a',dim:'#3a1a12',size:5})
}
// The children's room. The picture is drawn 858 wide, so the positions are stretched the same way.
const string=[[257,18],[284,4],[218,28],[189,15],[161,27],[144,28],[97,52],[81,52],[80,66],[62,70],[381,18],[409,17],[422,28],[454,16],[479,28],[498,28],[544,52],[560,70],[586,89],[605,95]]
const pine=[[480,121],[505,127],[522,144],[490,165],[480,142],[528,167],[498,181],[514,121],[483,104],[500,161],[509,104],[535,184],[465,185],[486,77],[507,147]]
export function roomAlive(c,t){
 c.save();c.scale(858/640,1)
 outside(c,[[224,48,38,42],[274,48,44,40],[326,48,47,40],[386,48,30,40],[224,100,38,42],[274,100,44,42],[326,100,47,42],[386,100,34,42]],t,6)
 twinkle(c,string,t);twinkle(c,pine,t,{r:6});flicker(c,[[299,176,34],[119,86,24]],t);c.restore()
}
// The living room downstairs: a living fire, candles on the tree and snow at the window.
const candles=[[333,200],[374,175],[403,167],[439,178],[440,208],[334,258],[403,256],[489,260],[371,133],[352,136],[441,152],[403,71],[383,79],[423,76],[480,216]]
export function hearthAlive(c,t){
 c.save();c.globalAlpha=1
 // Tongues of fire in two colours, and sparks.
 for(let i=0;i<9;i++){const x=43+i*4.9,h=9+Math.abs(Math.sin(t*(5+hash(i)*4)+i*2))*13*(1-Math.abs(i-4)/7);for(let j=0;j<h;j+=2){const w=5*(1-j/h)+1;c.globalAlpha=.75;c.fillStyle=j<h*.35?'#fff0a0':j<h*.7?'#ffb52e':'#f0571c';c.fillRect(Math.round(x-w/2+Math.sin(t*8+i+j*.3)*1.2),266-j,w,2)}}
 for(let i=0;i<5;i++){const u=(t*.5+i/5)%1;c.globalAlpha=1-u;c.fillStyle='#ffc84a';c.fillRect(48+hash(i)*32+Math.sin(u*9+i)*3,256-u*24,1.3,1.3)}
 c.restore()
 outside(c,[[190,95,44,27],[190,125,44,38],[190,168,44,36],[242,95,43,27],[242,125,43,38],[242,168,43,36]],t,4)
 twinkle(c,candles,t,{r:9})
}
// The whole house at night: both chimneys smoke.
export function houseAlive(c,t){smoke(c,[[102,12],[538,12]],t,{size:4,rise:26,drift:22,color:'#b9bfe6'})}
