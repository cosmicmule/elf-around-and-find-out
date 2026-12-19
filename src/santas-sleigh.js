// Santa's sleigh in the intro: Manny's picture, art/reference/intro-sleigh-05.png, in layers so its parts can move.
// tools/cut-sleigh.cjs cuts them. Positions below are in pixels of that picture, 1536 x 1024, with the runners on row 872.
import {pic,fetchPic} from './pics.js'
const names=['sleigh-back','sleigh-runners','sleigh-gifts','sleigh-front','sleigh-garland','sleigh-bow','sleigh-bells','sleigh-lights']
const bulbs=[[212,438,'b'],[297,407,'y'],[340,507,'b'],[421,513,'r'],[462,590,'b'],[557,553,'y'],[918,566,'g'],[1019,562,'r'],[989,620,'b'],[1091,594,'p'],[1200,474,'p'],[1168,533,'b']]
const glow={b:'#4a9cff',y:'#ffc84a',r:'#ff5a42',g:'#8aee4a',p:'#ff6ab0'},halos={}
const bells=[[748,577,50],[691,642,48],[806,642,48]] // Each one's middle, and how far above it hangs.
const shine=[[235,150],[380,108],[570,172],[430,370],[300,600],[640,696],[1000,696],[1230,600],[1330,290],[1355,650],[1470,680],[700,852],[500,797],[1160,852]]
const hash=i=>{const s=Math.sin(i*91.7)*43758.5;return s-Math.floor(s)}
// Asks for all of them at once. Checking one by one would fetch them one by one.
export const sleighReady=()=>names.map(pic).every(Boolean)
// The older sleigh stands in only when a picture cannot be had, never while one is still on its way.
export const sleighLost=()=>names.map(fetchPic).some(im=>im?.complete&&!im.naturalWidth)
// On the roof the sleigh is small, so each big layer is shrunk once, in halves to keep the gold crisp.
const tiny={}
function small(name){
 const im=pic(name);if(tiny[name]?.from===im)return tiny[name]
 let from=im,w=im.naturalWidth,h=im.naturalHeight
 while(w>420){const m=document.createElement('canvas');m.width=w=Math.max(420,Math.round(w/2));m.height=h=Math.round(w*1024/1536);const c=m.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(from,0,0,w,h);from=m}
 from.from=im;return tiny[name]=from
}
// A soft glow for each colour, painted once.
function halo(i){
 if(halos[i])return halos[i]
 const m=halos[i]=document.createElement('canvas');m.width=m.height=64
 const c=m.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,glow[i]+'aa');g.addColorStop(.4,glow[i]+'3c');g.addColorStop(1,glow[i]+'00');c.fillStyle=g;c.fillRect(0,0,64,64)
 return m
}
// (x, y) is where the runners rest and `w` the width of the whole picture on screen. `sway` is how hard the sleigh is
// moving, `drop` how far the body sinks on its springs, and `rider` draws whoever sits behind the near side.
export function christmasSleigh(c,x,y,w,t,{a=0,sway=0,drop=0,rider,half}={}){
 // `half` draws only the far side ('back') or only the near side ('front'), for a rider drawn elsewhere.
 const fine=w<150,look=name=>fine?small(name):pic(name)
 const open=()=>{c.save();c.translate(Math.round(x),Math.round(y));c.rotate(a);c.scale(w/1536,w/1536);c.translate(-775,-872)}
 const layer=(name,dy=drop)=>c.drawImage(look(name),0,dy,1536,1024)
 const soft=c.imageSmoothingEnabled,quality=c.imageSmoothingQuality;c.imageSmoothingEnabled=true;c.imageSmoothingQuality=fine?'low':'high'
 if(half!=='front'){open();layer('sleigh-runners',0);layer('sleigh-back');c.restore()}
 if(half==='back'){c.imageSmoothingEnabled=soft;c.imageSmoothingQuality=quality;return}
 if(rider){c.imageSmoothingEnabled=soft;rider();c.imageSmoothingEnabled=true}
 open();layer('sleigh-gifts');layer('sleigh-front')
 // The garland stirs in narrow strips.
 const garland=look('sleigh-garland'),tall=garland.naturalHeight||garland.height,wide=fine?45:15,k=(garland.naturalWidth||garland.width)/1536,stir=u=>drop+Math.sin(t*(2+sway*6)+u*.012)*(1.5+sway*5)
 for(let u=120;u<1230;u+=wide)c.drawImage(garland,u*k,0,wide*k,tall,u,stir(u),wide+.5,1024)
 const lamps=pic('sleigh-lights'),cell=lamps.naturalHeight
 bulbs.forEach(([u,v,color],i)=>{ // Each bulb keeps its own time, fading between lit and dim.
  const on=Math.max(0,Math.min(1,.62+.75*Math.sin(t*(1.5+hash(i)*2)+hash(i+20)*7)))
  c.globalAlpha=on;c.drawImage(lamps,i*cell,0,cell,cell,u-50,v-50+drop,100,100)
  c.globalAlpha=on*.8;c.globalCompositeOperation='lighter';c.drawImage(halo(color),u-70,v-70+drop,140,140);c.globalCompositeOperation='source-over'
 })
 c.globalAlpha=1
 const bow=pic('sleigh-bow');c.save();c.translate(748,484+drop);c.rotate(Math.sin(t*(2.1+sway*5))*(.012+sway*.03));c.scale(1+Math.sin(t*(2.6+sway*6))*(.008+sway*.015),1);c.drawImage(bow,-168,-84,340,280);c.restore()
 const peal=pic('sleigh-bells')
 for(const i of [1,2,0]){
  const [u,v,up]=bells[i];c.save();c.translate(u,v-up+drop);c.rotate(Math.sin(t*(3.2+sway*6)+i*.9)*(.05+sway*.3));c.drawImage(peal,i*peal.naturalWidth/3,0,peal.naturalWidth/3,peal.naturalHeight,-50,up-62,100,124);c.restore()
 }
 // Now and then a sparkle jumps along the gold.
 for(let n=0;n<2;n++){
  const turn=t/1.1+n*.5,at=Math.floor(turn),[u,v]=shine[Math.floor(hash(at+n*40)*shine.length)],r=Math.sin(Math.min(1,(turn-at)*2)*Math.PI)*46
  if(r<4)continue
  const q=v+(v>720||u>1340?0:drop);c.fillStyle='#fff8d0';c.beginPath();for(let j=0;j<8;j++){const s=j%2?r*.16:r;c.lineTo(u+Math.cos(j*Math.PI/4)*s,q+Math.sin(j*Math.PI/4)*s)}c.fill()
 }
 c.restore();c.imageSmoothingEnabled=soft;c.imageSmoothingQuality=quality
}
