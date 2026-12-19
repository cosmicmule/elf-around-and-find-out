// Cuts Manny's approved sleigh picture, art/reference/intro-sleigh-05.png, into layers that can move on their own.
// Usage: node tools/cut-sleigh.cjs && node tools/shrink.cjs
// Full layers are 840 x 560, aligned with each other. Positions in src/santas-sleigh.js are in pixels of the picture.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'))
const cut=async url=>{
 const im=new Image();im.src=url;await im.decode()
 const W=im.naturalWidth,H=im.naturalHeight,N=W*H,make=(w,h)=>{const m=document.createElement('canvas');m.width=w;m.height=h;return m}
 const base=make(W,H),b=base.getContext('2d');b.drawImage(im,0,0);const src=b.getImageData(0,0,W,H).data
 const spread=(m,n)=>{for(let k=0;k<n;k++){const o=m.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const p=y*W+x;if(!o[p]&&(o[p-1]||o[p+1]||o[p-W]||o[p+W]))m[p]=1}}return m}
 const shrink=(m,n)=>{for(let p=0;p<N;p++)m[p]=1-m[p];spread(m,n);for(let p=0;p<N;p++)m[p]=1-m[p];return m}
 const parts=(m,least)=>{ // Keeps only connected areas of a certain size.
  const seen=new Uint8Array(N),out=new Uint8Array(N),q=new Int32Array(N)
  for(let s=0;s<N;s++)if(m[s]&&!seen[s]){let a=0,z=0;q[z++]=s;seen[s]=1;while(a<z){const p=q[a++],x=p%W;for(const n of [x?p-1:-1,x<W-1?p+1:-1,p-W,p+W])if(n>=0&&n<N&&m[n]&&!seen[n]){seen[n]=1;q[z++]=n}}if(z>=least)for(let i=0;i<z;i++)out[q[i]]=1}
  return out
 }
 const area=f=>{const m=make(W,H),c=m.getContext('2d');f(c);const d=c.getImageData(0,0,W,H).data,o=new Uint8Array(N);for(let p=0;p<N;p++)o[p]=d[p*4+3]>127?1:0;return o}
 const poly=pts=>area(c=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.fill()})
 const circles=list=>area(c=>{for(const [x,y,r] of list){c.beginPath();c.arc(x,y,r,0,7);c.fill()}})
 const ink='#1a0a10'
 // Hard edges, fewer colours and a dark outline, so it sits beside the painted pixel art.
 const harden=(m,line=1)=>{
  const c=m.getContext('2d'),im=c.getImageData(0,0,m.width,m.height),d=im.data,w=m.width,h=m.height
  const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
  for(let i=0;i<d.length;i+=4){
   if(d[i+3]<128){d[i+3]=0;continue}
   d[i+3]=255;const p=i/4,q=(bayer[(p%w)%4+(Math.floor(p/w)%4)*4]/16-.5)*9
   for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,Math.round((d[i+k]+q)/17)*17))
  }
  for(let n=0;n<line;n++){
   const solid=new Uint8Array(w*h);for(let p=0;p<w*h;p++)solid[p]=d[p*4+3]?1:0
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x;if(!solid[p]&&((x&&solid[p-1])||(x<w-1&&solid[p+1])||(y&&solid[p-w])||(y<h-1&&solid[p+w]))){d[p*4]=26;d[p*4+1]=10;d[p*4+2]=16;d[p*4+3]=255}}
  }
  c.putImageData(im,0,0);return m
 }
 const gift=(c,x,y,w,h,a,paper,dark,band,dots)=>{
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle=ink;c.fillRect(-w/2-1.5,-h-1.5,w+3,h+3);const g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,paper);g.addColorStop(.7,paper);g.addColorStop(1,dark);c.fillStyle=g;c.fillRect(-w/2,-h,w,h)
  if(dots)for(let i=0;i<Math.floor(w/11)*Math.floor((h-12)/8);i++){c.fillStyle=dots;c.beginPath();c.arc(-w/2+5+i%Math.floor(w/11)*11,-h+13+Math.floor(i/Math.floor(w/11))*8,1.4,0,7);c.fill()}
  c.fillStyle=dark;c.fillRect(-w/2,-h+6,w,2);c.fillStyle='#ffffff55';c.fillRect(-w/2,-h,w,2)
  c.fillStyle=band;c.fillRect(-3,-h,6,h);c.fillRect(-w/2,-h*.55,w,5);c.fillStyle='#0003';c.fillRect(2,-h,1.5,h)
  for(const s of [-1,1]){c.fillStyle=ink;c.beginPath();c.ellipse(s*7,-h-5,8.5,6,s*-.5,0,7);c.fill();c.fillStyle=band;c.beginPath();c.ellipse(s*7,-h-5,7,4.6,s*-.5,0,7);c.fill();c.fillStyle='#0004';c.beginPath();c.ellipse(s*7,-h-4.6,3.4,2,s*-.5,0,7);c.fill()}
  c.fillStyle=band;c.beginPath();c.arc(0,-h-3,3.4,0,7);c.fill();c.restore()
 }
 // The near side: everything below the top edge of the near gold rail. Santa and the presents sit behind it.
 const near=poly([[0,200],[205,200],[205,120],[330,122],[392,170],[416,230],[420,310],[440,360],[486,390],[600,390],[680,404],[730,440],[760,452],[892,470],[980,484],[1050,470],[1100,438],[1160,365],[1215,305],[1262,280],[1330,272],[1400,290],[1400,800],[0,800]])
 // 1. The night sky, its stars and the long rays of the sparkles go.
 const sky=new Uint8Array(N);for(let p=0;p<N;p++){const r=src[p*4],g=src[p*4+1],q=src[p*4+2];sky[p]=r<48&&g<48&&q<80&&q>r+7&&q>g+7?1:0}
 const big=parts(sky,1200),bits=parts(sky,150);let solid=new Uint8Array(N);for(let p=0;p<N;p++)solid[p]=big[p]||bits[p]&&!near[p]?0:1
 const nose=circles([[1260,290,135]]),flares=circles([[1390,567,100],[165,788,100],[1273,795,70]])
 for(let p=0;p<N;p++){const x=p%W,y=p/W|0,rail=y>782&&y<813||y>833&&y<873;if(nose[p]&&!near[p]&&x>1085&&y<432||flares[p]&&!rail&&src[p*4]<125)solid[p]=0} // Halos.
 const open=spread(shrink(solid.slice(),5),5);for(let p=0;p<N;p++)flares[p]|=nose[p]
 for(let p=0;p<N;p++)if(flares[p]&&!open[p])solid[p]=0
 solid=shrink(parts(solid,3000),1)
 // 2. Fills a hole from its edges inwards, with a little grain.
 const fill=(d,hole)=>{
  hole=hole.slice();let left=[];for(let p=0;p<N;p++)if(hole[p])left.push(p)
  while(left.length){const next=[],now=[];for(const p of left){let n=0,r=0,g=0,q=0;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++){const k=p+y*W+x;if(!hole[k]){n++;r+=d[k*4];g+=d[k*4+1];q+=d[k*4+2]}}if(n>3)now.push([p,r/n,g/n,q/n]);else next.push(p)}
   if(!now.length)break
   for(const [p,r,g,q] of now){const j=1+(Math.random()-.5)*.1;d[p*4]=r*j;d[p*4+1]=g*j;d[p*4+2]=q*j;hole[p]=0}left=next}
 }
 const image=(d,mask)=>{const m=make(W,H),c=m.getContext('2d'),o=c.createImageData(W,H);for(let p=0;p<N;p++)if(mask[p]){o.data[p*4]=d[p*4];o.data[p*4+1]=d[p*4+1];o.data[p*4+2]=d[p*4+2];o.data[p*4+3]=255}c.putImageData(o,0,0);return m}
 const and=(a,q)=>a.map((v,p)=>v&&q[p]?1:0),not=(a,q)=>a.map((v,p)=>v&&!q[p]?1:0)
 const balls=[[748,577,45],[691,642,48],[806,642,48]],bells=circles(balls.concat([[748,529,13],[728,597,12],[798,597,12]]))
 const clean=src.slice();fill(clean,spread(bells.slice(),3)) // The body without its bells.
 const ribbon=poly([[597,440],[616,418],[690,420],[722,452],[772,452],[802,420],[884,416],[894,445],[888,522],[866,537],[822,530],[852,562],[906,624],[866,620],[852,660],[798,594],[772,546],[746,522],[722,546],[696,586],[640,660],[630,620],[586,626],[640,562],[676,534],[624,536],[600,516]])
 const red=ribbon.map((v,p)=>v&&clean[p*4]>clean[p*4+1]*2.1&&clean[p*4]>70?1:0),bow=and(ribbon,spread(shrink(spread(parts(red,400),9),9),2))
 {const gaps=bow.map(v=>1-v),wide=parts(gaps,400);for(let p=0;p<N;p++)if(gaps[p]&&!wide[p])bow[p]=1}
 // Behind the bow: crimson below, with the gold rail carried across.
 const patch=make(W,H),pc=patch.getContext('2d');pc.putImageData(new ImageData(clean.slice(),W,H),0,0)
 const hole=spread(bow.slice(),3),holes=spread(bells.slice(),3).map((v,p)=>v&&p/W<680?1:0);{const o=pc.getImageData(0,0,W,H),e=o.data
  for(let p=0;p<N;p++)if(hole[p]||holes[p]){const x=p%W,y=p/W|0,k=.75+.35*Math.max(0,1-Math.abs(y-600)/120)+(Math.random()-.5)*.16;e[p*4]=92*k;e[p*4+1]=7*k;e[p*4+2]=13*k;if(y<400+(x-590)*.28){e[p*4]=120*k;e[p*4+1]=10*k;e[p*4+2]=30*k}}pc.putImageData(o,0,0)}
 const rail=new Path2D('M592 398 C640 402 680 410 716 434 C748 462 800 470 900 486');pc.save();const clip=make(W,H),cc=clip.getContext('2d');cc.lineCap='round'
 for(const [w,color,dy] of [[34,ink,0],[29,'#8a3f08',0],[24,'#d07a12',-1],[15,'#ffb62e',-3],[5,'#ffec9a',-6],[3,'#7a3a08',6]]){cc.save();cc.translate(0,dy);cc.lineWidth=w;cc.strokeStyle=color;cc.stroke(rail);cc.restore()}
 const cd=cc.getImageData(0,0,W,H);for(let p=0;p<N;p++)if(!hole[p]&&!holes[p])cd.data[p*4+3]=0;cc.putImageData(cd,0,0);pc.drawImage(clip,0,0);pc.restore()
 const bare=pc.getImageData(0,0,W,H).data
 // 3. Every bulb, lit as painted. Underneath it stays in place, switched off.
 const bulbs=[[212,438],[297,407],[340,507],[421,513],[462,590],[557,553],[918,566],[1019,562],[989,620],[1091,594],[1200,474],[1168,533]],R=50
 const lamps=make(R*2*bulbs.length,R*2),l=lamps.getContext('2d')
 const whole=image(bare,solid)
 bulbs.forEach(([x,y],i)=>{
  const t=make(R*2,R*2),c=t.getContext('2d');c.drawImage(whole,R-x,R-y);c.globalCompositeOperation='destination-in'
  const g=c.createRadialGradient(R,R,0,R,R,R);g.addColorStop(0,'#000');g.addColorStop(.6,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,R*2,R*2);l.drawImage(t,i*R*2,0)
  for(let v=-R;v<R;v++)for(let u=-R;u<R;u++){const far=Math.hypot(u,v)/R,p=((y+v)*W+x+u)*4;if(far>=1||!solid[p/4])continue;const s=far<.6?1:(1-far)/.4,r=bare[p],gr=bare[p+1],q=bare[p+2],grey=(r+gr+q)/3,core=Math.hypot(u/.8,v)<32
   for(const [k,w] of [[0,r],[1,gr],[2,q]]){const dark=core?w*.3+grey*.08:w*.62;bare[p+k]=w+(dark-w)*s}}
 })
 // 4. Runners and their legs stay on the ground while the body rides above them.
 const strut=area(c=>{for(const q of [[[388,694],[438,694],[360,842],[286,842]],[[556,710],[606,710],[560,792],[502,792]],[[912,710],[966,710],[1046,842],[988,842]],[[1068,704],[1118,704],[1174,792],[1120,792]]]){c.beginPath();for(const [x,y] of q)c.lineTo(x,y);c.fill()}})
 const under=poly([[0,711],[1268,711],[1268,540],[1536,540],[1536,1024],[0,1024]])
 const belly=poly([[240,600],[300,660],[350,690],[430,708],[700,712],[1080,710],[1150,694],[1268,620],[1268,400],[240,400]])
 const low=and(solid,under),runners=low.map((v,p)=>v||(strut[p]&&solid[p]&&!belly[p])?1:0);spread(strut,7);const legs=not(and(solid,strut),belly),body=parts(not(not(solid,runners),legs),3000)
 // 5. The near side: everything below the top edge of the near gold rail. Santa sits behind it.
 const green=new Uint8Array(N);for(let p=0;p<N;p++){const r=bare[p*4],g=bare[p*4+1],q=bare[p*4+2];green[p]=body[p]&&p/W>225&&g>q*1.15&&g>r*1.02&&g>26&&!(p%W<262&&p/W<340)?1:0}
 const sprig=and(spread(parts(green,60),1),body)
 // More presents: some behind the sack at the back, some on the floor in front of Santa. Painted small, for chunky pixels.
 const pile=list=>{const m=make(W>>1,H>>1),c=m.getContext('2d');for(const q of list)gift(c,...q);harden(m);const o=make(W,H),k=o.getContext('2d');k.imageSmoothingEnabled=false;k.drawImage(m,0,0,W,H);return o}
 const behind=pile([[78,166,44,46,-.3,'#3f8fe8','#1b4a96','#ffd45a','#a8d4ff'],[124,150,40,46,.2,'#9a55dc','#54248f','#ffd45a','#d3b0ff'],[66,186,34,30,-.5,'#ffb93a','#b56712','#d8283e']])
 const inside=pile([[462,262,48,62,-.1,'#2fa35a','#125a30','#f04a52','#8fe0a0'],[548,256,44,60,.14,'#9a55dc','#54248f','#ffd45a','#d3b0ff'],[506,268,52,58,.03,'#3f8fe8','#1b4a96','#fff2d0','#a8d4ff']])
 {const m=image(bare,body),c=behind.getContext('2d');c.drawImage(m,0,0)}
 const small=(m,x=0,y=0,w=W,h=H)=>{const k=840/1536,o=make(Math.round(w*k),Math.round(h*k)),c=o.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(m,x,y,w,h,0,0,o.width,o.height);return o.toDataURL()}
 const bell=([x,y,r],i)=>{const t=make(100,124),c=t.getContext('2d'),m=circles([[x,y,r],[i?x+(i===1?37:-8):748,i?597:529,12]]);for(const [j,q] of balls.entries())if(j<i&&j===0){const o=circles([q]);for(let p=0;p<N;p++)if(o[p])m[p]=0}c.drawImage(image(src,m),50-x,62-y);return t}
 const peal=make(300,124),k=peal.getContext('2d');balls.forEach((q,i)=>k.drawImage(bell(q,i),i*100,0))
 return {'sleigh-back':small(behind),'sleigh-gifts':small(inside),'sleigh-front':small(image(bare,and(body,near))),'sleigh-runners':small(image(src,runners)),'sleigh-garland':small(image(bare,sprig)),
  'sleigh-bow':small(image(clean,bow),580,400,340,280),'sleigh-bells':small(peal,0,0,300,124),'sleigh-lights':small(lamps,0,0,lamps.width,R*2)}
}
;(async()=>{
 const b=await require('playwright').chromium.launch(),p=await b.newPage(),files=await p.evaluate(cut,'data:image/png;base64,'+fs.readFileSync('art/reference/intro-sleigh-05.png').toString('base64'));await b.close()
 fs.mkdirSync('art/intro',{recursive:true});for(const n in files)fs.writeFileSync('art/intro/'+n+'.png',Buffer.from(files[n].split(',')[1],'base64'))
})()
