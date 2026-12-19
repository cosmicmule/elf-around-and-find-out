// Temporary walls for the family basement, until Codex paints the real ones (see ROADMAP.md).
// Puts together pieces of the approved paintings (beams, garlands, family photographs, tools) with furniture drawn here,
// and writes art/rooms/standin-*.png. Then run node tools/shrink.cjs. A real basement-*.png always wins over its stand-in.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process')
process.chdir(path.join(__dirname,'..'))
const from=['workshop-2','workshop-6','bathroom-1','gallery','stairs-1','stairs-2','games']
;(async()=>{
 const b=await chromium.launch(),p=await b.newPage()
 const src=Object.fromEntries(from.map(n=>[n,'data:image/png;base64,'+fs.readFileSync('art/rooms/'+n+'.png').toString('base64')]))
 const out=await p.evaluate(async src=>{
  const art={};for(const n in src){const im=art[n]=new Image();im.src=src[n];await im.decode()}
  const ink='#1d1022',out={}
  const room=(name,fn)=>{
   const cv=document.createElement('canvas');cv.width=1920;cv.height=1002;const c=cv.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=true
   // Everything below is in game units, three pixels each, from the top left of the wall.
   const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x*3),Math.round(y*3),Math.round(w*3),Math.round(h*3))}
   const shade=(x,y,w,h,a=.35)=>{for(let i=0;i<8;i++)rect(x+w*i/8,y,w/8+.4,h,'rgba(20,8,30,'+(a*Math.max(0,(i-2)/6))+')')}
   const box=(x,y,w,h,k,lit='#ffffff55',a=.3)=>{rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,k);shade(x,y,w,h,a);rect(x,y,w,1,lit);rect(x,y,1,h,lit);rect(x,y+h-1.3,w,1.3,'#00000055')}
   const ball=(x,y,r,k,lit='#ffffff99')=>{for(let j=-r-1;j<=r+1;j+=1){const w=Math.sqrt(Math.max(0,(r+1)**2-j*j)),v=Math.sqrt(Math.max(0,r*r-j*j));rect(x-w,y+j,w*2,1.1,ink);if(Math.abs(j)<r){rect(x-v,y+j,v*2,1.1,k);rect(x+v*.35,y+j,v*.65,1.1,'#00000033')}}if(lit)rect(x-r*.5,y-r*.6,Math.max(1,r*.4),Math.max(1,r*.2),lit)}
   const glow=(x,y,r,k)=>{const g=c.createRadialGradient(x*3,y*3,0,x*3,y*3,r*3);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect((x-r)*3,(y-r)*3,r*6,r*6);c.restore()}
   const cut=(n,a,x,y,w,h)=>c.drawImage(art[n],...a,x*3,y*3,w*3,h*3)
   const photo=(n,a,x,y,w,h)=>{rect(x+1,y+3,w+1,h,'#00000066');cut(n,a,x,y,w,h)}
   // Turns one family of colours into another, so the beams and garlands can hang on a new wall.
   const dye=(y0,y1,test,to)=>{const d=c.getImageData(0,y0,1920,y1-y0),q=d.data;for(let i=0;i<q.length;i+=4){const r=q[i],g=q[i+1],b=q[i+2],M=Math.max(r,g,b),m=Math.min(r,g,b);if(M-m<6)continue;let h=M===r?((g-b)/(M-m)+6)%6:M===g?(b-r)/(M-m)+2:(r-g)/(M-m)+4;h*=60;if(test(h,(M-m)/M,M,(i>>2)%1920,y0+((i>>2)/1920|0))){const v=M/255;q[i]=to[0]*v;q[i+1]=to[1]*v;q[i+2]=to[2]*v}}c.putImageData(d,0,y0)}
   // Beams, garland and blank cream sign at the top, panelling at the bottom, striped paper between.
   const base=(dark,light,to)=>{
    c.drawImage(art['workshop-2'],0,0);dye(0,250,(h,s,v,x)=>s>.4&&(h>322&&h<350||h>322&&h<358&&v<150&&![960,425,1495].some(q=>Math.abs(q-x)<95)),to)
    c.drawImage(art['workshop-2'],0,640,1920,362,0,640,1920,362);dye(640,1002,()=>true,to.map(v=>v*.75+40))
    for(let x=16;x<624;x+=12)rect(x,83,12,137,x/12%2<1?dark:light);for(let x=22;x<624;x+=24)for(let y=96;y<216;y+=20){const q=y+(x/24|0)%2*10;rect(x,q,1,5,'#ffffff16');rect(x-2,q+2,5,1,'#ffffff16')}
    for(const x of [4,622]){rect(x,60,14,164,'#7a4427');rect(x,60,2,164,'#c98343')}
    // The sweet cupboards' tops are painted over, following the line of the garland.
    for(const q of [0,1])for(let x=36;x<352;x+=3){const X=q?1917-x:x,y=x<130?100:x<185?150:x<255?150:150+(x-130)*.2;c.fillStyle=Math.floor(X/36)%2?light:dark;c.fillRect(X,y+14,3,250-y)}
    rect(16,80,608,5,ink);rect(16,81,608,3,'#8d5130');rect(16,81,608,1,'#e0a052')
    rect(16,219,608,6,ink);rect(16,220,608,4,'#8d5130');rect(16,220,608,1,'#ffc46a')
   }
   const shelf=(x,y,w)=>{box(x,y,w,4,'#a8642f','#ffd27a');for(const u of [x+4,x+w-8])box(u,y+5,4,6,'#7a4427')}
   const kit={c,rect,box,ball,glow,cut,photo,dye,base,shelf,shade}
   fn(kit);out[name]=cv.toDataURL()
  }
  const reds=['#c9364c','#2f7a5a','#e0a13a','#3f7fd8','#8a4ad0','#e8723a']
  room('rec',({rect,box,ball,glow,photo,base,shelf})=>{
   base('#183a30','#1d4639',[60,150,112])
   // Three arcade cabinets of nobody's make. The game lights the screens.
   ;[[28,'#b5273c','#ffd548'],[78,'#31478f','#7affd0'],[128,'#6a3b86','#ff9ad0']].forEach(([x,k,lit],i)=>{
    box(x,106,44,113,k);box(x+3,109,38,14,lit,'#fff');for(let j=0;j<6;j++)rect(x+6+j*6,113+(j+i)%3*2,4,4,[k,'#fff6ec',ink][j%3])
    box(x+4,128,36,32,'#0d1024','#3a4a86');box(x-1,163,46,11,'#2a2438','#8f94b4');rect(x+9,159,2,6,ink);ball(x+10,158,2,'#e8324a');for(let j=0;j<3;j++)rect(x+22+j*6,167,3,2,['#ffd548','#48e9a1','#57c8ff'][j])
    for(let j=0;j<5;j++)rect(x+4+j*8,180+j%2*5,5,5,lit);box(x+14,196,16,15,'#24202f','#8f94b4');rect(x+18,201,2,5,'#ffd548');rect(x+25,201,2,5,'#ffd548');glow(x+22,140,36,lit+'44')
   })
   // The family on the wall: pets, the beach, a wedding, the children and a birthday.
   photo('gallery',[282,165,256,328],186,90,48,61);photo('stairs-1',[462,142,276,444],242,88,39,63);photo('stairs-1',[800,98,324,506],289,87,41,64);photo('gallery',[576,122,320,400],338,90,49,61);photo('stairs-2',[882,188,358,676],395,87,35,66)
   // A games table, an old sofa, popcorn and a shelf of board games.
   box(196,194,80,5,'#a8642f','#ffd27a');for(const x of [202,264])box(x,200,5,19,'#7a4427');for(let i=0;i<4;i++)for(let j=0;j<8;j++)rect(216+j*4,187+i*2,4,2,(i+j)%2?'#f6ead0':'#8f2740');ball(222,187,1.6,'#e8324a');ball(240,189,1.6,'#24202f');box(254,184,14,9,'#e0a13a','#fff3c0')
   box(352,170,104,34,'#8a4a2e','#d98a5a');for(let i=0;i<2;i++)for(let j=0;j<5;j++)rect(362+j*20,178+i*11,2,2,'#5a2c1c');box(358,192,46,14,'#a35f36','#e8a070');box(404,192,46,14,'#a35f36','#e8a070');box(346,182,12,32,'#8a4a2e','#e8a070');box(450,182,12,32,'#8a4a2e','#e8a070');box(358,206,92,8,'#6a3420');rect(352,214,5,5,ink);rect(451,214,5,5,ink)
   box(364,176,18,17,'#b5273c','#ff9a8a');rect(370,182,6,5,'#fff4d2');for(let i=0;i<8;i++){rect(408,168+i*5,32,5,['#c9364c','#f6ead0','#2f7a5a'][i%3])}for(let j=0;j<4;j++)rect(412+j*8,168,2,40,'#00000030');for(let j=0;j<8;j++)rect(408+j*4,208,2,4,'#f6ead0')
   box(470,132,40,8,'#e8324a','#ffc0a0');for(let j=0;j<5;j++)rect(472+j*8,134,4,6,'#fff4d2');box(472,141,36,42,'#3a3358','#bfe9ff');box(468,184,44,10,'#e8324a','#ff9a8a');box(472,195,36,18,'#b5273c','#ff9a8a');for(const x of [480,500])ball(x,214,5,'#ffce66');glow(490,160,34,'#ffc45a55')
   box(526,100,88,119,'#5f3322','#c98343');for(let r=0;r<4;r++){rect(529,103+r*29,82,26,'#2a1420');let x=531;for(let i=0;x<600;i++){const w=10+(i*7+r*5)%9,h=r%2?18:8;if(r%2)box(x,128+r*29-h,w*.6,h,reds[(i+r)%6]),x+=w*.6+3;else{for(let q=0;q<2+(i%2);q++)box(x,120+r*29-q*8,w+12,6,reds[(i+q+r)%6],'#fff4d288');x+=w+16}}rect(526,129+r*29,88,2,'#e0a052')}
   glow(320,150,150,'#ffb85022')
  })
  room('gym',({c,rect,box,ball,glow,base,shelf})=>{
   base('#1c3a52','#22455f',[70,140,175])
   // A long mirror shows only the empty room.
   box(30,94,160,104,'#b5763c','#ffd27a');const g=c.createLinearGradient(90,290,560,590);g.addColorStop(0,'#5f86a0');g.addColorStop(.45,'#36566f');g.addColorStop(1,'#1c3247');c.fillStyle=g;c.fillRect(102,294,456,288);rect(34,178,152,16,'#4a2a1e');rect(34,178,152,1,'#e0a052');for(const x of [58,100,150])for(let i=0;i<60;i++)rect(x+i*.35,100+i*1.3,x===100?9:3,1.4,'#ffffff14');for(let i=0;i<12;i++){const x=40+i*13;ball(x,90+Math.sin(i)*1.5,2.5,['#ff5a66','#48e9a1','#ffd548','#57c8ff'][i%4])}
   // Weights, balls and mats.
   box(206,150,82,4,'#8f94b4','#eef3ff');box(206,184,82,4,'#8f94b4','#eef3ff');for(const x of [208,281])box(x,136,5,83,'#5d6280','#c9ccdd');for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=218+i*17,y=144+r*34;rect(x-5,y-1,14,3,'#dfe4f4');for(const q of [-6,6])box(x+q,y-5,4,10,reds[(i+r*2)%6])}
   for(let i=0;i<4;i++)ball(220+i*18,209,8-i,reds[(i+1)%6]);ball(320,203,15,'#e8723a','#ffd9b8');rect(307,200,27,1,'#b5482a');rect(307,207,27,1,'#b5482a')
   for(let i=0;i<2;i++){const x=424+i*11,k=['#8a4ad0','#2f9a6a'][i];box(x,168,8,51,k);rect(x+2,170,3,2,'#00000055')}
   // A vintage exercise bike. The game turns its wheel.
   rect(508,216,50,3,ink);for(const [a,b,d,e] of [[522,200,534,174],[534,174,550,180],[522,200,552,206],[550,180,554,206]])for(let i=0;i<=20;i++)rect(a+(d-a)*i/20-1.5,b+(e-b)*i/20-1.5,4,4,'#c9364c');box(526,168,16,5,'#4a2a1e','#c98343');box(548,160,3,20,'#c9ccdd');box(542,158,14,4,'#24202f','#8f94b4');for(let i=0;i<9;i++)rect(542+i*1.6,164+i%3*3,1.4,4,i%2?'#ffd548':'#e8324a');for(const x of [511,553])box(x,208,4,10,'#5d6280')
   shelf(566,122,46);for(let i=0;i<3;i++)for(let j=0;j<3-i%2;j++)box(569+i*15,116-j*6,12,5,['#f6ead0','#c9364c','#8fd4c0'][(i+j)%3],'#fff')
   box(572,150,34,44,'#8d5130','#ffd27a');rect(575,153,28,38,'#f6ead0');for(const [x,y] of [[583,162],[595,172],[583,182]]){ball(x,y,3,'#e8a070',null);rect(x-1,y+3,3,6,'#2f7a5a')}
   glow(120,140,90,'#bfe9ff22');glow(440,120,110,'#ffc45a22')
  })
  room('laundry',({c,rect,box,ball,glow,cut,dye,shelf})=>{
   // Mint tiles from the washing room upstairs, without its washing line.
   const im=art['bathroom-1'];c.drawImage(im,0,0);for(let y=150;y<1002;y+=264)c.drawImage(im,620,722,1240,264,0,y,1240,264),c.drawImage(im,620,722,1240,264,1240,y,1240,264)
   c.drawImage(im,620,722,130,72,310,78,130,72)
   dye(0,1002,(h,s,v,x,y)=>(h>318||h<(y<150?9:14))&&s<.84&&!(y<190&&(x<200||x>1715)&&s>.7),[178,226,200])
   rect(103,26,44,24,'#0c241f66');{const g=c.createLinearGradient(0,150,0,420);g.addColorStop(0,'#0c241f88');g.addColorStop(1,'#0c241f00');c.fillStyle=g;c.fillRect(0,150,1920,270)}
   rect(0,224,640,110,'#12302aaa');rect(0,219,640,6,ink);rect(0,220,640,4,'#8d5130');rect(0,220,640,1,'#ffc46a')
   box(223,53,194,43,'#f6ead0','#fff',.1);box(227,57,186,35,'#fff4dc','#fff',.06);for(const x of [229,408])for(const y of [59,87])ball(x+1,y+1,1.5,'#e0a052')
   // Three front loaders. The game tumbles the clothes.
   for(let i=0;i<3;i++){const x=26+i*62;box(x,155,58,64,'#eef0f4','#fff',.22);rect(x,168,58,1,'#9aa4bc');box(x+4,158,14,7,'#57a0c8');ball(x+38,161.5,3,'#c9ccdd');ball(x+49,161.5,3,'#c9ccdd');ball(x+29,194,20,'#b9c0d4');ball(x+29,194,16,'#1c2a44',null)}
   shelf(26,142,180);for(let i=0;i<11;i++){const x=30+i*16,k=reds[(i*2)%6];if(i%3===1){box(x,122,9,19,k);box(x+2,117,5,4,'#f6ead0')}else{box(x,118+i%2*4,12,23-i%2*4,k);rect(x+2,126,8,8,'#fff4d2');ball(x+6,130,1.6,k,null)}}
   // Odd socks, an ironing board and baskets.
   for(let i=0;i<46;i++){const u=i/46,x=346+(i*37%94),h=26*Math.sin((x-346)/94*Math.PI)+6,y=214-(i*23%100)/100*h,k=reds[i%6];rect(x-1,y-5,6,9,ink);rect(x,y-4,4,7,k);rect(x,y+1,9,4,k);rect(x,y-4,4,1.5,'#fff6ec');rect(x,y-1,4,1,'#ffffff88')}
   for(let i=0;i<=60;i+=2){rect(462+i*.8,182+i*.6,4,4,'#8f94b4');rect(510-i*.8,182+i*.6,4,4,'#8f94b4')}box(446,176,88,6,'#e8723a','#ffd9b8');for(let i=0;i<7;i++)rect(450+i*12,178,5,2,'#fff4d2');box(462,166,20,8,'#57a0c8','#dff4ff');rect(466,161,12,3,ink)
   for(const [x,k] of [[548,'#c98343'],[584,'#a8642f']]){box(x,194,32,25,k,'#ffd27a');for(let i=0;i<4;i++)for(let j=0;j<5;j++)rect(x+1+j*6+i%2*3,196+i*6,4,3,'#00000033');for(let i=0;i<5;i++)ball(x+5+i*5.5,191-i%2*3,5,reds[(i+(x>560?2:0))%6],null)}
   shelf(560,150,54);for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(563+i*13,144-j*6,11,5,['#f6ead0','#c9364c','#8fd4c0','#e0a13a'][(i+j)%4],'#fff');glow(320,60,120,'#ffd08a33')
  })
  // Children's drawings: a tree, the dog, a snowman and the house.
  room('play',({c,rect,box,ball,glow,cut,photo,base})=>{
   base('#233a7a','#294489',[84,124,214])
   cut('games',[566,206,424,186],214,94,212,93)
   const k=['#e8324a','#ffb31a','#3f7fd8','#2f9a6a'],brick=(x,y,w,q)=>{for(let i=3;i<w-3;i+=8)box(x+i,y-3,4,3,k[q%4],'#ffffff88',.2);box(x,y,w,9,k[q%4],'#ffffff88',.2)}
   const crayon=(x,y,n)=>{
    rect(x+1,y+2,38,34,'#00000055');rect(x,y,38,34,'#f6ead0');rect(x,y,38,1,'#fff');rect(x+16,y-2,5,4,['#e8324a','#57c8ff','#ffd548','#2f9a6a'][n]);rect(x+3,y+28,32,2,['#2f9a6a','#8fb8d8','#8fb8d8','#2f9a6a'][n])
    if(n===0){for(let i=0;i<9;i++)rect(x+18-i,y+6+i*2,i*2+2,1.5,'#2f9a6a');rect(x+17,y+24,4,5,'#8d5130');rect(x+17,y+3,4,3,'#ffb31a');for(const [a,b] of [[15,14],[21,17],[13,21],[23,22]])rect(x+a,y+b,2,2,'#e8324a')}
    if(n===1){rect(x+9,y+14,17,8,'#c98343');rect(x+23,y+9,8,8,'#c98343');rect(x+22,y+9,3,7,'#8d5130');rect(x+28,y+11,1.5,1.5,ink);rect(x+31,y+13,2,2,ink);for(const a of [10,14,20,24])rect(x+a,y+22,2,6,'#c98343');rect(x+6,y+11,3,5,'#c98343')}
    if(n===2){for(const [b,q] of [[22,6],[13,4.5]])ball(x+19,y+b,q,'#ffffff',null);rect(x+14,y+6,10,2,ink);rect(x+16,y+2,6,5,ink);rect(x+20,y+13,4,1.5,'#ff8a2e');rect(x+14,y+17,10,2,'#e8324a')}
    if(n===3){rect(x+9,y+14,20,14,'#e8723a');for(let i=0;i<8;i++)rect(x+11+i-i*0,y+13-i,16-i*2+i*0,1.2,'#e8324a');rect(x+17,y+20,5,8,'#3f7fd8');rect(x+11,y+17,4,4,'#ffd548');rect(x+30,y+4,5,5,'#ffd548')}
   }
   // Brick towers, a ball pit and crayon drawings.
   for(let r=0;r<12;r++)for(let i=0;i<4;i++)if(r<[9,12,7,4][i])brick(24+i*21+(r%2?3:0),210-r*10,19,r*3+i*2+(r*i%3))
   crayon(126,96,0);crayon(160,104,1);crayon(138,148,2)
   for(let i=0;i<70;i++)ball(124+(i*29%78),204-(i*13%14),4,reds[i%6],'#ffffff88');box(116,205,94,14,'#e8324a','#ffb0a0');for(let i=0;i<8;i++)rect(120+i*12,208,6,8,'#ffd548')
   // A toy kitchen, a toy chest and a little arcade cabinet.
   box(440,150,56,69,'#8fd4c0','#eafff6');box(440,146,56,5,'#c98343','#ffd27a');for(const x of [452,470,486])ball(x,158,2,'#e8324a');box(446,166,30,28,'#f6ead0','#fff');box(449,170,24,14,'#24304f','#57a0c8');box(480,166,13,50,'#5aa892');box(446,198,30,16,'#5aa892');ball(454,141,5,'#e0a13a');box(472,137,14,8,'#e8324a','#ff9a8a');rect(486,140,6,2,ink)
   box(508,184,60,35,'#a35f36','#ffd27a');rect(508,196,60,3,'#ffce66');box(533,193,9,10,'#ffce66','#fff3c0');box(506,166,64,8,'#8d5130','#ffd27a');for(let i=0;i<5;i++)rect(520+i%2*2,182-i*4,9,3,i%2?'#ffd35b':'#e8324a');ball(525,160,5,'#ffd9b8');ball(548,178,6,'#57c8ff');ball(558,180,5,'#ffb31a')
   box(580,132,34,87,'#6a3b86','#d9a0ff');box(583,135,28,9,'#ffd548','#fff');box(583,148,28,24,'#0d1024','#3a4a86');box(579,175,36,8,'#2a2438','#8f94b4');ball(588,173,2,'#e8324a');rect(598,178,3,2,'#48e9a1');rect(604,178,3,2,'#ffd548');glow(597,160,34,'#b67bff44');glow(160,150,90,'#ffffff12')
   crayon(446,96,3);crayon(492,92,1);crayon(532,100,0)
  })
  // Santa only walks through the garage, on his way in from the coal cellar.
  room('garage',({c,rect,box,ball,glow,cut,photo,shelf})=>{
   rect(0,0,640,334,'#2b3346');for(let y=0;y<250;y+=12)for(let x=-(y/12%2)*14;x<640;x+=28){rect(x,y,27,11,(x*7+y*3|0)%5<2?'#323b50':'#2e374b');rect(x,y,27,1,'#465069')}
   rect(0,0,640,12,'#4a2a1e');rect(0,11,640,1,'#c98343')
   // The big door, shut, with snow blown in underneath.
   box(196,44,252,206,'#6f7f95','#b9c6da',.12);for(let r=0;r<4;r++)for(let i=0;i<4;i++){const x=202+i*61,y=50+r*50;if(r)box(x,y,56,44,'#64748b','#9fb0c8',.15);else{box(x,y,56,44,'#4a5a72');rect(x+4,y+4,48,36,'#2c4a7e');for(let q=0;q<9;q++)rect(x+6+(q*17)%42,y+8+(q*11)%20,2,2,'#eaf4ff');rect(x+4,y+30,48,10,'#eaf4ff');rect(x+26,y+4,3,36,'#4a5a72')}}
   box(312,156,20,5,'#c9ccdd','#fff');for(let i=0;i<40;i++)ball(200+i*6.2,252-(i*7%4),5,'#dfeaf6',null)
   // The family car with a tree on the roof, under half a dust sheet.
   const k='#a8323c';box(22,168,158,58,k,'#ff9a8a');box(44,122,114,48,k,'#ff9a8a');box(52,129,98,38,'#27405f','#8fb8d8');for(let i=0;i<20;i++)rect(60+i*1.2,132+i*1.6,9,1.6,'#ffffff18');for(const x of [42,160]){ball(x,190,11,'#c9ccdd');ball(x,190,8,'#fff0b0')}box(62,182,78,20,'#24202f','#8f94b4');for(let i=0;i<9;i++)rect(65+i*8.4,184,3,16,'#c9ccdd');box(16,212,170,10,'#c9ccdd','#fff');for(const x of [34,144])box(x,224,24,24,'#1a1624')
   for(let i=0;i<60;i++){const x=24+i*2.6;rect(x,100+(i%7)*2,3,20-i%7*2,i%2?'#1f5a3a':'#2f7a4c');rect(x,98+i*13%18,5,2,'#48a06a')}for(const x of [70,130])rect(x,96,2,28,'#e0c8a0');for(let i=0;i<150;i++){const x=110+i*.5,top=120+Math.max(0,20-i)*2;rect(x,top,1,104+Math.sin(i*.3)*4-top+118,i%16<3?'#b9b4a8':'#d8d2c2')}
   // Tools, paint and the children's things.
   cut('workshop-6',[700,225,380,300],468,58,118,93);shelf(462,170,160);for(let i=0;i<8;i++){box(468+i*19,152,13,17,reds[i%6]);rect(468+i*19,154,13,2,'#eef0f4');rect(471+i*19,158,7,6,'#fff4d2')}
   box(466,206,120,6,'#a8642f','#ffd27a');for(const x of [472,574])box(x,213,7,36,'#7a4427');box(490,222,64,27,'#8d5130','#e0a052');for(let i=0;i<9;i++)ball(494+i*7,221-i%2*2,3,['#ff5a66','#48e9a1','#ffd548','#57c8ff'][i%4])
   for(let i=0;i<4;i++)rect(596+i*5,186,3,62,'#c98343');rect(594,196,22,3,'#8d5130');rect(594,226,22,3,'#8d5130');rect(592,248,28,2,'#c9ccdd')
   rect(319,0,2,18,ink);box(306,18,28,7,'#4a6a5a','#8fd4c0');ball(320,28,4,'#ffe9a0');glow(320,32,150,'#ffc45a44');glow(530,120,100,'#ffb85022')
   rect(0,250,640,84,'#4a4650');rect(0,250,640,2,'#8a8490');for(let i=0;i<14;i++)rect(i*53%620,258+i*17%66,30+i*7%40,2,'#3c3842');for(const [x,y,w] of [[90,284,70],[380,300,50]])rect(x,y,w,4,'#24202c')
  })
  return out
 },src)
 // Plain RGB, like every painting, so shrink.cjs makes it an AVIF.
 for(const n in out)execFileSync('ffmpeg',['-v','error','-y','-i','-','-pix_fmt','rgb24','art/rooms/standin-'+n+'.png'],{input:Buffer.from(out[n].split(',')[1],'base64')})
 await b.close();console.log(Object.keys(out).join(' '))
})()
