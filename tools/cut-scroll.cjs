// Cuts Manny's scroll picture, art/reference/intro-scroll.png, into the sheet and the rolled end, so it can unroll in the intro.
// Usage: node tools/cut-scroll.cjs && node tools/shrink.cjs
// 28 plain rows are taken out so it fits under the elves' feet. Both pieces are drawn at 1.41 picture pixels, the size they have on screen.
const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'))
const cut=async url=>{
 const im=new Image();im.src=url;await im.decode()
 const make=(w,h)=>{const m=document.createElement('canvas');m.width=w;m.height=h;return m},W=1262,H=164,K=1.41
 const all=make(W,H),a=all.getContext('2d');a.drawImage(im,0,0,W,120,0,0,W,120);a.drawImage(im,0,148,W,44,0,120,W,44)
 const piece=(x,w,keep)=>{
  const m=make(w,H),c=m.getContext('2d');c.drawImage(all,-x,0);const i=c.getImageData(0,0,w,H),d=i.data
  for(let p=0;p<w*H;p++)if(d[p*4+3]<128||!keep(x+p%w,p/w|0,d[p*4],d[p*4+1]))d[p*4+3]=0;else d[p*4+3]=255
  c.putImageData(i,0,0)
  // Four times larger without smoothing, then down to size: crisp, even pixels.
  const big=make(w*4,H*4),b=big.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(m,0,0,w*4,H*4)
  const out=make(Math.round(w*K),Math.round(H*K)),o=out.getContext('2d');o.imageSmoothingQuality='high';o.drawImage(big,0,0,out.width,out.height);return out.toDataURL()
 }
 return {'scroll-sheet':piece(0,1196,x=>x<1192),'scroll-roll':piece(1180,82,(x,y,r,g)=>x>=1190||y>84&&y<110&&(g>r||r<95))}
}
;(async()=>{
 const {chromium}=require('playwright'),browser=await chromium.launch(),page=await browser.newPage()
 const out=await page.evaluate(cut,'data:image/png;base64,'+fs.readFileSync('art/reference/intro-scroll.png','base64'))
 for(const [n,u] of Object.entries(out)){fs.writeFileSync('art/intro/'+n+'.png',Buffer.from(u.split(',')[1],'base64'));console.log(n)}
 await browser.close()
})()
