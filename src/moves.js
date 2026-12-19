// Swaying lanterns, rocking toys and turning wheels on the painted walls of the levels (Manny, 2026-12-19).
// Soft things on a plain wall are bent a little in place. Anything with a pattern behind it, such as a lantern, is cut out
// by tools/cut-moves.cjs, so the wall stays still (Manny, 2026-12-19: the plants and lanterns were morphing).
// What moves in each room is listed in src/alive-rooms.js. Positions there are measured from the top left of the painted wall.
import {pic} from './pics.js'
import {twinkle,flicker,smoke,outside} from './alive.js'
const FRAMES=11,smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
const hash=i=>{const s=Math.sin(i*57.3)*43758.5;return s-Math.floor(s)}
// How far each point of the area moves, in view units, at swing p (-1 to 1) or, for a wave, at phase p.
const bend={
 // Hangs from the top: a lantern, a star, a planet.
 sway:(m,u,v,p)=>[p*m.a*smooth(v/.8)*edge(u)*smooth((1-v)/.12),0],
 // Several things on one rail or string, each a little behind the one before.
 wave:(m,u,v,p)=>[Math.sin(p*Math.PI*2-u*9)*m.a*smooth(v/.75)*smooth(Math.min(u,1-u)/.08)*smooth((1-v)/.12),0],
 // Stands on its base and tips to and fro: a rocking horse, a doll.
 rock:(m,u,v,p)=>{const f=edge(u)*smooth(v/.12)*p*m.a/m.h;return [f*(1-v)*m.h,-f*(u-.5)*m.w*(1-v*.4)]},
 // Grows and shrinks upwards: breathing, hopping, a gramophone in full song.
 jig:(m,u,v,p)=>[0,-(p+1)/2*m.a*(1-v)*edge(u)*smooth(v/.18)]
}
const edge=u=>smooth(Math.min(u,1-u)/.2)
let budget=0
// Draws one step of the bent area into its strip. One step per picture drawn keeps the work small.
function step(m,s,im,k){
 if(!s.from&&m.pic){const d=s.cut.piece,z=d.getContext('2d');s.W=d.width;s.H=d.height;s.from=z.getImageData(0,0,s.W,s.H).data;k=s.W/m.w
  for(let i=0;i<s.from.length;i+=4){const a=s.from[i+3]/255;s.from[i]*=a;s.from[i+1]*=a;s.from[i+2]*=a}
  s.strip=document.createElement('canvas');s.strip.width=s.W*FRAMES;s.strip.height=s.H;s.n=0
 }else if(!s.from){
  const W=s.W=Math.round(m.w*k),H=s.H=Math.round(m.h*k),q=document.createElement('canvas');q.width=W;q.height=H
  const x=q.getContext('2d',{willReadFrequently:true});x.drawImage(im,Math.round((m.x-m.w/2)*k),Math.round(m.y*k),W,H,0,0,W,H);s.from=x.getImageData(0,0,W,H).data
  s.strip=document.createElement('canvas');s.strip.width=W*FRAMES;s.strip.height=H;s.n=0
 }
 if(m.pic)k=s.W/m.w
 const {W,H,from}=s,c=s.strip.getContext('2d'),out=c.createImageData(W,H),o=out.data,p=m.kind==='wave'?s.n/FRAMES:s.n/(FRAMES-1)*2-1,f=bend[m.kind]
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
  const [dx,dy]=f(m,x/W,y/H,p),a=Math.max(0,Math.min(W-1.001,x-dx*k)),b=Math.max(0,Math.min(H-1.001,y-dy*k)),X=a|0,Y=b|0,fx=a-X,fy=b-Y,j=(Y*W+X)*4,r=X<W-1?4:0,d=Y<H-1?W*4:0
  for(let q=0;q<4;q++)o[i+q]=(from[j+q]*(1-fx)+from[j+r+q]*fx)*(1-fy)+(from[j+d+q]*(1-fx)+from[j+d+r+q]*fx)*fy
  if(m.pic){const u=o[i+3]/255;if(u)for(let q=0;q<3;q++)o[i+q]/=u}else o[i+3]=255
 }
 c.putImageData(out,s.n*W,0);if(++s.n===FRAMES)s.from=null
}
const blocked=(m,solid,top)=>solid.some(l=>{if(l.crumble||l.brittle)return false;const r=m.kind==='spin'?[m.x-m.r,m.y-m.r,m.r*2,m.r*2]:[m.x-m.w/2,m.y,m.w,m.h];return l.x<r[0]+r[2]&&l.x+l.w>r[0]&&l.y-2<r[1]+r[3]+top&&l.y+12>r[1]+top})
// The piece and the wall behind it, in the colours of the finished wall, which may be darker than the painting or lit by a lamp.
function lift(m,im,k,sheet){
 const [X,Y,w,h]=m.box,sx=m.sx||1/3,sy=m.sy||1/3,make=()=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q}
 const piece=make(),back=make(),a=piece.getContext('2d',{willReadFrequently:true}),b=back.getContext('2d',{willReadFrequently:true})
 a.drawImage(sheet,0,0,w,h,0,0,w,h);const was=a.getImageData(0,0,w,h).data
 a.clearRect(0,0,w,h);a.drawImage(im,X*sx*k,Y*sy*k,w*sx*k,h*sy*k,0,0,w,h);const now=a.getImageData(0,0,w,h),n=now.data
 b.drawImage(sheet,w,0,w,h,0,0,w,h);const wall=b.getImageData(0,0,w,h),d=wall.data
 // finished = painting × gain + a little more that depends on the height, measured on the piece itself.
 const gain=[0,1,2].map(q=>{let N=0,x=0,y=0,xx=0,xy=0;for(let i=0;i<n.length;i+=12)if(was[i+3]===255){const u=was[i+q],v=n[i+q];N++;x+=u;y+=v;xx+=u*u;xy+=u*v}const f=N*xx-x*x;return f>N?Math.max(.2,Math.min(1.2,(N*xy-x*y)/f)):1})
 for(let y=0;y<h;y++){
  const s=[0,0,0];let N=0;for(let v=Math.max(0,y-8);v<Math.min(h,y+9);v++)for(let x=v%3;x<w;x+=3){const i=(v*w+x)*4;if(was[i+3]===255){N++;for(let q=0;q<3;q++)s[q]+=n[i+q]-was[i+q]*gain[q]}}
  for(let x=0;x<w;x++){const i=(y*w+x)*4;for(let q=0;q<3;q++)d[i+q]=d[i+q]*gain[q]+(N?s[q]/N:0);n[i+3]=was[i+3]}
 }
 a.putImageData(now,0,0);b.putImageData(wall,0,0);return {piece,back}
}
// im is the finished wall, k its pixels per view unit, (x, top) where it is drawn. solid lists ledges painted on it, which must stay still.
export function alive(c,im,list,t,{k,x=0,top=0,solid=[],left=-1e9,right=1e9,up=-1e9,down=1e9}){
 if(!list||!im.width)return
 budget=1
 const all=im.moves??=new Map()
 c.save();c.translate(x,top);c.imageSmoothingEnabled=true
 list.forEach((m,i)=>{
  if(m.y!==undefined){const w=(m.w||m.r*2)/2,h=m.h||m.r;if(x+m.x+w<left||x+m.x-w>right||top+m.y+h<up||top+m.y-(m.r||0)>down)return}
  const T=t*(m.f||1)+i*1.7+m.x*.01
  if(m.kind==='cut'){
   // A piece cut out of the wall by tools/cut-moves.cjs: first the wall that was behind it, then the piece itself.
   let s=all.get(m);const [X,Y,w,h]=m.box;if(!s)all.set(m,s={off:blocked({kind:'cut',x:m.x,y:m.y,w:m.w,h:m.h},solid.map(l=>({...l,x:l.x-x})),top)})
   const sheet=!s.off&&pic(m.pic);if(!sheet)return
   if(!s.im){s.im=sheet;if(m.dim){const q=s.im=document.createElement('canvas');q.width=w*2;q.height=h;const z=q.getContext('2d');z.drawImage(sheet,0,0);z.globalCompositeOperation='source-atop';z.fillStyle='rgba(24,12,38,'+m.dim+')';z.fillRect(0,0,w*2,h)}}
   c.save();c.scale(m.sx||1/3,m.sy||1/3)
   if(m.rim!==undefined){c.beginPath();c.rect(m.rim,Y-60,4000,h+120);c.clip()}
   c.imageSmoothingEnabled=false;c.drawImage(s.im,w,0,w,h,X,Y,w,h);c.imageSmoothingEnabled=true
   if(m.arc){
    // Rolls along its curved runners, so it always touches the shelf.
    const a=Math.sin(T*2.1)*m.a,[ax,ay,R]=m.arc;c.translate(ax+R*a*.55,ay-R);c.rotate(a);c.drawImage(s.im,0,0,w,h,X-ax,Y-ay+R,w,h)
   }else{const q=m.squash||1;c.translate(X+w/2,Y+h/2);c.scale(q,1);c.rotate(m.a?Math.sin(T*.7)*m.a:t*m.f);c.scale(1/q,1);c.drawImage(s.im,0,0,w,h,-w/2,-h/2,w,h)}
   c.restore();return
  }
  if(m.pic){
   let s=all.get(m);if(!s)all.set(m,s={off:blocked({...m,kind:'cut',...m.area},solid.map(l=>({...l,x:l.x-x})),top)});if(s.off)return
   if(!s.cut){const sheet=pic(m.pic);if(!sheet||budget--<=0)return;s.cut=lift(m,im,k,sheet)}
   const [X,Y,w,h]=m.box,bends=m.kind!=='hang'
   if(bends&&(!s.strip||s.n<FRAMES)){if(budget-->0)step(m,s,im,k);return}
   c.save();c.scale(m.sx||1/3,m.sy||1/3);c.imageSmoothingEnabled=false;c.drawImage(s.cut.back,X,Y);c.imageSmoothingEnabled=true
   if(bends){const u=m.kind==='wave'?(t*(m.f||1)*.3%1+1)%1:(Math.sin(T*1.7)+1)/2,n=m.kind==='wave'?Math.floor(u*FRAMES)%FRAMES:Math.round(u*(FRAMES-1));c.drawImage(s.strip,n*s.W,0,s.W,s.H,X,Y,w,h)}
   else{c.translate(...m.pivot);c.rotate(Math.sin(T*1.7)*m.a);c.drawImage(s.cut.piece,X-m.pivot[0],Y-m.pivot[1])}
   c.restore();return
  }
  if(m.kind==='spin'){
   let s=all.get(m);if(!s)all.set(m,s={off:blocked(m,solid.map(l=>({...l,x:l.x-x})),top)});if(s.off)return
   c.save();c.translate(m.x,m.y);c.beginPath();c.arc(0,0,m.r,0,7);c.clip();c.rotate(m.a?Math.sin(T*.7)*m.a:t*(m.f||.6));const R=m.r*1.02;c.drawImage(im,(m.x-R)*k,(m.y-R)*k,R*2*k,R*2*k,-R,-R,R*2,R*2);c.restore()
  }else if(bend[m.kind]){
   let s=all.get(m);if(!s)all.set(m,s={off:blocked(m,solid.map(l=>({...l,x:l.x-x})),top)});if(s.off)return
   if(!s.strip||s.n<FRAMES){if(budget-->0)step(m,s,im,k);return}
   const u=m.kind==='wave'?(t*(m.f||1)*.3%1+1)%1:(Math.sin(T*1.7)+1)/2,n=m.kind==='wave'?Math.floor(u*FRAMES)%FRAMES:Math.round(u*(FRAMES-1))
   c.drawImage(s.strip,n*s.W,0,s.W,s.H,Math.round((m.x-m.w/2)*k)/k,Math.round(m.y*k)/k,s.W/k,s.H/k)
  }else if(m.kind==='snow')outside(c,m.at,t,m.n||7)
  else if(m.kind==='glow')flicker(c,m.at,t,m.color)
  else if(m.kind==='stars')twinkle(c,m.at,t,m)
  else if(m.kind==='steam')smoke(c,m.at,t,{size:2.4,rise:26,drift:8,speed:.3,n:4,color:'#f2e6dc',alpha:.5,...m})
  else if(m.kind==='sparks'){c.fillStyle=m.color||'#ffc84a';for(const [a,b,w] of m.at)for(let j=0;j<7;j++){const u=(t*.4+j/7+hash(j))%1;c.globalAlpha=1-u;c.fillRect(a+(hash(j+3)-.5)*w+Math.sin(u*8+j)*3,b-u*(m.rise||34),1.4,1.4)}c.globalAlpha=1}
 });c.restore()
}
