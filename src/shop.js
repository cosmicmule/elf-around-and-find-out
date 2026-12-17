// Mrs. Claus keeps a cupboard behind a door in each level. Santa walks in, browses and buys.
import {paint,net,ready} from './route.js'
import {santa,matron} from './sprites.js'
import {W,H} from './view.js'
let house=null
if(typeof Image!=='undefined'){house=new Image();house.src='./art/concepts/house.png'}
export const goods={
 spool:{name:'QUICK SPOOL',text:'Fire ribbons faster',price:45},
 needle:{name:'LONG RIBBON',text:'Ribbons pass through one elf',price:55},
 boots:{name:'JINGLE BOOTS',text:'Run faster',price:40},
 grip:{name:'GRIPPY SOLES',text:'Slide less on ice and icing',price:30},
 heart:{name:'WARM SCARF',text:'One more heart',price:60},
 cookie:{name:'FRESH COOKIE',text:'One more life',price:75}
}
export function stock(gear,cookies){
 const left=['spool','needle','boots','grip','heart'].filter(id=>!gear.perks.has(id))
 for(let i=left.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[left[i],left[j]]=[left[j],left[i]]}
 return [...left.slice(0,cookies<5?2:3),...(cookies<5?['cookie']:[])]
}
const ink='#1d1022',spots=[290,390,490]
export class Shop{
 constructor(gear,items){this.gear=gear;this.items=items;this.x=70;this.dx=1;this.t=0;this.say='WELCOME, DEAR! CANDY CANES ONLY.';this.held=new Set(['KeyE'])}
 near(){return this.items.findIndex((id,i)=>id&&Math.abs(this.x-spots[i])<34)}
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
  this.gear.candy-=price;this.items[i]=null
  this.say='LOVELY CHOICE! MIND THE ELVES.'
  if(id!=='cookie')this.gear.perks.add(id)
  return id
 }
 draw(c,tag){
  const {rect,glow,piece}=paint(c),t=this.t
  c.save();c.imageSmoothingEnabled=true
  rect(0,0,W,H,'#4a2530')
  for(let x=0;x<W;x+=14){rect(x,0,1,300,'#2b1420');rect(x+1,0,1,300,'#693743')}
  if(house?.complete&&house.naturalWidth){
   for(const [x,y] of [[180,64],[450,64]]){rect(x-5,y-5,150,88,ink);rect(x-4,y-4,148,86,'#7a4427');c.drawImage(house,548,720,105,58,x,y,140,78)}
   c.drawImage(house,376,722,98,90,330,60,106,97)
  }
  if(ready(net))piece(net,293,0,161,87,24,22,106,58)
  for(let x=0;x<W;x+=7){const y=8+11*Math.sin((x%120)/120*Math.PI);rect(x,y,8,4,'#265439');if(x%14===0){rect(x+3,y+3,2,2,'#fff3a0');glow(x+4,y+4,7+Math.sin(t*3+x),'#ffc040a0')}}
  rect(0,296,W,64,ink)
  for(let j=0;j<4;j++)for(let x=-j%2*30;x<W;x+=60){rect(x,299+j*15,59,14,'#8a4a2c');rect(x,299+j*15,59,1,'#d08a50')}
  rect(0,296,W,3,'#ffe08a')
  rect(120,284,W-160,14,ink);rect(122,285,W-164,11,'#8c2435');for(let x=126;x<W-46;x+=12)rect(x,289,6,3,'#ffce66')
  // The way out.
  rect(40,206,62,90,ink);rect(43,209,56,87,'#7a4427');rect(47,214,48,82,'#101a4d')
  for(let i=0;i<9;i++)rect(49+i*17%44,216+(i*23+t*18)%76,2,2,'#fff')
  // Counter cushions with the goods on them.
  this.items.forEach((id,i)=>{
   const x=spots[i]
   rect(x-23,262,46,34,ink);rect(x-22,263,44,32,'#8d5130');rect(x-22,263,44,3,'#ffe08a');rect(x-17,255,34,8,ink);rect(x-16,256,32,6,'#b5273c')
   if(id){glow(x,240,26,'#ffd06a55');icon(rect,id,x,252+Math.round(Math.sin(t*3+i)*2))}
  })
  c.imageSmoothingEnabled=false
  const figure=(x,y,k,fn)=>{c.save();c.translate(Math.round(x),y);c.scale(k,k);fn();c.restore()}
  figure(588,296,1.4,()=>matron(c,t))
  figure(this.x,296,1.32,()=>santa(c,0,0,this.dx,0,this.moving,t,'blaster'))
  tag(this.say,540,206,true)
  const i=this.near()
  if(i>=0){const g=goods[this.items[i]];tag(g.name+' · '+g.price+' CANDY',spots[i],196);tag(g.text,spots[i],214,true);tag('E  BUY',this.x,178)}
  else if(this.x<100)tag('E  LEAVE',this.x+8,196)
  c.restore()
 }
}
export function icon(rect,id,x,y){
 const r=(dx,dy,w,h,k)=>{rect(x+dx-1,y+dy-1,w+2,h+2,ink);rect(x+dx,y+dy,w,h,k);rect(x+dx,y+dy,w,1,'#ffffff88')}
 if(id==='spool'){r(-9,-18,18,4,'#dca063');r(-6,-14,12,10,'#e8324a');for(let j=0;j<3;j++)rect(x-6,y-12+j*3,12,1,'#ff9b80');r(-9,-4,18,4,'#dca063')}
 if(id==='needle'){r(-12,-8,24,6,'#c552fb');rect(x-12,y-6,24,1,'#fac1ff');r(8,-12,8,14,'#ffc532');r(-16,-11,5,12,'#8225b9')}
 if(id==='boots')for(const d of [-11,2]){r(d,-16,6,10,'#a82036');r(d,-7,10,6,'#a82036');r(d-1,-18,8,4,'#fff6ec');rect(x+d+7,y-9,3,3,'#ffe374')}
 if(id==='grip')for(const d of [-11,2]){r(d,-16,8,15,'#4a4458');for(let j=0;j<4;j++)rect(x+d+1,y-14+j*3,6,1,'#51d6c0')}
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
