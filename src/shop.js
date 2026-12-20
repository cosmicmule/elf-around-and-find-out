// Mrs. Claus keeps a cupboard behind a door in each level. Santa walks in, browses and buys.
import {picture} from './picture.js'
import {paint,net,ready} from './route.js'
import {santa,matron} from './sprites.js'
import {W,H} from './view.js'
let house=null
if(typeof Image!=='undefined'){house=new Image();house.src=picture('concepts/house')}
export const goods={
 fan:{name:'RIBBON FAN',text:'Lasts 30 seconds. Fire three ribbons in a spread',price:30},
 boomerang:{name:'CANDY-CANE BOOMERANG',text:'Lasts 30 seconds. Q swaps. Ties every elf it passes and grinds on bosses',price:45},
 snowball:{name:'SNOWBALL LAUNCHER',text:'Lasts 30 seconds. Q swaps. Freezes every elf where it bursts',price:45},
 gumdrop:{name:'GUMDROP POPPER',text:'Lasts 30 seconds. Q swaps. Bouncing gumdrops tie every elf they hit',price:45},
 magnet:{name:'MAGIC SACK',text:'Lasts 30 seconds. Scoop tied elves and gifts from afar',price:30},
 boots:{name:'ROCKET BOOTS',text:'Lasts 30 seconds. Triple jump and grip slippery floors',price:30},
 heart:{name:'WARM SCARF',text:'Full heal. One extra heart for 30 seconds',price:40},
 cookie:{name:'FRESH COOKIE',text:'One extra life',price:50},
 // Manny, 2026-12-20: Santa can buy back what Kevin took, but it is very expensive. One in each room.
 gift:{name:'LOST PRESENT',text:'Mrs. Claus won one back from Kevin. One for each room',price:150}
}
// Each room's shop sells one weapon (its level's `weapon`), so the cupboard keeps seven slots.
export const weapons=['boomerang','snowball','gumdrop']
export function stock(gear,cookies,weapon='boomerang',missing=false){
 return Object.keys(goods).filter(id=>!weapons.includes(id)||id===weapon).map(id=>(id==='cookie'?cookies>=5:id==='gift'?!missing:gear.perks.has(id))?null:id)
}
const ink='#1d1022'
export const spots=[159,220,281,342,403,464,525]
export class Shop{
 constructor(gear,items,weapon='boomerang'){this.gear=gear;this.items=items;this.slots=Object.keys(goods).filter(id=>!weapons.includes(id)||id===weapon);this.x=70;this.dx=1;this.t=0;this.say='WELCOME, DEAR! CANDY CANES ONLY.';this.held=new Set(['KeyE'])}
 near(){return this.items.findIndex((id,i)=>id&&Math.abs(this.x-spots[i])<30)}
 // Returns 'leave', the id of a bought item, or nothing.
 update(dt,keys){
  this.t+=dt
  const run=+keys.has('KeyD')-keys.has('KeyA')
  this.moving=!!run;if(run)this.dx=run
  this.x=Math.max(38,Math.min(W-40,this.x+run*128*dt))
  const press=keys.has('KeyE')&&!this.held.has('KeyE')
  this.held=new Set(keys)
  if(!press)return
  const i=this.near()
  if(i<0)return this.x<100?'leave':undefined
  const id=this.items[i],{price}=goods[id]
  if(this.gear.candy<price){this.say='A FEW MORE CANDY CANES, DEAR.';return}
  this.gear.candy-=price;this.items[i]=null;if(id==='gift')this.sold=true
  this.say=id==='gift'?'BACK IN THE SACK WHERE IT BELONGS!':goods[id].name+' EQUIPPED!'
  if(id!=='cookie'&&id!=='gift')this.gear.perks.add(id)
  return id
 }
 draw(c,tag){
  const {rect,glow,piece}=paint(c),t=this.t
  c.save();c.imageSmoothingEnabled=false
  rect(0,0,W,H,'#4a2530')
  for(let x=0;x<W;x+=14){rect(x,0,1,300,'#2b1420');rect(x+1,0,1,300,'#693743')}
  if(house?.complete&&house.naturalWidth){
   for(const [x,y] of [[180,64],[450,64]]){rect(x-5,y-5,150,88,ink);rect(x-4,y-4,148,86,'#7a4427');c.drawImage(house,548,720,105,58,x,y,140,78)}
   rect(327,57,112,103,ink);rect(328,58,110,101,'#7a4427');c.drawImage(house,376,722,98,90,332,62,102,93)
  }
  if(ready(net)){rect(20,39,118,70,ink);rect(21,40,116,68,'#7a4427');piece(net,293,0,161,87,26,45,106,58)}
  for(let x=0;x<W;x+=7){const y=8+11*Math.sin((x%120)/120*Math.PI);rect(x,y,8,4,'#265439');if(x%14===0){rect(x+3,y+3,2,2,'#fff3a0');glow(x+4,y+4,7+Math.sin(t*3+x),'#ffc040a0')}}
  rect(0,296,W,64,ink)
  for(let j=0;j<4;j++)for(let x=-j%2*30;x<W;x+=60){rect(x,299+j*15,59,14,'#8a4a2c');rect(x,299+j*15,59,1,'#d08a50')}
  rect(0,296,W,3,'#ffe08a')
  rect(120,284,W-160,14,ink);rect(122,285,W-164,11,'#8c2435');for(let x=126;x<W-46;x+=12)rect(x,289,6,3,'#ffce66')
  // The way out.
  rect(40,206,62,90,ink);rect(43,209,56,87,'#7a4427');rect(47,214,48,82,'#101a4d')
  for(let i=0;i<9;i++)rect(49+i*17%44,216+(i*23+t*18)%76,2,2,'#fff')
  // Keep all five offers above Santa so he never covers a price.
  const selected=this.near()
  rect(128,159,428,78,ink);rect(130,161,424,74,'#733b2d')
  rect(130,161,424,2,'#ec9a4a')
  const labels={fan:'FAN',boomerang:'BOOMERANG',snowball:'SNOWBALL',gumdrop:'GUMDROPS',magnet:'SACK',boots:'BOOTS',heart:'SCARF',cookie:'COOKIE',gift:'PRESENT'}
  this.items.forEach((id,i)=>{
   const x=spots[i],gone=!id&&this.slots[i]
   const active=i===selected
   rect(x-29,164,58,68,active?'#ffce58':ink)
   rect(x-27,166,54,64,active?'#572039':'#1a162e')
   if(!id){
    // The empty place still shows faintly what used to be there.
    if(gone){c.save();c.globalAlpha=.35;icon(rect,gone,x,208);c.textAlign='center';c.font='bold 8.5px Fredoka,sans-serif';c.fillStyle='#fff1cc';c.fillText(labels[gone],x,179);c.restore()}
    tag(gone==='gift'&&!this.sold?'NONE LEFT':'SOLD OUT',x,219);return
   }
   glow(x,198,30,active?'#ffd06aaa':'#ffd06a44')
   icon(rect,id,x,208+Math.round(Math.sin(t*3+i)*2))
   c.textAlign='center';c.font='bold 8.5px Fredoka,sans-serif'
   c.fillStyle='#fff1cc';c.fillText(labels[id],x,179)
   c.fillStyle=this.gear.candy>=goods[id].price?'#92ffd2':'#ffce72'
   c.fillText(goods[id].price+' CANDY',x,224)
  })
  c.imageSmoothingEnabled=false
  const figure=(x,y,k,fn)=>{c.save();c.translate(Math.round(x),y);c.scale(k,k);fn();c.restore()}
  figure(588,296,1.4,()=>matron(c,t))
  figure(this.x,296,1.32,()=>santa(c,0,0,this.dx,0,this.moving,t,'blaster'))
  if(selected>=0){
   const g=goods[this.items[selected]]
   tag(g.name,320,92)
   tag(g.text,320,114,true)
   tag(this.gear.candy>=g.price?'E  BUY':'NEED '+(g.price-this.gear.candy)+' MORE',320,137)
  }else{
   tag(this.say,320,114,true)
   if(this.x<100)tag('E  LEAVE',this.x+8,196)
  }
  c.restore()
 }
}
export function icon(rect,id,x,y){
 const r=(dx,dy,w,h,k)=>{rect(x+dx-1,y+dy-1,w+2,h+2,ink);rect(x+dx,y+dy,w,h,k);rect(x+dx,y+dy,w,1,'#ffffff88')}
 if(id==='fan')for(const d of [-1,0,1]){
  for(let i=0;i<6;i++)r(d*i*2-2,-5-i*3,4,4,['#ff475a','#ffde65','#48e9a1'][d+1])
 }
 if(id==='boomerang')cane(rect,x,y-10,.6)
 if(id==='snowball'){r(-11,-12,14,7,'#6c7a9a');r(1,-14,8,11,'#8fd3ff');snow(rect,x-4,y-20,1)}
 if(id==='gumdrop')for(const [i,k] of [[-1,'#ff4f7b'],[0,'#48e9a1'],[1,'#ffd548']].map((v,j)=>v))gum(rect,x+i*8,y-8+Math.abs(i)*2,k)
 if(id==='magnet'){r(-9,-14,18,12,'#d6214b');r(-6,-21,12,6,'#b31837');r(-7,-16,14,3,'#ffcf42');r(-2,-12,4,8,'#fff491');r(-4,-10,8,4,'#fff491')}
 if(id==='gift'){r(-10,-14,20,14,'#17907a');r(-11,-18,22,5,'#1fb394');rect(x-2,y-18,4,18,'#ffe374');r(-7,-23,6,4,'#ffe374');r(1,-23,6,4,'#ffe374')}
 if(id==='boots')for(const d of [-11,2]){r(d,-16,6,10,'#a82036');r(d,-7,10,6,'#a82036');r(d-1,-18,8,4,'#fff6ec');rect(x+d+7,y-9,3,3,'#ffe374')}
 if(id==='heart'){r(-10,-16,20,6,'#17907a');r(-9,-10,7,10,'#17907a');for(let j=0;j<4;j++)rect(x-9+j*5,y-16,2,6,'#ffe374');rect(x+2,y-8,3,3,'#ff4f7b');rect(x+6,y-8,3,3,'#ff4f7b');rect(x+2,y-5,7,2,'#ff4f7b');rect(x+4,y-3,3,2,'#ff4f7b')}
 if(id==='cookie'){for(let j=-7;j<8;j++){const w=Math.round(Math.sqrt(64-j*j));rect(x-w-1,y-9+j,w*2+3,1,ink)}for(let j=-6;j<7;j++){const w=Math.round(Math.sqrt(49-j*j));rect(x-w,y-9+j,w*2+1,1,'#dc9450')}for(const [a,b] of [[-4,-12],[2,-13],[0,-8],[-4,-5],[4,-6]])rect(x+a,y+b,2,2,'#5a2c1c')}
}
export function drawDoor(c,g){
 const d=g.level.shop
 if(!d)return
 const {rect,glow}=paint(c),{x,y}=d
 glow(x,y-26,38,'#ffcf5a55')
 rect(x-18,y-53,36,53,ink);rect(x-16,y-51,32,51,'#c98343');rect(x-13,y-48,26,48,ink);rect(x-12,y-47,24,47,'#b5273c')
 for(const j of [-43,-22]){rect(x-9,y+j,18,16,'#861a30');rect(x-8,y+j+1,16,14,'#cf3a4c')}
 rect(x+7,y-25,3,4,'#ffe374')
 // A candy cane sign marks the shop.
 rect(x-12,y-67,24,12,ink);rect(x-11,y-66,22,10,'#fff6ec');for(let i=0;i<4;i++)rect(x-9+i*5,y-64,3,6,i%2?'#17907a':'#e8324a')
}
export function drawCookie(c,g,t){
 const k=g.cookie
 if(!k||k.taken)return
 const {rect,glow}=paint(c),y=k.y-4+Math.round(Math.sin(t*4)*2)
 glow(k.x,y-9,22+Math.sin(t*5)*3,'#ffe07a88');icon(rect,'cookie',k.x,y)
}

// The candy-cane boomerang: a hooked cane with red and white stripes.
export function cane(rect,x,y,turn){
 const pts=[[0,8],[0,5],[0,2],[0,-1],[0,-4],[1,-7],[3,-9],[6,-9],[8,-7],[9,-4]]
 const c=Math.cos(turn),s=Math.sin(turn)
 pts.forEach(([u,v],i)=>{const px=x+Math.round(u*c-v*s)-2,py=y+Math.round(u*s+v*c)-2;rect(px-1,py-1,6,6,ink)})
 pts.forEach(([u,v],i)=>{const px=x+Math.round(u*c-v*s)-2,py=y+Math.round(u*s+v*c)-2;rect(px,py,4,4,i%2?'#fff6ec':'#e8324a')})
}
export function snow(rect,x,y,big){
 const r=big?4:3
 for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));rect(x-w-1,y+j,w*2+3,1,ink)}
 for(let j=-r+1;j<r;j++){const w=Math.round(Math.sqrt((r-1)*(r-1)-j*j));rect(x-w,y+j,w*2+1,1,'#f4fbff')}
 rect(x-1,y-r+1,2,1,'#ffffff');rect(x+1,y+1,2,1,'#a9d8ff')
}
export function gum(rect,x,y,k){
 rect(x-4,y-5,8,8,ink);rect(x-5,y-2,10,5,ink);rect(x-3,y-4,6,7,k);rect(x-4,y-1,8,3,k);rect(x-2,y-3,2,1,'#ffffffaa')
 for(const [a,b] of [[-2,0],[1,-2],[2,1]])rect(x+a,y+b,1,1,'#ffffff99')
}
