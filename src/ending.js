// Kevin is in the sack. Santa puts the gifts he saved under the family's tree, and Kevin gets away to the next house
// (Manny, 2026-12-17). Every spoken line was already recorded. Any key moves on.
import {picture} from './picture.js'
import {paint,ready,drawTrees} from './route.js'
import {caption,figure,write,roofTop,parkedSleigh,megaphone} from './intro.js'
import {santa,elf,gift,sack,flap} from './sprites.js'
import {pic} from './pics.js'
import {drawBalloon} from './sleigh.js'
import {wall,parlorRooms} from './rooms.js'
import {W,H} from './view.js'
const ink='#1d1022',FLOOR=302,TREE=404
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=u=>{u=clamp(u);return u*u*(3-2*u)}
const skyline=typeof Image==='undefined'?null:Object.assign(new Image(),{src:picture('skyline')})
export const verdict=n=>n===9?'All nine! Not one elf-sized fingerprint on them.':n>6?'Nearly all of them. The children will never know.':n>3?'Some are missing, but Christmas is saved.':n>1?'Not many left, but Christmas is saved.':n?'One present. They will have to share.':'The elves got the lot. Santa leaves a very nice card.'
const spot=i=>[TREE-84+i%5*38+(i>4?19:0),FLOOR-(i>4?22:0)]
export class Ending{
 constructor(gifts,cue){
  this.gifts=gifts;this.cue=cue;this.t=0;this.i=0;this.fired=new Set();this.done=false
  // The tree scene lasts as long as the sack takes to empty.
  this.lens=[5.6+gifts*.42,9.4,1e9]
 }
 at(when,name,...more){const id=this.i+name+when;if(this.t>=when&&!this.fired.has(id)){this.fired.add(id);this.cue(name,...more)}}
 // A key skips to the next picture. The last one waits for a key.
 skip(){if(this.i===2)this.done=this.t>.6;else{this.i++;this.t=0}return this.done}
 update(dt){
  this.t+=dt
  if(this.i===0){this.at(.3,'thud');this.at(1.2,'santa','delivery');for(let n=0;n<this.gifts;n++)this.at(2+n*.42,'paper');this.at(2.6+this.gifts*.42,'level')}
  if(this.i===1){this.at(.4,'paper');this.at(1.5,'boing');this.at(2,'kevin',22);this.at(5,'dash');this.at(6.2,'theft')}
  if(this.i===2){this.at(.2,'cookie');this.at(1,'santa','win')}
  if(this.t>=this.lens[this.i]){this.i++;this.t=0}
 }
 draw(c,talk){
  c.save();c.beginPath();c.rect(0,0,W,H);c.clip();c.imageSmoothingEnabled=false
  ;[this.tree,this.escape,this.town][this.i].call(this,c,this.t,talk)
  const dark=1-this.t/.35;if(dark>0){c.globalAlpha=dark;c.fillStyle='#0b0718';c.fillRect(0,0,W,H);c.globalAlpha=1}
  c.restore();c.imageSmoothingEnabled=false
 }
 tree(c,t,talk){
  const {rect,glow}=paint(c),room=pic('tree')||wall(parlorRooms,2)
  if(room){c.save();c.imageSmoothingEnabled=true;c.drawImage(room,0,0,W,H);c.restore()}
  else{rect(0,0,W,H,'#5b2631');for(let x=0;x<W;x+=20){rect(x,0,1,300,'#3f1a28');rect(x+1,0,1,300,'#793635')}}
  if(!pic('tree')){
  rect(0,FLOOR-8,W,70,ink);rect(0,FLOOR-6,W,66,'#6e3c2c');rect(0,FLOOR-6,W,3,'#ffd27a');for(let x=0;x<W;x+=64)rect(x,FLOOR-3,1,60,'#4a2420')
  }
  glow(TREE,190,190+6*Math.sin(t*2),'#ffcf6a3a')
  if(!pic('tree')){
  c.save();c.translate(TREE,FLOOR);c.scale(2.2,2.2);drawTrees(c,-300,t,[{x:0,y:0}]);c.restore()
  }
  for(let i=0;i<this.gifts;i++){
   const u=clamp((t-2-i*.42)/.4);if(!u)continue
   const [x,y]=spot(i),a=190+(x-190)*u,b=250+(y-250)*u-Math.sin(u*Math.PI)*60
   c.save();c.translate(a,b);c.scale(1.9,1.9);gift(c,0,0);c.restore()
   if(u===1&&t-2.4-i*.42<.4)glow(x,y-12,26,'#ffe374aa')
  }
  const x=20+150*ease(t/1.2),busy=t>1.8&&t<2.2+this.gifts*.42
  figure(c,x,FLOOR+4,2.5,()=>santa(c,0,0,1,busy?Math.sin(t*15)*.4:0,t<1.2,t,'blaster',flap(talk)))
  const end=t>2.6+this.gifts*.42
  if(end){rect(130,26,380,44,ink);rect(132,28,376,40,'#ffcf61');rect(134,30,372,36,'#2a1a38');write(c,this.gifts+' OF 9 GIFTS DELIVERED',W/2,54,19,'#ffdc7f')}
  caption(c,end?verdict(this.gifts):'One chimney down. One family to make very happy.',344)
 }
 escape(c,t,talk){
  roofTop(c,t);parkedSleigh(c,t,296)
  const {rect}=paint(c),out=t>1.5,run=clamp((t-4.9)/1.1),fly=clamp((t-6)/3)
  figure(c,222,296,2.2,()=>santa(c,0,0,1,t>6?-.5:0,false,t,'blaster',flap(t>6&&t<7.6)))
  // The sack wriggles, rips, and there he goes.
  const bag=286;c.save();c.translate(bag+(out?0:Math.sin(t*28)*3),296);c.scale(out?2.9:2.9+Math.sin(t*19)*.12,out?1.2:2.9);sack(c,0,0);c.restore()
  if(out&&t<2)for(let i=0;i<10;i++)rect(bag-30+i*7+(i-5)*(t-1.5)*50,262-(t-1.5)*80+i%3*9,4,4,'#fff4d2')
  // His getaway balloon waits behind the chimney.
  const bx=592+Math.sin(t)*3-fly*150,by=236-ease(fly)*230
  const art=drawBalloon(c,bx,by+8,108)
  if(!art){
  c.strokeStyle=ink;c.lineWidth=2;for(const q of [-14,14]){c.beginPath();c.moveTo(bx+q*1.8,by-72);c.lineTo(bx+q,by-18);c.stroke()}
  for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff4d2':'#e8324a';c.beginPath();c.moveTo(bx,by-60);c.ellipse(bx,by-112,44,50,0,Math.PI*2*i/8,Math.PI*2*(i+1)/8);c.fill()}c.beginPath();c.ellipse(bx,by-112,44,50,0,0,7);c.stroke()
  }
  if(out){
   const x=run<1?bag+34+(bx-bag-34)*run:bx,y=run<1?296-Math.abs(Math.sin(run*9))*26-run*58:by-2
   figure(c,x,y,2,()=>{elf(c,0,0,run>0&&run<1?1:-1,run>0&&run<1,t,false,0,flap(talk));c.scale(-1,1);if(run===1)megaphone(c,false,t)})
  }
  if(art)drawBalloon(c,bx,by+8,108,true)
  else{rect(bx-19,by-20,38,24,ink);rect(bx-17,by-18,34,20,'#c98343');for(let i=0;i<4;i++)rect(bx-17,by-14+i*5,34,1,'#7a4427')}
  caption(c,t<1.5?'Rrrrip!':t<4.9?'KEVIN: FINE! BUT I’M KEEPING THE SUNGLASSES!':'Kevin is off to the next house!',344)
 }
 town(c,t){
  const {rect,glow}=paint(c)
  const art=pic('town'),sky=art||ready(skyline)&&skyline
  if(sky){c.save();c.imageSmoothingEnabled=true;c.drawImage(sky,0,0,W,H);c.restore()}else rect(0,0,W,H,'#131c58')
  // One house shines. The rest of the town still waits for Christmas.
  if(!art)rect(0,170,W,H-170,'#070a2e8c');const k=ease(t/1.4)
  c.save();c.beginPath();c.ellipse(258,286,66*k,44*k,0,0,7);c.clip();if(sky){c.imageSmoothingEnabled=true;c.drawImage(sky,0,0,W,H)}c.restore();glow(258,284,90*k,'#ffcf6a66')
  const bx=330+t*7,by=120+Math.sin(t)*5
  if(!drawBalloon(c,bx,by+20,24)){for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff4d2':'#e8324a';c.beginPath();c.moveTo(bx,by+6);c.ellipse(bx,by,10,12,0,Math.PI*2*i/6,Math.PI*2*(i+1)/6);c.fill()}rect(bx-4,by+15,8,6,'#c98343')}
  rect(110,30,420,76,ink);rect(112,32,416,72,'#ffcf61');rect(114,34,412,68,'#2a1a38')
  write(c,'CHRISTMAS IS SAVED!',W/2,60,24,'#ffdc7f');write(c,'For one house. '+this.gifts+' of 9 gifts under the tree.',W/2,84,13)
  caption(c,t>1?'Kevin is already at the next one. To be continued! Press any key.':'One house bright, the rest still dark.',340)
  for(let i=0;i<70;i++)rect((i*71+Math.sin(t+i)*12+W)%W,(i*47+t*(26+i%7*5))%H,i%5?1:2,i%5?1:2,'#fff')
 }
}
