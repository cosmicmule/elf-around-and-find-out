// Cuts the rocking horses, gears, wheels, lanterns, plants and other hanging things out of the painted walls, so they can move without dragging the wall along.
// Each becomes art/<level>/<name>.png: the piece on the left, and on the right the wall painted in where it stood.
// Usage: node tools/cut-moves.cjs, then node tools/shrink.cjs. Boxes are in pixels of the wall. src/alive-rooms.js has the matching list.
const fs=require('fs'),path=require('path')
process.chdir(path.join(__dirname,'..'))
// Rules are plain text because they run in the browser page. d is the distance from the middle, 0 to 1.
const help=`const green=(r,g,b)=>g>72&&g>r+18&&g>b+18,saddle=(r,g,b)=>r>95&&g<r*.45&&b<r*.5;`
const dark=m=>`Math.max(r,g,b)<${m}&&!green(r,g,b)&&!saddle(r,g,b)`,gold=(k=.36,m=95)=>`r>${m}&&g>r*${k}&&r-b>45`,red=`r>100&&g<r*.45&&r-b>48`
// bg: which colours are wall. It spreads from the edge of the box and from the seeds. fg: which colours are the piece.
const list=[
 {n:'horse-trains',wall:'workshop-3',box:[34,155,176,152],bg:dark(100),seeds:[[118,270]],floor:302},
 {n:'horse-quilt',wall:'workshop-5',box:[990,140,188,156],bg:dark(82),seeds:[[1068,264]],floor:291},
 // This one stands on a wall of its own colours, so its outline and the gap under it are traced by hand.
 {n:'horse-paint',wall:'workshop-6',box:[62,148,220,150],trace:[[[222,161],[226,159],[231,163],[236,160],[242,165],[243,174],[249,190],[253,200],[252,208],[242,214],[236,213],[230,206],[221,201],[221,221],[219,231],[230,245],[235,260],[241,263],[251,258],[267,258],[271,266],[267,274],[249,282],[222,291],[191,295],[160,295],[128,292],[93,280],[76,273],[72,264],[78,258],[89,259],[104,265],[109,255],[124,239],[123,217],[115,231],[105,239],[104,248],[91,248],[83,237],[92,229],[92,215],[99,204],[113,199],[124,201],[130,206],[144,202],[179,201],[180,188],[187,174],[201,165],[216,163]],[[125,269],[130,260],[148,245],[167,251],[191,248],[218,269],[191,276],[167,278],[144,276]]],floor:295},
 {n:'horse-stage',wall:'workshop-8',box:[50,216,176,140],bg:dark(100),seeds:[[132,323]],floor:351},
 {n:'horse-dollhouse',wall:'workshop-4',box:[860,292,148,146],bg:'r<150&&g<r*.6&&!green(r,g,b)&&!(r>120&&g<r*.3)',seeds:[[929,397]],floor:434},
 {n:'horse-attic',wall:'attic-2',box:[738,190,434,434],bg:dark(92),seeds:[[940,540]],floor:621},
 {n:'horse-hats',wall:'attic-5',box:[896,274,142,166],bg:dark(96),seeds:[[970,410]],floor:436},
 {n:'horse-piano',wall:'attic-6',box:[124,264,190,212],bg:dark(90),seeds:[[218,430]],floor:471},
 {n:'gear-steam-a',wall:'workshop-1',mid:[602,341],r:105,fg:gold(),copy:[8,80]},
 {n:'gear-steam-b',wall:'workshop-1',mid:[654,523],r:72,fg:gold(.36,72),copy:[15,100]},
 {n:'wheel-steam',wall:'workshop-1',mid:[1639,375],r:49,fg:`d<.24||d<.8&&(${gold(.5)})||d>=.76&&(${red})`},
 {n:'gear-test-a',wall:'workshop-7',mid:[118,239],r:73,fg:gold()},
 {n:'gear-test-b',wall:'workshop-7',mid:[211,249],r:34,fg:gold(),copy:[150,205]},
 {n:'wheel-test',wall:'workshop-7',mid:[224,644],r:36,fg:'d<.28||'+red},
 {n:'gear-clocks',wall:'attic-4',mid:[928,425],r:210,squash:.69,fg:'d<.3||'+gold(.36,112)},
 {n:'wheel-pipes-a',wall:'bathroom-6',mid:[1052,223],r:54,fg:'d<.24||'+red},
 {n:'wheel-pipes-b',wall:'bathroom-6',mid:[1436,320],r:50,fg:'d<.24||'+red},
 {n:'wheel-pipes-c',wall:'bathroom-6',mid:[1055,512],r:41,fg:'d<.24||'+red},
 {n:'wheel-ship',wall:'bathroom-8',mid:[1764,456],r:156,wide:12,fg:'d<.23||d>.57&&d<.715||'+gold(.4,130)},
 {n:'gear-cocoa',wall:'kitchen-5',mid:[265,153],r:55,fg:gold(.42,110),copy:[-72,80]},
 {n:'gear-cocoa-top',wall:'kitchen-5',mid:[232,82],r:26,fg:'d<.45||'+gold(.5)},
 {n:'gear-cookies-a',wall:'kitchen-6',mid:[332,336],r:34,fg:gold(.45,110)},
 {n:'gear-cookies-b',wall:'kitchen-6',mid:[295,379],r:28,fg:gold(.45,110)}
]
// Hanging things. half lists how wide a lantern is to each side of its middle, as [how far down, how wide], so its outline is exact.
const hang=(n,wall,x,y,cx,half,more)=>({n,wall,box:[x,y,Math.round(cx*2)+2,half[half.length-1][0]+4],cx,half,...more})
const ball=(x,y,r,s,from)=>[[[s-3,from],[s+3,from],[s+3,y-r+2],[s-3,y-r+2]],round(x,y,r,r,0)]
const round=(x,y,a,b,turn)=>Array.from({length:48},(_,i)=>{const t=i*Math.PI/24,u=Math.cos(t)*a,v=Math.sin(t)*b;return [x+u*Math.cos(turn)-v*Math.sin(turn),y+u*Math.sin(turn)+v*Math.cos(turn)]})
const from=(X,Y,l)=>l.map(q=>q.map(([x,y])=>[x+X,y+Y]))
const garden=[[0,8],[45,9],[50,16],[63,18],[70,25],[80,34],[88,39],[91,48],[98,48],[101,41],[104,39],[120,37],[140,33],[157,30],[158,34],[166,34],[168,26],[176,20],[182,12],[186,9],[190,10],[193,13],[197,12],[200,7],[206,5],[212,3]]
const barracks=[[33,4],[40,7],[46,9],[48,16],[54,17],[57,21],[65,31],[70,37],[72,43],[78,43],[80,35],[90,32],[110,29],[122,27],[124,31],[134,31],[137,25],[143,16],[147,7],[155,6],[162,2]]
const shade=d=>[[18-18+d,4],[72+d,4],[75+d,10],[95+d,10],[100+d,15],[112+d,19],[118+d,25],[130+d,37],[145+d,44],[156+d,47],[161+d,53],[171+d,53],[173+d,31],[180+d,25],[190+d,21],[197+d,14],[203+d,5]]
const tin=[[8,5],[35,6],[42,9],[47,15],[52,15],[56,21],[64,29],[74,37],[81,39],[83,45],[91,45],[93,38],[146,37],[148,41],[158,41],[160,35],[168,27],[175,19],[182,11],[186,7],[190,4],[195,1]]
const moth=[[0,4],[25,6],[30,9],[40,10],[46,15],[52,20],[60,29],[65,34],[72,34],[73,29],[132,29],[133,32],[140,33],[143,26],[150,16],[156,8],[160,6],[165,2]]
const star=[[0,7],[58,8],[60,11],[64,16],[72,18],[80,18],[86,14],[92,19],[98,25],[106,35],[115,42],[122,45],[126,40],[130,39],[150,36],[185,30],[187,32],[197,32],[198,25],[208,17],[215,15],[217,7],[222,6],[231,6],[236,2]]
const mesh=[[3,3],[7,10],[23,10],[26,6],[44,6],[48,10],[53,11],[58,17],[64,22],[69,27],[77,27],[78,23],[118,23],[120,25],[127,25],[130,18],[134,11],[137,6],[142,3]]
const fern=[[0,8],[30,12],[95,42],[98,66],[125,104],[200,118],[250,100],[266,66]],leaf='Math.max(r,g)>62&&Math.max(r,g)>b+18',copper='r>98&&r>b+38&&r>g+18'
list.push(
 hang('hang-fern-a','garden',141,135,144.5,fern,{fg:leaf}),hang('hang-fern-b','garden',1098,135,144.5,fern,{fg:leaf}),
 hang('hang-garden-a','garden',435,233,67,garden),hang('hang-garden-b','garden',966,233,67.7,garden),
 hang('hang-barracks-a','barracks',154,104,71.3,barracks),hang('hang-barracks-b','barracks',1238,104,73.3,barracks),
 {n:'hang-shears-a',wall:'wrapping',box:[178,602,150,124],fg:gold(.4,110),all:1},{n:'hang-shears-b',wall:'wrapping',box:[1206,602,150,124],fg:gold(.4,110),all:1},
 {n:'hang-sock-a',wall:'fireside',box:[598,600,122,178],grab:1},
 {n:'hang-sock-b',wall:'fireside',box:[708,600,130,178],trace:from(723,570,[[[42,36],[54,38],[94,62],[96,70],[89,91],[81,91],[72,118],[66,143],[68,165],[63,180],[48,186],[35,180],[15,162],[2,150],[-5,143],[-5,132],[10,117],[25,92],[32,73],[30,64],[38,42]]])},
 {n:'hang-sock-c',wall:'fireside',box:[822,600,116,178],grab:1},
 hang('hang-shade-a','attic-2',267,162,86,shade(0)),hang('hang-shade-b','attic-2',1482,144,86,shade(18)),
 hang('hang-tin-a','attic-3',606,192,59,tin),hang('hang-tin-b','attic-3',1212,192,53.4,tin),
 hang('hang-moth-a','attic-7',366,234,68,moth),hang('hang-moth-b','attic-7',1419,234,69.4,moth),
 hang('hang-granny-a','attic-8',423,180,68,star),hang('hang-granny-b','attic-8',1362,180,67.4,star),
 {n:'hang-banner',wall:'attic-8',box:[810,116,300,226],grab:1},
 hang('hang-lamp','bathroom-1',831,12,136.6,[[0,10],[10,15],[22,17],[26,25],[50,27],[58,33],[64,51],[80,73],[95,83],[100,91],[113,91],[118,79],[122,46],[130,43],[150,41],[165,29],[172,14],[177,5]]),
 {n:'wash-jumpers',wall:'bathroom-1',box:[630,216,786,186],skip:[820,216,220,34],grab:1,all:1},{n:'wash-boots',wall:'bathroom-1',box:[618,414,804,192],grab:1,all:1},
 {n:'hang-moon',wall:'bedroom-0',box:[1644,76,150,146],grab:1,all:1},
 {n:'hang-jupiter',wall:'bedroom-1',box:[522,70,136,242],trace:from(501,48,ball(88,196,58,85,26)),join:1},
 {n:'hang-saturn',wall:'bedroom-1',box:[1168,84,260,232],trace:from(1161,48,[...ball(130,194,58,113,40),round(128,194,122,27,-.41)]),join:1},
 {n:'hang-neptune',wall:'bedroom-1',box:[1402,66,106,242],trace:from(1389,48,ball(66,210,43.5,63.4,24)),join:1},
 {n:'hang-pluto',wall:'bedroom-1',box:[1484,60,86,138],trace:from(1464,30,ball(62.7,124,37.5,62,34)),join:1},
 {n:'hang-earth',wall:'bedroom-1',box:[664,94,108,242],trace:from(693,48,ball(24,238,44,20.6,50)),join:1},
 hang('hang-star','bedroom-1',693,48,66,[[34,3],[100,6],[111,10],[112,29],[164,29]],{fg:'r>90&&r-b>40'}),
 {n:'hang-sun-a',wall:'bedroom-8',box:[252,108,126,140],grab:1},{n:'hang-sun-b',wall:'bedroom-8',box:[1539,108,126,140],grab:1},
 {n:'rex-a',wall:'bedroom-3',box:[345,156,222,246],grab:1,plain:1},{n:'rex-b',wall:'bedroom-3',box:[1353,156,222,246],grab:1,plain:1},
 hang('hang-mesh-a','kitchen-1',698,307,43.4,mesh),hang('hang-mesh-b','kitchen-1',1210,307,50,mesh),
 {n:'pans-a',wall:'pantry',box:[616,291,458,196],fg:copper,all:1},{n:'pans-b',wall:'kitchen-2',box:[92,264,320,184],fg:'r>98&&r>b+38&&(r>g+18||r>170)',all:1},{n:'pans-c',wall:'kitchen-3',box:[528,435,493,152],fg:copper,all:1},
 {n:'hams',wall:'kitchen-4',box:[972,52,416,254],grab:1,all:1}
)
const home={garden:'parlor',barracks:'parlor',wrapping:'parlor',fireside:'parlor',pantry:'kitchen'}
;(async()=>{
 const browser=await require('playwright').chromium.launch(),page=await browser.newPage();await page.addScriptTag({path:'tools/cutout.js'})
 for(const p of list){
  const url='data:image/png;base64,'+fs.readFileSync('art/rooms/'+p.wall+'.png').toString('base64')
  const squash=p.squash||1
  if(p.mid){const a=Math.ceil(p.r*squash)+6,b=p.r+6;p.box=[p.mid[0]-a,p.mid[1]-b,a*2,b*2]}
  const out=await page.evaluate(async([p,url,rule,squash])=>{
   const test=new Function('r','g','b','d',rule),im=new Image();im.src=url;await im.decode();const [X,Y,w,h]=p.box,c=Object.assign(document.createElement('canvas'),{width:w*2,height:h}).getContext('2d')
   c.drawImage(im,X,Y,w,h,0,0,w,h);const s=c.getImageData(0,0,w,h),d=s.data,N=w*h;let on=new Uint8Array(N)
   const near=(f,q,n=1)=>{for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const x=q%w+i,y=(q/w|0)+j;if(x>=0&&y>=0&&x<w&&y<h&&f[y*w+x])return true}return false}
   const wide=y=>{const l=p.half;if(y<l[0][0])return 0;for(let i=1;i<l.length;i++)if(y<=l[i][0]){const [a,b]=l[i-1],[e,f]=l[i];return b+(f-b)*(y-a)/(e-a)}return 0}
   if(p.trace){const m=Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');m.beginPath();for(const l of p.trace){l.forEach(([x,y],i)=>i?m.lineTo(x-X,y-Y):m.moveTo(x-X,y-Y));m.closePath()}m.fill(p.join?'nonzero':'evenodd');const a=m.getImageData(0,0,w,h).data;for(let q=0;q<N;q++)on[q]=a[q*4+3]>120&&!(Y+(q/w|0)>=p.floor)?1:0}
   else if(p.grab){const sure=new Uint8Array(N);for(let q=0;q<N;q++){const a=Math.abs(q%w/w-.5)*2,e=(q/w|0)/h;const s=p.skip,X1=q%w+X,Y1=(q/w|0)+Y;sure[q]=s&&X1>=s[0]&&X1<s[0]+s[2]&&Y1>=s[1]&&Y1<s[1]+s[3]?2:p.all?(a>.985||e>.97?2:0):a>.96||e>.97||e<.12&&a>.5?2:Math.hypot(a/.28,(e-.58)/.16)<1||!p.plain&&a<.03&&e<.5?1:0}on=cutout(d,w,h,sure)}
   else if(p.half&&!p.fg){for(let q=0;q<N;q++)on[q]=Math.abs(q%w+.5-p.cx)<wide(q/w|0)?1:0}
   else if(p.fg){for(let q=0;q<N;q++){const z=p.mid?Math.hypot((q%w+X-p.mid[0])/squash,(q/w|0)+Y-p.mid[1])/p.r:0;on[q]=z<1&&(!p.half||Math.abs(q%w-p.cx)<wide(q/w|0))&&!(Y+(q/w|0)>=p.floor)&&test(d[q*4],d[q*4+1],d[q*4+2],z)?1:0}
    // Close pinholes such as bolts and scratches.
    const fat=on.map((_,q)=>near(on,q)?1:0),off=fat.map(v=>1-v);on=on.map((_,q)=>near(off,q)?0:1)
   }else{
    on.fill(1);const todo=[];const go=(x,y)=>{const q=y*w+x;if(x<0||y<0||x>=w||y>=h||!on[q])return;if(test(d[q*4],d[q*4+1],d[q*4+2])||Y+y>=p.floor){on[q]=0;todo.push(q)}}
    for(let x=0;x<w;x++){go(x,0);go(x,h-1)}for(let y=0;y<h;y++){go(0,y);go(w-1,y)}for(const [x,y] of p.seeds)go(x-X,y-Y)
    while(todo.length){const q=todo.pop(),x=q%w,y=q/w|0;go(x-1,y);go(x+1,y);go(x,y-1);go(x,y+1)}
   }
   // Only the biggest piece and what sits right beside it count, such as a saddle inside its dark outline.
   const tag=new Uint8Array(N),parts=[];for(let q=0;q<N;q++)if(on[q]&&!tag[q]){const all=[q];tag[q]=1;for(let n=0;n<all.length;n++){const a=all[n];for(const e of [a-1,a+1,a-w,a+w])if(e>=0&&e<N&&on[e]&&!tag[e]&&Math.abs(e%w-a%w)<2){tag[e]=1;all.push(e)}}parts.push(all)}
   parts.sort((a,b)=>b.length-a.length);on=new Uint8Array(N);parts.forEach((all,i)=>{if(!i||p.all&&all.length>60||!p.all&&all.length>13&&(p.mid||!all.some(q=>!(q%w)||q%w===w-1||q<w||q>=N-w))&&all.some(q=>near(on,q,p.mid?7:4)))for(const a of all)on[a]=1})
   for(let k=0;k<(p.grow||0);k++)on=on.map((v,q)=>v||near(on,q)&&!(Y+(q/w|0)>=p.floor)?1:0)
   // Part of a gear that something stands in front of is copied from the opposite side.
   const face=d.slice(),own=on.slice()
   if(p.copy){const mx=p.mid[0]-X,my=p.mid[1]-Y;for(let q=0;q<N;q++){const x=q%w,y=q/w|0,a=((Math.atan2(y-my,x-mx)*180/Math.PI-p.copy[0])%360+360)%360;if(a>p.copy[1]-p.copy[0]||Math.hypot(x-mx,y-my)<p.r*.2)continue;const u=2*mx-x,v=2*my-y,e=v*w+u;if(u<0||v<0||u>=w||v>=h)continue;on[q]=own[e];for(let k=0;k<3;k++)face[q*4+k]=d[e*4+k]}}
   const edge=on.map((v,q)=>v||near(on,q)?1:0),hole=on.map((_,q)=>near(on,q,p.wide||(p.mid?3:4))||near(own,q,3)?1:0),gone=hole.slice()
   const piece=c.createImageData(w,h),back=c.createImageData(w,h);for(let q=0;q<N;q++){for(let i=0;i<3;i++){piece.data[q*4+i]=face[q*4+i];back.data[q*4+i]=d[q*4+i]}piece.data[q*4+3]=on[q]?255:edge[q]?150:0}
   const b=back.data;let left=[];for(let q=0;q<N;q++)if(hole[q])left.push(q)
   while(left.length){const now=[],next=[];for(const q of left){const x=q%w,y=q/w|0;let n=0,t=[0,0,0];for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const u=x+i,v=y+j;if(u<0||v<0||u>=w||v>=h||Y+v>=p.floor||hole[v*w+u])continue;n++;for(let k=0;k<3;k++)t[k]+=b[(v*w+u)*4+k]}if(n>3)now.push([q,t.map(a=>a/n)]);else next.push(q)}
    if(!now.length)break;for(const [q,t] of now){for(let k=0;k<3;k++)b[q*4+k]=t[k];hole[q]=0}left=next}
   for(let q=0;q<N;q++)b[q*4+3]=gone[q]?255:0
   c.clearRect(0,0,w*2,h);c.putImageData(piece,0,0);c.putImageData(back,w,0);return c.canvas.toDataURL()
  },[p,url,help+'return '+(p.fg||p.bg||'false'),squash])
  const folder='art/'+(home[p.wall]||p.wall.split('-')[0]);fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(folder+'/'+p.n+'.png',Buffer.from(out.split(',')[1],'base64'));console.log(p.n,p.box.join(' '))
 }
 await browser.close()
})()
