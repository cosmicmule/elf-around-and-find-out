// Splits the sky of art/valley.png into layers the title animates: a clean sky, the northern lights and the sleigh.
// Runs locally with FFmpeg. node tools/sky-layers.mjs
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const W=1672,H=941,BAND=290
const src=execFileSync('ffmpeg',['-v','error','-i','art/valley.png','-f','rawvideo','-pix_fmt','rgb24','-'],{maxBuffer:1e8})
const at=(x,y)=>(y*W+x)*3
const N=W*BAND,clean=new Float32Array(N*3)
for(let i=0;i<N*3;i++)clean[i]=src[i]
// The sleigh: dark navy inside its box.
const SL=[660,70,1050,222]
const sleigh=new Uint8Array(N),aur=new Uint8Array(N)
for(let y=SL[1];y<SL[3];y++)for(let x=SL[0];x<SL[2];x++){const i=at(x,y);if(src[i+1]<34&&src[i+2]<112&&src[i]<40)sleigh[y*W+x]=1}
// The lights: green as strong as the blue, or white crests over them.
for(let y=0;y<258;y++)for(let x=250;x<1530;x++){
 const i=at(x,y),r=src[i],g=src[i+1],b=src[i+2]
 if(g>40&&g>.45*b&&r<g-15)aur[y*W+x]=1
}
const grow=(m,n)=>{for(let k=0;k<n;k++){const c=m.slice();for(let y=1;y<BAND-1;y++)for(let x=1;x<W-1;x++){const j=y*W+x;if(!c[j]&&(c[j-1]||c[j+1]||c[j-W]||c[j+W]))m[j]=1}}}
// Keep the moon out of the lights.
let mx=0,my=0,mn=0,x0=W,x1=0,y0=BAND,y1=0
for(let y=0;y<BAND;y++)for(let x=700;x<1050;x++){const i=at(x,y);if(src[i]>225&&src[i]-src[i+2]>30&&!sleigh[y*W+x]){mx+=x;my+=y;mn++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
const cx=(x0+x1)/2,cy=(y0+y1)/2,R=Math.max(x1-x0,y1-y0)/2
for(let y=0;y<BAND;y++)for(let x=0;x<W;x++)if(Math.hypot(x-cx,y-cy)<R*1.1)aur[y*W+x]=0
grow(sleigh,4);grow(aur,6)
// Off the moon the sleigh has a pale rim, so take more around it there.
const rim=sleigh.slice();grow(rim,14)
for(let j=0;j<N;j++){const y=Math.floor(j/W),x=j-y*W;if(rim[j]&&x>=SL[0]-12&&x<SL[2]+12&&Math.hypot(x-cx,y-cy)>R*1.02)sleigh[j]=1}
// Snow on the trees stays where it is.
for(let j=0;j<N;j++){const i=j*3;if(aur[j]&&j%W>1400&&src[i]>140&&src[i+2]>=src[i+1])aur[j]=0}
const hole=new Uint8Array(N);for(let j=0;j<N;j++)hole[j]=sleigh[j]|aur[j]
// Moon and its halo are round, so a quarter turn fills what the sleigh covered.
for(let y=0;y<BAND;y++)for(let x=0;x<W;x++){
 const j=y*W+x;if(!sleigh[j]||Math.hypot(x-cx,y-cy)>R*1.06)continue
 for(const [a,b] of [[0,-1],[0,1],[-1,0]]){
  const dx=x-cx,dy=y-cy,sx=Math.round(cx+a*dx-b*dy),sy=Math.round(cy+b*dx+a*dy)
  if(sx<0||sy<0||sx>=W||sy>=BAND)continue
  const k=sy*W+sx;if(hole[k])continue
  for(let c=0;c<3;c++)clean[j*3+c]=src[at(sx,sy)+c];hole[j]=2;break
 }
}
// Everything else: start from the row's sky colour, then smooth into the surroundings.
for(let y=0;y<BAND;y++){
 const row=[];for(let x=250;x<1530;x++)if(!hole[y*W+x]){const i=at(x,y);row.push([src[i]+src[i+1]+src[i+2],i])}
 row.sort((a,b)=>a[0]-b[0]);const m=row[Math.floor(row.length*.4)]?.[1]??at(0,y)
 for(let x=0;x<W;x++)if(hole[y*W+x]===1)for(let c=0;c<3;c++)clean[(y*W+x)*3+c]=src[m+c]
}
const todo=[];for(let j=0;j<N;j++)if(hole[j]===1)todo.push(j)
for(let it=0;it<260;it++)for(const j of todo){
 const y=Math.floor(j/W),x=j-y*W,n=[]
 if(x>0)n.push(j-1);if(x<W-1)n.push(j+1);if(y>0)n.push(j-W);if(y<BAND-1)n.push(j+W)
 for(let c=0;c<3;c++){let s=0;for(const k of n)s+=clean[k*3+c];clean[j*3+c]=s/n.length}
}
const sky=Buffer.alloc(N*3),light=Buffer.alloc(N*3)
for(let j=0;j<N;j++)for(let c=0;c<3;c++){
 sky[j*3+c]=Math.round(clean[j*3+c])
 light[j*3+c]=aur[j]&&!sleigh[j]&&src[j*3]<src[j*3+1]+12&&src[j*3+1]>45&&src[j*3+1]>.5*src[j*3+2]&&Math.hypot(j%W-cx,Math.floor(j/W)-cy)>R*1.5?Math.max(0,src[j*3+c]-clean[j*3+c]):0
}
// The sleigh keeps its shape as an alpha cutout in one dark colour.
const sw=SL[2]-SL[0]+8,sh=SL[3]-SL[1]+8,cut=Buffer.alloc(sw*sh*4)
for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
 const X=x+SL[0]-4,Y=y+SL[1]-4,j=Y*W+X,o=(y*sw+x)*4
 if(!sleigh[j])continue
 const i=at(X,Y),l=src[i]+src[i+1]+src[i+2],lc=clean[j*3]+clean[j*3+1]+clean[j*3+2],ls=8+10+70
 const a=Math.max(0,Math.min(1,(lc-l)/Math.max(30,lc-ls)))
 cut[o]=8;cut[o+1]=10;cut[o+2]=62;cut[o+3]=Math.round(255*Math.min(1,a*1.25))
}
const save=(file,buf,w,h,fmt)=>execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt',fmt,'-s',w+'x'+h,'-i','-',file],{input:buf})
save('art/sky.png',sky,W,BAND,'rgb24');save('art/aurora.png',light,W,BAND,'rgb24');save('art/sleigh.png',cut,sw,sh,'rgba')
console.log(JSON.stringify({moon:[Math.round(cx),Math.round(cy),Math.round(R)],sleigh:[SL[0]-4,SL[1]-4,sw,sh]}))
