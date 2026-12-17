import {parlor} from './parlor.js'
// Pixel-space scenery. Cache the joinery, textiles and furniture; animate light and snow separately.
const W=480,H=270
const schemes=[
 ['#63262a','#853933','#972636','#651927','#d77a38','#c26939','#b35935','#ed9a4e','#962434','#681931','#de8441'],
 ['#20334a','#304865','#33477a','#1c2552','#b66539','#a0573b','#874130','#d18c56','#19455a','#182f47','#81bbbc'],
 ['#253b34','#375448','#921d35','#55112b','#a4522d','#904429','#80372b','#cf733b','#773055','#4d1738','#dc9751'],
 ['#472950','#68396a','#307565','#173e44','#cc7441','#b05d37','#9d472c','#ee995f','#234a54','#162e42','#d1ac69'],
 ['#471a25','#692335','#9f3d24','#691e25','#ac5738','#aa4a34','#903d30','#dd7e45','#861830','#501327','#e89c4c']
]
let cached, last
export function drawRoom(ctx,house=1,time=0,hideTarget=false){
 const id=Math.max(0,house-1)%schemes.length
 const [panel,rail,velvet,shade,oak,maple,cedar,honey,wool,hem,thread]=schemes[id]
 const ink='#29142a', wood='#50212a', walnut='#7d352a', pine='#194037',green='#346340',leaf='#698947',gold='#ffb531',sun='#fff592',cream='#ffecd0',red='#d62635',scarlet='#ff5142'
 let seed=house+91
 const rnd=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296*n)|0
 let c=ctx
 const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
 const box=(x,y,w,h,k,b=ink,l)=>{r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,k);if(l)r(x+1,y+1,w-2,1,l)}
 function disc(x,y,a,k,b=a){
   for(let i=-b;i<=b;i++){let u=Math.round(a*Math.sqrt(1-i*i/(b*b+.25)));r(x-u,y+i,2*u+1,1,k)}
 }
 const glow=(x,y,size,k)=>{const g=c.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,k);g.addColorStop(1,'#ff940000');r(x-size,y-size,size*2,size*2,g)}
 const star=(x,y,k,s=3)=>{r(x-s,y,2*s+1,1,k);r(x,y-s,1,2*s+1,k);if(s>=3)r(x-1,y-1,3,3,k)}
 function motif(x,y,s,k){
   for(let i=1;i<=s;i++)for(const a of [-1,1])for(const b of [-1,1]){
     r(x+i*a,y+i*b,1,1,k)
     if(i===s-2){r(x+(i+1)*a,y+(i-1)*b,1,1,k);r(x+(i-1)*a,y+(i+1)*b,1,1,k)}
   }
   star(x,y,k,s+2)
 }
 function gift(x,y,w,h,color,tie){
   box(x,y,w,h,color);r(x+1,y+h-3,w-2,2,'#3f102655')
   box(x-1,y-2,w+2,5,color,ink,'#ffcb99')
   const mx=x+(w>>1);r(mx-1,y-1,3,h,tie)
   for(let i of [-1,1]){box(mx+i*3-2,y-5,5,4,tie,wood);r(mx+i*3,y-4,1,1,wood)}
 }
 function sprig(x,y){
   disc(x,y,4,ink,3);disc(x,y-1,3,pine,3);disc(x-1,y-2,2,green);r(x-2,y-3,2,1,leaf);r(x+1,y,2,2,red)
 }
 function bow(x,y){
   for(let s of [-1,1]){
     for(let j=0;j<7;j++){r(x+j*s-1,y-j/2,3,4+j,wood);r(x+j*s,y-j/2,1,3+j,red);r(x+j*s,y-j/2,1,1,scarlet)}
     for(let j=3;j<12;j++){r(x+s*j/2-1,y+j,4,1,wood);r(x+s*j/2,y+j,2,1,red)}
   }box(x-2,y,5,5,red,wood,scarlet)
 }
 function evergreen(x,y,h,ice){
   for(let i=0;i<h;i++){
     const t=i/h,w=Math.floor(i*.46*(1-(i%(h/5))/(h/5)*.26))
     const k=ice?['#bde3ff','#7397db','#274079']: [leaf,green,pine]
     for(let s of [-1,1]){
       const edge=Math.min(2,Math.floor((i%(h/5))/(h/5)*3))
       r(x+(s===1?0:-w),y+i,w+1,1,k[2])
       r(x+s*w,y+i,1,1,k[0])
       if(w>3)r(x+(s===1?1:-w+1),y+i,w-2,1,k[edge])
     }
   }
 }
 function build(){
   r(0,0,W,H,panel)
   for(let x=0;x<W;x+=10){r(x,0,1,86,wood);r(x+1,0,1,86,rail);r(x+4,rnd(35),1,26,'#20092528')}
   for(let x=0;x<W;x+=22)box(x,57,22,25,panel,wood,rail)
   box(-1,54,482,5,walnut,wood,'#b56339');box(-1,78,482,9,wood,ink,walnut)
   for(let y=87;y<H;y+=8){
     for(let x=-rnd(66);x<W;){
       const w=42+rnd(58)
       r(x,y,w,8,'#84402c');r(x+1,y,w-1,7,[oak,maple,cedar,maple][rnd(4)]);r(x+1,y,w-1,1,honey)
       for(let i=0;i<8;i++)r(x+1+rnd(w-15),y+1+rnd(6),2+rnd(13),1,i%2?'#6e201c30':'#ffd2751e')
       x+=w
     }
   }
   r(0,87,W,4,'#39122b55');r(0,91,W,4,'#39122b21')
   for(let i=0;i<148;i++){
     let x=101-Math.floor(i/5)
     if(!(i%3))r(x-3,108+i,486-2*x,1,thread)
     r(x,108+i,480-2*x,1,hem)
     if(i>2&&i<145)r(x+3,108+i,474-2*x,1,wool)
     for(let m of [5,11,14]){
       if(i===m||i===147-m)r(x+m,108+i,480-2*(x+m),1,thread)
       if(i>=m&&i<=147-m)for(let j of [x+m,479-x-m])r(j,108+i,1,1,thread)
     }
   }
   for(let i=0;i<1000;i++)r(110+rnd(260),110+rnd(142),rnd(4)+1,1,'#ffc5700d')
   for(let i=0;i<14;i++){
     for(let y of [116,247])star(118+i*19,y,thread,2)
     for(let x of [109-2*i,370+2*i])star(x,119+i*10,thread,2)
   }
   for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)motif(240+i*(37+2*j),137+44*j,i===0&&j===1?15:(i+j)%2?5:3,thread)
   for(let i=-4;i<=4;i+=2)for(let y of [159,204])motif(240+i*27,y,3,thread)
   for(let x of [147,333]){
     box(x-40,-5,80,61,wood,ink,walnut);box(x-34,-6,68,58,'#172352',ink)
     r(x-33,20,66,30,'#233675');r(x-33,35,66,15,'#455695')
     for(let i=0;i<58;i++)r(x+rnd(65)-32,rnd(41),1,1,cream)
     r(x-33,44,66,6,'#d4daff')
     for(let i=-1;i<=1;i++)evergreen(x+i*22,15+rnd(9),27,true)
     box(x-2,-3,5,56,wood);box(x-35,21,70,4,wood);box(x-41,51,82,6,walnut,ink,'#d49054')
     for(let d of [-1,1]){
       for(let i=0;i<67;i++){
         const width=4+Math.abs(i-38)*.44
         let a=x+d*35-Math.floor(width/2)
         r(a-1,i,Math.ceil(width)+2,1,ink)
         for(let j=0;j<width;j++)r(a+j,i,1,1,j%5<2?shade:velvet)
       }
       box(x+d*35-6,36,13,5,gold,wood,sun)
     }
   }
   // Stone hearth
   for(let y=-6;y<88;y+=7)for(let i=0;i<8;i++){
      let x=193+i*12
      box(x,y,13,8,['#a14a37','#aa5340','#b85c40'][rnd(3)],wood,'#d57c50')
      if((y+6)%14===0)r(x+6,y+1,1,6,walnut)
   }
   box(187,83,107,10,walnut,ink,'#efad69');box(211,48,59,36,wood,ink,'#cf7648')
   box(215,52,51,32,ink,walnut)
   for(let i=0;i<14;i++)r(216+i*3,81-rnd(4),8,2,walnut)
   box(183,34,115,8,walnut,ink,honey)
   for(let i=0;i<24;i++)sprig(185+i*4.8,33+Math.sin(i*.82)*2)
   for(let i=0;i<28;i++)sprig(240+12*Math.cos(i*.225),14+12*Math.sin(i*.225))
   bow(240,14)
   for(let x of [213,230,248,265]){
     const k=x===230?green:red
     box(x-4,41,10,16,k);box(x-9,52,14,8,k)
     r(x-3,51,8,4,k);r(x-2,54,3,5,cream)
     box(x-6,41,14,6,cream);star(x,49,cream,1)
   }
   // Cabinet and reading lamp
   box(52,4,47,83,walnut,ink,oak)
   for(let y of [9,28,47,66]){
     box(56,y,39,17,ink,wood)
     for(let x=57;x<92;x+=4){
       let h=8+rnd(7)
       r(x,y+16-h,3,h,[red,leaf,walnut,'#456180',honey][rnd(5)]);r(x,y+14,3,1,gold)
     }
   }
   r(27,44,4,54,wood)
   for(let i=0;i<16;i++){r(19-i/3,38+i,21+2*Math.floor(i/3),1,i===15?walnut:gold);r(21-i/3,38+i,15+2*Math.floor(i/3),1,'#ffdd80')}
   glow(29,51,36,'#ffb33c9a')
   // Tree and gift pile
   disc(435,99,45,'#36132688',9);r(431,79,9,20,wood);evergreen(435,14,77,false)
   for(let j=0;j<4;j++){
     let a=7+j*5
     for(let i=-a;i<=a;i++)r(435+i,33+j*15-6*i*i/(a*a),1,2,gold)
     for(let i=-a;i<=a;i+=10){disc(435+i,39+j*15-6*i*i/(a*a),3,ink);disc(435+i,39+j*15-6*i*i/(a*a),2,[red,gold,'#568cdf'][rnd(3)]);r(434+i,38+j*15-6*i*i/(a*a),1,1,cream)}
   }
   for(let j=0;j<5;j++)for(let i=0;i<10;i++)disc(435+i*Math.sin(j*1.257),14-i*Math.cos(j*1.257),i<5?3:1,gold)
   star(435,14,sun,4)
   gift(400,89,13,10,scarlet,gold);gift(415,91,13,12,'#537cc2',cream);gift(445,91,16,13,red,gold);gift(464,88,13,14,cream,red)
   disc(13,185,37,'#2c112981',11)
   for(let y=65;y<155;y+=33){disc(11,y+18,23,ink,20);disc(11,y+18,21,pine,18);disc(9,y+15,19,green,14)}
   for(let y=93;y<174;y+=29)box(-5,y,53,30,green,ink,leaf)
   // Family faces
   for(const [x,y,k] of [[33,79,cream],[20,110,'#629ec3']]){
     box(x-10,y+8,22,23,k);r(x-8,y+15,18,3,red);star(x,y+16,cream,2)
     disc(x,y,11,ink);disc(x,y,10,walnut);disc(x+2,y+3,9,'#d87551',8);disc(x+3,y+2,8,'#ffb778',7)
     for(let j=-2;j<3;j++)disc(x+j*4,y-6+rnd(4),4,wood)
     for(let i of [-1,1]){r(x+3+i*4,y+1,3,1,ink);r(x+4+i*4,y,1,1,ink)}
     disc(x+4,y+5,3,ink,2);r(x+2,y+6,4,1,scarlet)
     for(let j=0;j<12;j++)r(x+10+j,y+10-j/2,2,6,k)
     disc(x+22,y+7,4,ink);disc(x+22,y+7,3,'#ffbc85')
   }
   box(-4,131,45,35,red)
   for(let i=0;i<5;i++){r(7+i*9,132,4,33,shade);r(9+i*9,132,1,33,honey);r(0,133+7*i,40,2,wood)}
   box(31,181,9,10,wood,ink,walnut)
   box(-3,161,51,24,pine,ink,leaf);box(-1,163,45,8,green,pine,leaf)
   box(3,146,19,20,velvet,ink,scarlet);motif(12,155,4,cream)
   box(21,151,17,15,cream,wood);evergreen(29,153,11,true)
   for(const y of [78,109])for(let i=0;i<3;i++)r(10+i*4,y-5-(i%2)*4,2,4,gold)
   for(let i=0;i<6;i++){r(23+i*3,95,2,2,red);r(24+i*3,96,2,2,red)}
   for(let x of [448,470])box(x,211,8,10,wood,ink,walnut)

   box(445,172,38,44,walnut);box(439,168,46,13,oak,ink,honey)
   disc(458,157,12,ink);disc(458,157,11,'#6681ae');disc(458,160,5,cream);disc(458,153,3,cream);r(454,156,8,2,red);r(452,149,2,5,cream);box(448,165,21,6,wood,ink,gold)
   box(448,185,34,13,walnut,wood,oak);disc(465,191,2,wood);r(464,189,2,2,gold)
   box(448,200,34,12,walnut,wood,oak);disc(465,206,2,wood);r(464,204,2,2,gold)
   for(let j=0;j<5;j++)sprig(475+rnd(8),151+rnd(8))
   box(473,161,10,8,walnut,ink,oak)
   r(454,149,8,1,ink);r(456,146,5,3,ink);r(457,152,1,1,ink);r(460,152,1,1,ink);r(456,154,3,1,oak)
   for(let x of [0,454])for(let i=0;i<11;i++)sprig(x+rnd(30),250+rnd(21))
   gift(32,246,17,14,red,cream);gift(10,242,17,16,'#416a98',gold);gift(438,251,13,10,green,gold)
   for(let x of [0,480])glow(x,254,86,'#2d102688')
   let wash=c.createLinearGradient(0,90,0,270)
   wash.addColorStop(0,'#54142622');wash.addColorStop(.25,'#ffcc620a');wash.addColorStop(1,'#260f391f')
   r(0,90,480,180,wash)
   glow(238,121,96,'#ff9d2d21')
 }
 if(!parlor(ctx,house,time)){
 if(!cached||last!==house){
   cached=ctx.canvas.ownerDocument?.createElement('canvas')||new OffscreenCanvas(W,H)
   cached.width=W;cached.height=H;c=cached.getContext('2d');build();last=house;c=ctx
 }
 c.drawImage(cached,0,0)
 const tick=Math.floor(time*9)
 for(let x of [147,333])for(let i=0;i<32;i++){
   let a=(i*43)%55-27+Math.sin(i+time)*2,b=(i*17+time*(8+i%8))%49
   if(Math.abs(a)>3&&Math.abs(b-23)>3)r(x+a,b,1+i%2,1+i%2,'#fafaff')
 }
 for(let j=0;j<4;j++)for(let i=-1;i<=1;i+=.5){
   const x=435+i*(7+j*5),y=33+j*15-6*i*i
   if(Math.sin(time*3+j+i*3)>.05){glow(x,y,8,'#ffc432bb');star(x,y,sun,2)}
 }
 glow(435,14,17,'#ffe15899')
 for(let i=0;i<12;i++){
   const x=187+i*9.6,y=32+Math.sin(i*1.64)*2
   if(Math.cos(i+time*3)>-.6){glow(x,y,6,'#ffb52cd3');r(x,y,2,2,sun)}
 }
 glow(240,81,62+Math.round(3*Math.sin(time*9)),'#ff8600bd')
 for(let i=0;i<12;i++){
   let h=6+Math.round(8+6*Math.sin(i*9+tick*1.5)+4*Math.cos(i-tick))
   for(let j=0;j<h;j++){
     const x=219+i*4+Math.sin((tick+i+j)*.6)*j/9
     disc(x,80-j,Math.floor((1-j/h)*4),j<h*.4?sun:j<h*.7?gold:'#ff611f',1)
   }
 }
 r(218,77,45,2,wood);for(let i=0;i<8;i++)r(219+i*6,74,1,9,ink)
 }
 if(hideTarget)return
 c.translate(10,8)
 disc(405,112,27,'#51202a60',9);glow(405,112,24,'#ffde4960')
 for(let i=0;i<26;i++){
   const a=i*2*Math.PI/26+time*.45
   r(404+26*Math.cos(a),112+9*Math.sin(a),3,2,sun)
 }
 let y=110+Math.round(Math.sin(time*3))
 box(399,y,13,8,walnut,sun);r(405,y,1,7,sun);r(398,y+1,15,1,sun)
 for(let i of [-1,1])box(403+i*2,y-3,5,4,walnut,sun)
 c.translate(-10,-8)
}
