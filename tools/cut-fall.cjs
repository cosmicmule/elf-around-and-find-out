// Cuts Codex's picture of Santa landing in the cellar (art/cellar/fall.png) into layers, so the landing can move
// (Manny, 2026-12-19: it was a still picture). Usage: node tools/cut-fall.cjs && node tools/shrink.cjs
// src/landing.js draws them. It needs the corner of each layer, which this prints.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'))
// Rough outlines in pixels of the picture. tools/cutout.js finds the exact edge near them.
const A=p=>p.map(([x,y])=>[350+x/3,200+y/3]),B=p=>p.map(([x,y])=>[810+x/4,200+y/4]),C=p=>p.map(([x,y])=>[540+x/6,y/6])
const ring=(x,y,r)=>Array.from({length:24},(_,i)=>[x+Math.cos(i*Math.PI/12)*r,y+Math.sin(i*Math.PI/12)*r])
const santa=A([[60,400],[70,370],[85,360],[65,330],[70,300],[115,290],[110,250],[140,228],[180,245],[190,222],[235,215],[258,245],[262,295],[320,275],[362,290],[358,330],[318,360],[325,392],[370,378],[420,420],[425,450],[500,480],[530,465],[480,430],[470,380],[485,345],[515,330],[535,275],[460,235],[400,255],[350,215],[345,150],[385,105],[440,100],[490,145],[560,120],[640,110],[730,140],[800,180],[870,170],[930,210],[935,280],[905,345],[930,375],[970,430],[975,380],[1010,335],[1065,325],[1055,295],[1005,275],[1015,235],[1060,232],[1105,245],[1115,175],[1160,160],[1185,185],[1230,175],[1240,215],[1290,225],[1298,260],[1290,285],[1305,320],[1285,345],[1225,350],[1205,380],[1180,385],[1190,470],[1140,530],[1125,580],[1105,610],[1130,680],[1190,655],[1240,660],[1225,620],[1245,560],[1310,520],[1390,535],[1425,600],[1425,700],[1395,780],[1365,860],[1310,890],[1290,920],[1220,945],[1190,965],[1100,960],[1070,1000],[1010,960],[975,985],[950,930],[920,880],[820,870],[770,960],[735,975],[680,1000],[660,1020],[600,1015],[560,1045],[500,1000],[440,990],[420,930],[355,910],[330,880],[290,840],[290,780],[320,740],[330,690],[290,620],[215,570],[220,500],[195,490],[200,450],[155,425],[90,435]])
const spec={
 santa,
 sack:B([[30,400],[45,350],[100,335],[115,300],[160,270],[200,255],[290,255],[370,285],[330,255],[300,210],[250,165],[200,155],[150,200],[95,250],[40,215],[40,170],[95,145],[140,155],[200,130],[270,150],[330,205],[370,260],[400,260],[355,150],[370,95],[460,85],[490,35],[590,40],[650,100],[660,150],[740,170],[790,250],[770,320],[700,335],[590,325],[580,350],[700,350],[800,375],[900,450],[945,560],[960,680],[920,830],[850,920],[740,985],[560,995],[430,960],[330,905],[200,820],[130,700],[100,590],[110,520],[190,440],[210,370],[300,320],[200,305],[140,340],[145,400],[100,445],[50,440]]),
 lamp:C([[545,130],[600,130],[610,205],[685,210],[690,275],[735,300],[800,350],[800,400],[760,405],[760,640],[790,660],[780,710],[700,745],[640,765],[635,815],[535,820],[525,760],[450,715],[420,690],[430,640],[420,400],[385,390],[385,350],[480,280],[480,210],[535,200]]),
}
const lumps=[[303,332,28],[364,388,20],[322,440,24],[423,249,20],[774,203,19],[798,336,23],[841,464,18],[880,495,29],[968,478,18]]
const arms={l:A([[0,180],[300,180],[372,290],[432,415],[425,470],[300,620],[180,640],[0,560]]),r:A([[960,130],[1400,130],[1400,400],[1250,480],[1200,600],[1125,560],[1118,480],[1060,400],[965,425]])}
const pile=A([[290,850],[330,890],[440,1000],[560,1050],[680,1000],[770,960],[820,868],[930,875],[985,985],[1070,1000],[1190,965],[1300,900],[1300,1240],[290,1240]])
;(async()=>{
 const browser=await require('playwright').chromium.launch(),page=await browser.newPage();page.on('console',m=>console.log(m.text()));await page.addScriptTag({path:'tools/cutout.js'})
 const out=await page.evaluate(async({url,spec,lumps,arms,pile,rings})=>{
  const im=new Image();im.src=url;await im.decode();const W=1280,H=720,N=W*H
  const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d',{willReadFrequently:true})
  const c=make(W,H);c.drawImage(im,0,0);const d=c.getImageData(0,0,W,H).data
  const area=p=>{const z=make(W,H);z.beginPath();p.forEach(q=>z.lineTo(...q));z.fill();const a=z.getImageData(0,0,W,H).data,m=new Uint8Array(N);for(let q=0;q<N;q++)m[q]=a[q*4+3]>120?1:0;return m}
  const grow=(m,n)=>{let o=m;for(let k=0;k<n;k++){const p=o.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const q=y*W+x;if(!o[q]&&(o[q-1]||o[q+1]||o[q-W]||o[q+W]))p[q]=1}o=p}return o}
  const flip=m=>m.map(v=>1-v)
  const trace=(p,loose)=>{
   const m=area(p),inner=flip(grow(flip(m),loose)),outer=grow(m,loose)
   let a=W,b=H,e=0,f=0;for(let q=0;q<N;q++)if(outer[q]){const x=q%W,y=q/W|0;a=Math.min(a,x);b=Math.min(b,y);e=Math.max(e,x);f=Math.max(f,y)}
   a=Math.max(0,a-8);b=Math.max(0,b-8);e=Math.min(W,e+9);f=Math.min(H,f+9);const w=e-a,h=f-b,u=new Uint8Array(w*h)
   for(let i=0;i<w*h;i++){const q=((i/w|0)+b)*W+i%w+a;u[i]=inner[q]?1:outer[q]?0:2}
   const got=cutout(c.getImageData(a,b,w,h).data,w,h,u),on=new Uint8Array(N);for(let i=0;i<w*h;i++)if(got[i])on[((i/w|0)+b)*W+i%w+a]=1
   // Only the largest piece, with its small holes closed.
   const seen=new Uint8Array(N);let best=[];for(let s=0;s<N;s++)if(on[s]&&!seen[s]){const l=[s];seen[s]=1;for(let i=0;i<l.length;i++)for(const n of [l[i]-1,l[i]+1,l[i]-W,l[i]+W])if(on[n]&&!seen[n]){seen[n]=1;l.push(n)}if(l.length>best.length)best=l}
   on.fill(0);for(const q of best)on[q]=1;return on
  }
  const cord=area(spec.sack)
  const cut={santa:trace(spec.santa,4),sack:trace(spec.sack,2),lamp:trace(spec.lamp,2)};rings.forEach((p,i)=>cut['lump'+i]=trace(p,6))
  for(let q=0;q<N;q++)if(cord[q]&&q%W<912&&(q/W|0)<312)cut.sack[q]=1 // The thin cords, as outlined.
  // What the room looks like without them, plus the small specks, the yellow marks and the streaks under the sack.
  const gone=new Uint8Array(N);for(const k in cut)for(let q=0;q<N;q++)gone[q]|=cut[k][q]
  const dusty=area([[235,200],[380,175],[470,170],[860,170],[860,210],[1060,430],[1060,520],[900,540],[860,500],[420,410],[370,480],[235,470]]),L=q=>d[q*4]*.3+d[q*4+1]*.5+d[q*4+2]*.2
  const sum=new Float64Array((W+1)*(H+1));for(let y=0;y<H;y++)for(let x=0,r=0;x<W;x++){r+=L(y*W+x);sum[(y+1)*(W+1)+x+1]=sum[y*(W+1)+x+1]+r}
  const mean=(x,y,r)=>{const a=Math.max(0,x-r),b=Math.max(0,y-r),e=Math.min(W,x+r+1),f=Math.min(H,y+r+1);return (sum[f*(W+1)+e]-sum[b*(W+1)+e]-sum[f*(W+1)+a]+sum[b*(W+1)+a])/(e-a)/(f-b)}
  const bits=new Uint8Array(N);for(let q=0;q<N;q++)if(dusty[q]){const x=q%W,y=q/W|0,r=d[q*4],g=d[q*4+1],b=d[q*4+2];if(L(q)<mean(x,y,14)-26&&L(q)<75||r>200&&g>170&&b<90)bits[q]=1}
  const streak=area([[868,380],[955,395],[950,425],[900,470],[860,470]]);for(let q=0;q<N;q++)if(streak[q]&&L(q)>150)bits[q]=1
  const hole=grow(gone,5),small=grow(bits,2);for(let q=0;q<N;q++)hole[q]|=small[q]
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(y>=545||y<3)hole[y*W+x]=0
  const keep=area(pile),b=d.slice(),todo=hole.slice()
  // Fills the hole patch by patch with the best matching piece of the same wall (the idea known as exemplar filling).
  const R=5,src=[];for(let y=180;y<545;y+=1)for(let x=240;x<1062;x+=2){let ok=true;for(let j=-R;j<=R&&ok;j+=R)for(let i=-R;i<=R;i+=1)if(hole[(y+j)*W+x+i]||keep[(y+j)*W+x+i]){ok=false;break}if(ok)src.push(y*W+x)}
  const high=[];for(let y=45;y<180;y++)for(let x=560;x<800;x++){let ok=true;for(let j=-R;j<=R&&ok;j++)for(let i=-R;i<=R;i+=1)if(hole[(y+j)*W+x+i]){ok=false;break}if(ok)high.push(y*W+x)}
  console.log('sources',src.length,high.length);let left=0;for(let q=0;q<N;q++)left+=todo[q]
  const conf=new Float32Array(N);for(let q=0;q<N;q++)conf[q]=todo[q]?0:1
  let edge=new Set();const onEdge=q=>todo[q]&&(!todo[q-1]||!todo[q+1]||!todo[q-W]||!todo[q+W]);for(let q=W;q<N-W;q++)if(onEdge(q))edge.add(q)
  const score=q=>{let s=0,g=0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const k=q+j*W+i;s+=conf[k]||0}return s}
  while(edge.size){let best=-1,at;for(const q of edge){const s=score(q);if(s>best){best=s;at=q}}
   const y=at/W|0,x=at%W,known=[];for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const k=at+j*W+i;if(k>=0&&k<N&&!todo[k])known.push(j*W+i)}
   const list=y<180&&x>520?high:src;let e=1e18,from=list[0];const step=known.length>50?2:1
   for(const s of list){const sy=s/W|0;let t=((sy-y)*(sy-y)*.3+(s%W-x)**2*.12)*known.length*.12;for(let n=0;n<known.length&&t<e;n+=step){const a=(at+known[n])*4,z=(s+known[n])*4;t+=((b[a]-b[z])**2+(b[a+1]-b[z+1])**2+(b[a+2]-b[z+2])**2)*step}if(t<e){e=t;from=s}}
   for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const o=j*W+i,k=at+o;if(k<0||k>=N||!todo[k])continue;for(let n=0;n<3;n++)b[k*4+n]=b[(from+o)*4+n];todo[k]=0;conf[k]=best/((2*R+1)**2)*.98}
   for(let j=-R-1;j<=R+1;j++)for(let i=-R-1;i<=R+1;i++){const k=at+j*W+i;if(k<W||k>=N-W)continue;onEdge(k)?edge.add(k):edge.delete(k)}
  }
  const put=(data,on,name)=>{let a=W,e=0,u=H,f=0;for(let q=0;q<N;q++)if(on[q]){const x=q%W,y=q/W|0;a=Math.min(a,x);e=Math.max(e,x);u=Math.min(u,y);f=Math.max(f,y)}const w=e-a+1,h=f-u+1,z=make(w,h),o=z.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=(y+u)*W+x+a,i=(y*w+x)*4;if(on[q]){o.data[i]=data[q*4];o.data[i+1]=data[q*4+1];o.data[i+2]=data[q*4+2];o.data[i+3]=255}}z.putImageData(o,0,0);console.log(name,a,u,w,h);return z.canvas}
  const files={},save=(n,k)=>files[n]=k.toDataURL(),all=new Uint8Array(N).fill(1);save('fall-room',put(b,all,'room'))
  // The hands come off the body along the cuffs, with a little overlap under them.
  const body=cut.santa.slice();for(const k in arms){const m=area(arms[k]),arm=cut.santa.map((v,q)=>v&m[q]),lap=grow(flip(m),7);save('fall-arm-'+k,put(d,arm,'arm-'+k));for(let q=0;q<N;q++)if(arm[q]&&!lap[q])body[q]=0}
  save('fall-santa',put(d,body,'santa'));save('fall-sack',put(d,cut.sack,'sack'));save('fall-lamp',put(d,cut.lamp,'lamp'));save('fall-pile',put(d,keep.map((v,q)=>v&&!cut.santa[q]&&(q/W|0)<608?1:0),'pile'))
  const row=make(60*lumps.length,60);lumps.forEach((_,i)=>{const k=put(d,cut['lump'+i],'lump'+i);row.drawImage(k,i*60+Math.round(30-k.width/2),Math.round(30-k.height/2))});save('fall-lumps',row.canvas)
  return files
 },{url:'data:image/png;base64,'+fs.readFileSync('art/cellar/fall.png').toString('base64'),spec,lumps,arms,pile,rings:lumps.map(l=>ring(...l))})
 for(const n in out)fs.writeFileSync('art/cellar/'+n+'.png',Buffer.from(out[n].split(',')[1],'base64'));// No see-through pixels in the room, so tools/shrink.cjs may treat it as a painting.
 require('child_process').execFileSync('ffmpeg',['-v','error','-y','-i','art/cellar/fall-room.png','-pix_fmt','rgb24','art/cellar/room.tmp.png']);fs.renameSync('art/cellar/room.tmp.png','art/cellar/fall-room.png')
 await browser.close()
})()
