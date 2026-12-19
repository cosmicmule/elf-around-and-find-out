// Boss fights. Ribbons fill the wrap bar, then Santa bags the tied boss with E.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
import {kevinTimes} from './elf-lines.js'
import {modes} from './difficulty.js'
// `hard` is a shorter fight on Hard, where three hearts cannot outlast the full one.
export const bosses={
 ned:{name:'NUTCRACKER NED',wraps:20,hard:18,w:17,h:88,demand:'A FOUR-DAY WORK WEEK, WITH CHRISTMAS EVE OFF!',tip:'TIE HIM WHILE HIS MOUTH IS OPEN!'},
 crumble:{name:'CHEF CRUMBLE',wraps:30,hard:27,w:23,h:70,demand:'UNLIMITED COCOA, WITH REAL MARSHMALLOWS!',tip:'LET HIM CRASH, THEN TIE HIM!'},
 bear:{name:'THE WIND-UP BEAR',wraps:26,w:24,h:72,demand:'HAZARD PAY FOR THE JACK-IN-THE-BOXES!',tip:'GET BEHIND HIM, OR WAIT TILL HE RUNS DOWN!'},
 twins:{name:'THE BANISTER TWINS',wraps:26,hard:24,w:13,h:54,demand:'TWELVE-HOUR WORK DAYS! NOT TWENTY-FOUR!',tip:'LET THEM CRASH, THEN TIE THEM BOTH!'},
 bubbles:{name:'CAPTAIN BUBBLES',wraps:26,hard:23,w:19,h:62,demand:'PTO! PAID TIME OFF, IN THE BAHAMAS!',tip:'POP HIS BUBBLE, THEN TIE HIM!'},
 king:{name:'THE PILLOW KING',wraps:28,hard:23,w:22,h:62,demand:'RETIREMENT AT 400! I AM 399!',tip:'TIRE HIM OUT, THEN TIE HIM WHILE HE NAPS!'},
 cole:{name:'COAL COLE',wraps:22,hard:20,w:20,h:62,demand:'STOOLS TALL ENOUGH TO REACH THE WORKBENCH!',tip:'TIE HIM WHEN HE POPS OUT DIZZY!'},
 granny:{name:'GRANNY COBWEB',wraps:28,hard:18,w:18,h:56,demand:'NO MANDATORY SINGING!',tip:'RING A BELL OR LET HER TANGLE, THEN TIE HER!'},
 kevin:{name:'KEVIN',wraps:34,hard:25,w:14,h:50,demand:'DENTAL INSURANCE! NO MORE SHORT JOKES!',tip:'DODGE HIM TILL HE CRASHES, THEN TIE HIM!'},
 sooty:{name:'SOOTY',wraps:26,hard:21,w:24,h:46,demand:'AN ELF UNION REP! NOT A REINDEER!',tip:'TIE HIM WHEN HE GETS STUCK!'}
}
export function startBoss(g){
 const kind=g.level.boss,a=g.level.arena,info=bosses[kind]
 g.enemies=[];g.baubles=[];g.fakes=[];g.bolts=[]
 g.fight={kind,...info,max:Math.round((g.mode===modes.hard&&info.hard||info.wraps)*g.mode.wraps),wrapped:0,x:a.x+a.w*.72,y:a.y-230,dx:-1,state:'enter',t:0,turn:0,flash:0,combo:0}
 if(kind==='twins')g.fight.pair=[{side:-1,d:0,...rail(a,-1,0)},{side:1,d:0,...rail(a,1,0)}]
 if(kind==='granny')g.fight.bells=[.28,.72].map(u=>({x:a.x+a.w*u,y:a.y-118,rest:0,hit:-9}))
 if(kind==='kevin')g.fight.opened=g.kevinSpoke
 g.player.x=Math.max(g.player.x,a.x+34)
 g.event('boss',g.fight)
}
// How many wraps one ribbon is worth right now. Zero means it bounces off.
export function open(b,s){
 if(b.tied||b.state==='enter')return 0
 if(b.kind==='ned')return b.state==='dazed'?2:b.state==='aim'||b.state==='fire'?1:0
 if(b.kind==='crumble')return b.state==='dizzy'?2:b.state==='slide'||b.state==='windup'?0:1
 // The bear's front is all tin. His winding key is at the back, so ribbons stick there while he marches.
 if(b.kind==='bear')return b.state==='rundown'?2:b.state==='clang'?1:b.state==='ready'&&s&&Math.sign(s.x-b.x)===-b.dx?1:0
 if(b.kind==='bubbles')return b.state==='dizzy'?2:b.state==='ready'?1:0
 if(b.kind==='twins')return b.state==='dizzy'?2:b.state==='tags'?1:0
 if(b.kind==='king')return b.state==='nap'?2:b.state==='storm'?1:0
 if(b.kind==='granny')return b.state==='dizzy'?2:b.state==='knit'?1:0
 if(b.kind==='kevin')return b.state==='dizzy'?2:['ready','cards','shout','borrow'].includes(b.state)?1:0
 if(b.kind==='cole')return b.state==='dizzy'?2:b.state==='ready'?1:0
 return b.state==='stuck'?2:b.state==='drift'||b.state==='cloud'?1:0
}
function go(b,state){b.state=state;b.t=0;b.shots=0}
function bolt(g,kind,x,y,vx,vy,more){g.bolts.push({kind,x,y,vx,vy,age:0,...more})}
function waves(g,b,speed){
 for(const s of [-1,1])bolt(g,'wave',b.x+s*20,b.y,s*speed,0,{ground:true})
 g.event('thud')
}
// Toy soldiers march in from both walls. Two ribbons knock one over.
function soldiers(g,a){
 for(const s of [-1,1])bolt(g,'soldier',s<0?a.x+14:a.x+a.w-14,a.y,-s*48,0,{ground:true,hp:2,life:11})
 g.event('dash')
}
// An ornament bomb lobbed at Santa's feet. src/hazards.js lights and bursts it.
function lob(g,b,flight=1){
 const p=g.player,y=b.y-60,gravity=396
 g.baubles.push({x:b.x,y,vx:(p.x-b.x)/flight,vy:(p.y-18-y)/flight-gravity*flight/2,gravity,tint:g.tosses++%4,age:0,floor:g.level.arena.y})
 g.event('dash')
}
// Where a twin is after sliding `d` pixels from the perch on its own side: down the banister, then along the floor.
export const RAIL=150
export function rail(a,side,d){
 const x0=side<0?a.x+22:a.x+a.w-22,k=Math.max(0,Math.min(1,d/RAIL)),e=k*k*(1.6-.6*k)
 return {x:x0-side*(88*k+Math.max(0,d-RAIL)),y:a.y-112*(1-e)}
}
// Things Kevin says in the last fight. `i` is the number of his recorded line.
function says(g,b,i){b.line={i,until:g.time+kevinTimes[i]+.4};g.event('kevin',{i,who:b})}
// The ten demands, crossed off one by one as the ribbons go on.
export const list=['TALLER STOOLS','HAZARD PAY','FOUR-DAY WORK WEEK','UNLIMITED COCOA','12-HOUR WORK DAYS','PTO','RETIREMENT AT 400','NO MANDATORY SINGING','AN ELF UNION REP','DENTAL INSURANCE']
export const crossed=b=>b.tied?10:Math.min(9,Math.floor(b.wrapped/b.max*10))
const brains={
 // Granny Cobweb rolls balls of yarn, spits webs that slow Santa, then climbs her thread and swings across the attic until
 // she is tangled in her own knitting. She cannot stand music: a ribbon on one of the sleigh bells stops her in her tracks.
 granny(g,b,a,angry){
  const p=g.player,mid=a.x+a.w/2
  for(const q of b.bells){
   q.rest=Math.max(0,q.rest-g.dt)
   const s=q.rest||b.state==='dizzy'?null:g.shots.find(s=>Math.abs(s.x-q.x)<15&&Math.abs(s.y-q.y)<17)
   if(!s)continue
   s.age=9;q.rest=9;q.hit=g.time;b.deaf=true;g.event('bell');g.event('hazard','JINGLE JINGLE! SHE HATES IT! TIE HER NOW!');go(b,'dizzy')
  }
  if(b.state==='knit'){
   b.y=Math.min(a.y,b.y+200*g.dt);b.dx=p.x<b.x?-1:1
   const n=angry?4:3,gap=angry?.55:.7
   if(b.shots<n&&b.t>.4+b.shots*gap){
    // Low balls are for jumping. Every other one bounces high, so stay under it.
    if(b.shots%2)bolt(g,'yarn',b.x+b.dx*16,b.y-40,b.dx*150,-210,{g:520,life:2.2})
    else bolt(g,'yarn',b.x+b.dx*18,a.y,b.dx*(angry?215:180),0,{ground:true,life:4})
    b.shots++;g.event('dash')
   }
   if(b.t>.8+n*gap)go(b,'webs')
  }else if(b.state==='webs'){
   b.dx=p.x<b.x?-1:1
   const n=angry?3:2
   if(b.shots<n&&b.t>.45+b.shots*.6){
    const q=Math.atan2(p.y-22-(b.y-38),p.x-b.x)
    for(const s of angry?[-.4,0,.4]:[-.22,.22])bolt(g,'web',b.x+b.dx*14,b.y-38,Math.cos(q+s)*150,Math.sin(q+s)*150)
    b.shots++;g.event('paper')
   }
   if(b.t>.8+n*.6)go(b,'climb')
  }else if(b.state==='climb'){
   // Up the thread to one side. The swing always starts from the far end.
   b.side??=p.x<mid?1:-1
   const x=mid+b.side*(a.w/2-46)
   b.x+=clamp(x-b.x,-330*g.dt,330*g.dt);b.y+=clamp(a.y-128-b.y,-190*g.dt,190*g.dt);b.dx=-b.side
   if(b.t>1.5&&Math.abs(b.x-x)<3){b.combo=angry?3:2;g.event('dash');go(b,'swing')}
  }else if(b.state==='swing'){
   // Down past the floor in the middle and up the other side. Jump her there, or stand right at the wall.
   const T=angry?1.15:1.4,u=Math.min(1,b.t/T),k=b.side*Math.cos(Math.PI*u)
   b.x=mid+k*(a.w/2-46);b.y=a.y-2-126*k*k;b.dx=-b.side
   if(angry&&!b.shots&&u>.45){b.shots=1;bolt(g,'spider',clamp(p.x,a.x+20,a.x+a.w-20),a.y-210,0,0,{wait:.7,g:480})}
   if(u===1){b.side*=-1;if(--b.combo>0){g.event('dash');go(b,'swing')}else{b.deaf=false;b.vx=-b.side;g.event('hazard','SHE IS TANGLED UP! TIE HER NOW!');go(b,'dizzy')}}
  }else if(b.state==='dizzy'){
   // Wherever she is, she drops to the floor.
   b.side=null;b.y=Math.min(a.y,b.y+300*g.dt);b.x=clamp(b.x,a.x+60,a.x+a.w-60)
   if(b.t>(b.deaf?angry?1.4:1.8:angry?1.8:2.3))go(b,angry&&!b.deaf?'brood':'knit')
  }else if(b.state==='brood'){
   // Angry, she calls her wind-up spiders down from the rafters.
   b.dx=p.x<b.x?-1:1
   if(b.shots<5&&b.t>.3+b.shots*.4){bolt(g,'spider',b.shots%2?a.x+30+Math.random()*(a.w-60):clamp(p.x,a.x+20,a.x+a.w-20),a.y-210,0,0,{wait:.75,g:480});b.shots++}
   if(b.t>3.1)go(b,'knit')
  }else{b.side=null;go(b,'knit')}
 },
 // Kevin, at last. He throws laminated demands, shouts rings of sound through the megaphone, borrows a trick from each of
 // the other bosses, and takes an old sleigh for a joyride that always ends in the chimney.
 kevin(g,b,a,angry){
  const p=g.player
  const crossedNow=crossed(b);if(crossedNow>(b.crossed||0)){b.crossed=crossedNow;g.event('hazard','CROSSED OFF: '+list[crossedNow-1]+'!')}
  if(b.line&&g.time>b.line.until)b.line=null
  const step=v=>{
   // He keeps his distance, and slips past Santa rather than be cornered.
   if(b.hop>0){b.hop-=g.dt;b.x=clamp(b.x+b.dash*250*g.dt,a.x+30,a.x+a.w-30);b.y=a.y-Math.sin(Math.max(0,b.hop)/.75*Math.PI)*88;if(b.hop<=0)b.y=a.y;return}
   const d=b.x-p.x;b.dx=d>0?-1:1
   if(Math.abs(d)<150)b.x=clamp(b.x+Math.sign(d||1)*v*g.dt,a.x+30,a.x+a.w-30)
   if(Math.abs(d)<95&&(b.x<a.x+50||b.x>a.x+a.w-50)){b.hop=.75;b.dash=b.x<a.x+50?1:-1;g.event('boing')}
  }
  if(b.state==='speech'){
   b.dx=p.x<b.x?-1:1
   if(!b.shots){b.shots=1;says(g,b,18)}
   if(b.shots===1&&b.t>4.7){b.shots=2;says(g,b,19)}
   if(b.t>7.4)go(b,'cards')
  }else if(b.state==='ready'){step(angry?135:105);if(b.t>(angry?.8:1.2)&&!(b.hop>0)){b.y=a.y;go(b,['cards','shout','borrow','board'][b.turn++%4])}}
  else if(b.state==='cards'){
   b.dx=p.x<b.x?-1:1
   const n=angry?4:3,gap=angry?.55:.7
   if(b.shots<n&&b.t>.45+b.shots*gap){
    const q=Math.atan2(p.y-22-(b.y-34),p.x-b.x),fan=b.shots%2?[-.3,0,.3]:angry?[-.15,.15]:[0]
    for(const s of fan)bolt(g,'demand',b.x+b.dx*12,b.y-34,Math.cos(q+s)*165,Math.sin(q+s)*165,{no:(b.shots+fan.indexOf(s))%10+1})
    b.shots++;g.event('paper')
   }
   if(b.t>.7+n*gap){if(b.turn===0)b.turn=1;go(b,'ready')}
  }else if(b.state==='shout'){
   // Low rings have to be jumped. High ones pass overhead if Santa stays on the ground.
   b.dx=p.x<b.x?-1:1
   const n=angry?5:3,gap=angry?.72:.9
   if(b.shots<n&&b.t>.8+b.shots*gap){
    const high=angry?[0,1,0,0,1][b.shots]:b.shots%2
    bolt(g,'blast',b.x+b.dx*24,high?a.y-60:a.y,b.dx*215,0,{ground:!high,high,life:3.4});b.shots++;g.event('boing')
   }
   if(b.t>1.1+n*gap)go(b,'ready')
  }else if(b.state==='borrow'){
   // A greatest hit from one of the bosses Santa has already bagged.
   b.dx=p.x<b.x?-1:1
   const trick=['ned','cole','king','crumble'][(b.trick||0)%4]
   if(!b.shots&&b.t>.1){b.shots=1;g.event('hazard',({ned:'KEVIN BORROWS NED’S WALNUTS!',cole:'KEVIN BORROWS COLE’S COAL!',king:'KEVIN BORROWS THE KING’S PILLOWS!',crumble:'KEVIN BORROWS THE ROLLING PIN!'})[trick])}
   if(b.shots===1&&b.t>.75){
    b.shots=2;const y=b.y-36,d=Math.max(60,Math.abs(p.x-b.x)),v=155
    if(trick==='ned')for(let i=-2;i<=2;i++)bolt(g,'walnut',b.x+b.dx*14,y,b.dx*v,(p.y-22-y)/(d/v)-30*d/v+i*46,{g:60})
    if(trick==='cole')for(let i=0;i<(angry?6:4);i++)bolt(g,'coal',clamp(p.x+(i-1.5)*66,a.x+16,a.x+a.w-16),a.y-210,0,0,{wait:.6+i*.22,g:520,warn:true})
    if(trick==='king')for(let i=0;i<(angry?4:3);i++)bolt(g,'pillow',b.x,y,(p.x+(i-1)*52-b.x)/.95,(p.y-18-y)/.95-.5*480*.95,{g:480,life:3})
    if(trick==='crumble')bolt(g,'pin',b.x,a.y-64,0,0,{path:{x:b.x,dir:b.dx,reach:clamp(d+70,120,a.w-60),T:angry?1.5:1.8}})
    g.event('blaster')
   }
   if(b.t>2.5){b.trick=(b.trick||0)+1;go(b,'ready')}
  }else if(b.state==='board'){
   // He whistles for his old sleigh at the nearest wall.
   if(!b.shots){b.shots=1;b.dash=b.x<a.x+a.w/2?-1:1;g.event('hazard','HE BROUGHT HIS OWN SLEIGH! JUMP IT!')}
   const x=b.dash<0?a.x+40:a.x+a.w-40
   b.x+=clamp(x-b.x,-300*g.dt,300*g.dt);b.dx=-b.dash
   if(b.t>1.5&&Math.abs(b.x-x)<3){b.combo=angry?3:2;g.event('dash');go(b,'joyride')}
  }else if(b.state==='joyride'){
   b.x+=b.dx*(angry?330:275)*g.dt
   if(angry&&b.shots<1&&b.t>.7){b.shots=1;lob(g,b)}
   const edge=b.dx<0?a.x+40:a.x+a.w-40
   if((b.x-edge)*b.dx>=0){
    b.x=edge;g.event('thud')
    if(--b.combo>0){b.dx*=-1;go(b,'joyride')}else{waves(g,b,angry?170:140);g.event('hazard','CRASH! TIE HIM NOW!');go(b,'dizzy')}
   }
  }else if(b.state==='dizzy'){if(b.t>(angry?2:2.5))go(b,'ready')}
  else{if(!b.opened){b.opened=g.kevinSpoke=true;go(b,'speech')}else go(b,'ready')}
 },
 // The Pillow King throws pillows, belly-flops after Santa until he is worn out, and drops off to sleep. He wakes up grumpy
 // and shakes a storm of feathers out of his quilt. When he is angry he turns out the lights for it.
 king(g,b,a,angry){
  const p=g.player
  if(b.state==='toss'){
   b.dx=p.x<b.x?-1:1
   const n=angry?6:4,gap=angry?.36:.48
   if(b.shots<n&&b.t>.5+b.shots*gap){
    const T=.95,y=b.y-62,lead=(b.shots%3-1)*46
    bolt(g,'pillow',b.x+b.dx*16,y,(p.x+lead-b.x)/T,(p.y-18-y)/T-.5*480*T,{g:480,life:3});b.shots++;g.event('dash')
   }
   if(b.t>.9+n*gap){b.combo=angry?4:3;go(b,'crouch')}
  }else if(b.state==='crouch'){
   b.dx=p.x<b.x?-1:1
   if(b.t>(angry?.42:.55)){b.vx=(clamp(p.x,a.x+44,a.x+a.w-44)-b.x)/.95;b.vy=-.5*620*.95;go(b,'leap');g.event('boing')}
  }else if(b.state==='leap'){
   b.vy+=620*g.dt;b.x+=b.vx*g.dt;b.y+=b.vy*g.dt
   if(b.y>=a.y&&b.vy>0){b.y=a.y;waves(g,b,angry?165:135);if(--b.combo>0)go(b,'crouch');else{g.event('hazard','HE IS NODDING OFF! TIE HIM NOW!');go(b,'nap')}}
  }else if(b.state==='nap'){if(b.t>(angry?2:2.5)){g.event('boing');if(angry)g.event('hazard','LIGHTS OUT!');go(b,'storm')}}
  else if(b.state==='storm'){
   b.dx=p.x<b.x?-1:1
   const n=angry?15:10
   if(b.shots<n&&b.t>.4+b.shots*.24){
    const x=b.shots%2?clamp(p.x+(Math.random()*2-1)*70,a.x+16,a.x+a.w-16):a.x+20+Math.random()*(a.w-40)
    bolt(g,'feather',x,a.y-215,0,angry?118:96,{wait:.35,sway:1+Math.random()*6,life:4});b.shots++
   }
   if(angry)b.dark=Math.min(.92,(b.dark||0)+g.dt*1.5)
   if(b.t>1+n*.24)go(b,'toss')
  }else go(b,'toss')
  if(b.state!=='storm')b.dark=Math.max(0,(b.dark||0)-g.dt*1.5)
 },
 // The captain floats in a bubble that ribbons must pop. Down he comes, dizzy. Then he slips down the plughole and sends up
 // spouts of hot water, and comes back riding a giant rubber duck that has to be jumped.
 bubbles(g,b,a,angry){
  const p=g.player
  if(b.state==='ready'){
   b.y=a.y;b.dx=p.x<b.x?-1:1
   if(b.t>(angry?.7:1)){b.shield=b.full=angry?8:6;b.fire=.8;go(b,'float')}
  }else if(b.state==='float'){
   b.dx=p.x<b.x?-1:1
   const up=a.y-58-24*Math.sin(b.t*1.5)-18
   b.y+=(up-b.y)*Math.min(1,g.dt*3);b.x=clamp(b.x+clamp(p.x-b.x,-1,1)*(angry?62:44)*g.dt,a.x+50,a.x+a.w-50)
   b.fire-=g.dt
   if(b.fire<=0){
    b.fire=angry?.8:1.15
    const q=Math.atan2(p.y-20-(b.y-30),p.x-b.x)
    for(const s of angry?[-.35,.35]:[0])bolt(g,'bubble',b.x+b.dx*20,b.y-30,Math.cos(q+s)*105,Math.sin(q+s)*105,{life:4})
    g.event('boing')
   }
   if(b.shield<=0){g.pops.push({x:b.x,y:b.y-30,start:g.time,frost:true});g.event('thud');go(b,'fall')}
   else if(b.t>11)go(b,'fall'),b.smooth=true
  }else if(b.state==='fall'){
   b.y=Math.min(a.y,b.y+330*g.dt)
   if(b.y===a.y){if(b.smooth){b.smooth=false;go(b,'drain')}else{g.event('thud');g.event('hazard','HE IS DIZZY! TIE HIM NOW!');go(b,'dizzy')}}
  }else if(b.state==='dizzy'){if(b.t>(angry?2.3:2.8))go(b,'drain')}
  else if(b.state==='drain'){
   // He opens the plughole and slides down it, waving.
   if(!b.shots){b.shots=1;b.hole=b.x;g.event('hazard','DOWN THE PLUGHOLE! WATCH THE FLOOR!')}
   b.sink=clamp((b.t-.35)/.65,0,1)
   if(b.t>1.05){b.spouts=[];b.exit=p.x>a.x+a.w/2?a.x+40:a.x+a.w-40;go(b,'geyser')}
  }else if(b.state==='geyser'){
   // His snorkel glides under the floor to the side where he will come up.
   const n=angry?6:4,gap=angry?.5:.65
   b.x+=clamp(b.exit-b.x,-230*g.dt,230*g.dt)
   if(b.shots<n&&b.t>b.shots*gap){
    b.spouts.push({x:clamp(p.x,a.x+24,a.x+a.w-24),t:0})
    if(angry)b.spouts.push({x:clamp(p.x+(b.shots%2?-1:1)*110,a.x+24,a.x+a.w-24),t:0})
    b.shots++
   }
   if(b.t>n*gap+1.5){b.spouts=[];b.x=b.hole=b.exit;b.dx=b.x<a.x+a.w/2?1:-1;b.combo=angry?2:1;go(b,'windup')}
  }else if(b.state==='windup'){b.sink=Math.max(0,1-b.t/.4);if(b.t>.9){go(b,'slide');g.event('boing')}}
  else if(b.state==='slide'){
   b.x+=b.dx*(angry?330:275)*g.dt
   const edge=b.dx<0?a.x+34:a.x+a.w-34
   if((b.x-edge)*b.dx>=0){b.x=edge;g.event('thud');if(--b.combo>0){b.dx*=-1;go(b,'slide')}else go(b,'ready')}
  }else go(b,'ready')
  for(const s of b.spouts||[]){
   s.t+=g.dt
   if(s.t>.85&&!s.up){s.up=true;g.event('dash')}
   if(s.t>.85&&s.t<1.45&&Math.abs(p.x-s.x)<19)hurtBy(g,'Up the plughole!')
  }
  if(b.spouts)b.spouts=b.spouts.filter(s=>s.t<1.6)
 },
 // Two lanky twins share one ribbon bar. They throw gift tags from the top of their banisters, slide at Santa one at a time,
 // then both at once. If nobody stops them they bump heads in the middle.
 twins(g,b,a,angry){
  const p=g.player,speed=angry?330:265
  const [l,r]=b.pair,tell=angry?.5:.7,floorRun=a.w-2*110
  if(b.state==='tags'){
   const who=b.pair[b.turn%2],n=angry?6:4
   if(b.shots<n&&b.t>.5+b.shots*(angry?.38:.5)){
    const q=Math.atan2(p.y-22-(who.y-34),p.x-who.x),fan=angry&&b.shots%2?[-.22,.22]:[0]
    for(const s of fan)bolt(g,'tag',who.x,who.y-34,Math.cos(q+s)*150,Math.sin(q+s)*150)
    b.shots++;g.event('dash')
   }
   b.who=who
   if(b.t>.7+n*(angry?.38:.5)){b.turn++;go(b,b.turn%2?'slide':'cross')}
  }else if(b.state==='slide'){
   // One whizzes down, hits the far post and comes back. Jump both ways. When angry the other one follows.
   const far=RAIL+floorRun,run=(q,late)=>{const s=Math.max(0,(b.t-tell-late)*speed);q.d=s<far?s:Math.max(0,2*far-s);return s>=2*far}
   const one=b.pair[b.turn%2],two=b.pair[1-b.turn%2],done=run(one,0)
   if(!b.shots&&b.t>tell){b.shots=1;g.event('dash')}
   const both=!angry||run(two,2*far/speed*.62)
   b.who=one
   if(done&&both){l.d=r.d=0;go(b,'tags')}
  }else if(b.state==='cross'){
   const s=Math.max(0,(b.t-tell)*speed);l.d=r.d=s
   if(!b.shots&&s){b.shots=1;g.event('dash')}
   if(s>=RAIL+floorRun/2-12){l.d=r.d=RAIL+floorRun/2-12;b.x=a.x+a.w/2;b.y=a.y;waves(g,b,angry?165:130);go(b,'dizzy')}
  }else if(b.state==='dizzy'){if(b.t>(angry?1.8:2.3))go(b,'climb')}
  else if(b.state==='climb'){l.d=r.d=Math.max(0,l.d-g.dt*330);if(!l.d)go(b,'tags')}
  else go(b,'tags')
  for(const q of b.pair)Object.assign(q,rail(a,q.side,q.d))
  // Aimed shots and the boomerang go for whoever is busiest.
  if(b.state==='dizzy'){b.x=a.x+a.w/2;b.y=a.y}else if(b.who){b.x=b.who.x;b.y=b.who.y}
  if(b.state==='slide'||b.state==='cross')for(const q of b.pair)if(q.d>4&&Math.abs(p.x-q.x)<21&&p.y>q.y-38&&p.y-40<q.y)hurtBy(g,'Banister bowling!')
 },
 // The bear marches with cymbals, spins like a top until his spring runs out, and throws jacks-in-the-box.
 bear(g,b,a,angry){
  const p=g.player,side=p.x<b.x?-1:1
  // He is slow to turn round, so jumping over him gives Santa a go at the key.
  const turn=()=>{b.late=side===b.dx?0:(b.late||0)+g.dt;if(b.late>(angry?.55:.85)){b.dx=side;b.late=0}}
  if(b.state==='ready'){
   turn();b.x=clamp(b.x+b.dx*(angry?74:52)*g.dt,a.x+30,a.x+a.w-30)
   if(b.t>(angry?1.7:2.2))go(b,['clang','boxes','spin'][b.turn++%3])
  }else if(b.state==='clang'){
   b.dx=side
   if(b.t>.7&&!b.shots){
    b.shots=1;waves(g,b,angry?185:150);g.event('clank')
    const n=angry?5:3
    for(let i=0;i<n;i++){const q=Math.atan2(p.y-22-(b.y-50),p.x-b.x)+(i-(n-1)/2)*.34;bolt(g,'note',b.x+b.dx*18,b.y-50,Math.cos(q)*150,Math.sin(q)*150)}
   }
   if(b.t>1.7)go(b,'ready')
  }else if(b.state==='boxes'){
   b.dx=side;const n=angry?4:2
   if(b.shots<n&&b.t>.4+b.shots*.4){
    const x=clamp(p.x+(b.shots-(n-1)/2)*72,a.x+20,a.x+a.w-20),T=.85
    bolt(g,'box',b.x,b.y-60,(x-b.x)/T,60/T-.5*520*T,{g:520,life:6});b.shots++;g.event('dash')
   }
   if(b.t>.9+n*.4)go(b,'ready')
  }else if(b.state==='spin'){
   // He winds up on the spot first, then whirls between the walls and slows as the spring runs out.
   if(b.t<.8)b.dx=side
   else{
    if(!b.shots){b.shots=1;g.event('dash')}
    b.x+=b.dx*Math.max(90,(angry?310:255)-(b.t-.8)*34)*g.dt
    const edge=b.dx<0?a.x+30:a.x+a.w-30
    if((b.x-edge)*b.dx>=0){b.x=edge;b.dx*=-1;if(angry)waves(g,b,165);else g.event('thud')}
    if(b.t>(angry?4.2:3.6))go(b,'rundown')
   }
  }else if(b.state==='rundown'){if(b.t>(angry?1.9:2.4)){g.event('boing');go(b,'ready')}}
  else go(b,'ready')
 },
 // Coal Cole lobs coal, dives into his coal pile, burrows at Santa as a moving lump, and pops out dizzy.
 cole(g,b,a,angry){
  const p=g.player
  if(b.state==='ready'){b.dx=p.x<b.x?-1:1;if(b.t>(angry?.8:1.1))go(b,'throw')}
  else if(b.state==='throw'){
   b.dx=p.x<b.x?-1:1
   const n=angry?4:2
   if(b.shots<n&&b.t>.35+b.shots*.3){
    const v=Math.max(140,Math.min(260,Math.abs(p.x-b.x)*1.4)),flight=Math.abs(p.x-b.x)/v+.25,y=b.y-50
    bolt(g,'coal',b.x+b.dx*14,y,b.dx*v+(b.shots-(n-1)/2)*18,(p.y-20-y)/flight-260*flight,{g:520,life:3});b.shots++;g.event('dash')
   }
   if(b.t>.6+n*.3){b.turn++;go(b,b.turn%2?'dive':'ready')}
  }else if(b.state==='dive'){
   // Sinks into the coal. Ribbons bounce off while he is under.
   b.sink=Math.min(1,(b.sink||0)+g.dt*2.5)
   if(b.t>.5){b.burrow=b.x;go(b,'burrow')}
  }else if(b.state==='burrow'){
   const speed=angry?175:135
   b.x+=clamp(p.x-b.x,-speed*g.dt,speed*g.dt);b.x=clamp(b.x,a.x+20,a.x+a.w-20)
   if(b.t>(angry?2.2:1.8)||Math.abs(p.x-b.x)<6&&b.t>.8){
    go(b,'pop');g.event('thud')
    for(let i=0;i<(angry?5:3);i++)bolt(g,'coal',b.x,b.y-10,(i-(angry?2:1))*70,-260-Math.abs(i-2)*20,{g:520,life:3})
    // When angry, coal rains from the ceiling too.
    if(angry)for(let i=0;i<3;i++)bolt(g,'coal',clamp(p.x+(i-1)*70,a.x+16,a.x+a.w-16),a.y-210,0,0,{wait:.6+i*.25,g:520,warn:true})
   }
  }else if(b.state==='pop'){
   b.sink=Math.max(0,(b.sink||1)-g.dt*5)
   if(b.t>.3)go(b,'dizzy')
  }else if(b.state==='dizzy'){if(b.t>(angry?1.6:2))go(b,'ready')}
  else go(b,'ready')
 },
 ned(g,b,a,angry){
  const p=g.player
  if(b.state==='march'){
   b.dx=p.x<b.x?-1:1
   if(Math.abs(p.x-b.x)>40)b.x+=b.dx*(angry?78:52)*g.dt
   if(b.t>(angry?1.1:1.6)){b.fan=false;const next=['aim','squat','fan','drum'][b.turn++%4];if(next==='fan'){b.fan=true;go(b,'aim')}else go(b,next)}
  }else if(b.state==='aim'){
   b.dx=p.x<b.x?-1:1
   if(b.t>.8)go(b,'fire')
  }else if(b.state==='fire'){
   const y=b.y-58,v=155
   if(b.fan){
    // Five walnuts at once, spread from high to low. Find the gap or shoot them down.
    if(!b.shots){
     const d=Math.max(60,Math.abs(p.x-b.x))
     for(let i=-2;i<=2;i++)bolt(g,'walnut',b.x+b.dx*16,y,b.dx*v,(p.y-22-y)/(d/v)-30*d/v+i*46,{g:60})
     b.shots=5;g.event('blaster')
    }
    if(b.t>1.1)go(b,'march')
    return
   }
   const total=angry?5:3
   if(b.shots<total&&b.t>b.shots*.24){
    const d=Math.max(60,Math.abs(p.x-b.x))
    bolt(g,'walnut',b.x+b.dx*16,y,b.dx*v,(p.y-22-y)/(d/v)-30*d/v+(b.shots%3-1)*34,{g:60});b.shots++
    g.event('blaster')
   }
   if(b.t>total*.24+.8)go(b,'march')
  }else if(b.state==='drum'){
   // A drum roll, then he lowers his head and charges the length of the hall.
   b.dx=p.x<b.x?-1:1
   if(b.t>.95){go(b,'charge');g.event('dash');if(angry)soldiers(g,a)}
  }else if(b.state==='charge'){
   b.x+=b.dx*(angry?300:250)*g.dt
   const edge=b.dx<0?a.x+30:a.x+a.w-30
   if((b.x-edge)*b.dx>=0){b.x=edge;g.event('thud');go(b,'dazed')}
  }else if(b.state==='dazed'){if(b.t>1.5)go(b,'march')}
  else if(b.state==='squat'){
   if(b.t>.5){
    b.vx=(clamp(p.x,a.x+40,a.x+a.w-40)-b.x)/.9;b.vy=-.5*620*.9;go(b,'leap');g.event('boing')
   }
  }else if(b.state==='leap'){
   b.vy+=620*g.dt;b.x+=b.vx*g.dt;b.y+=b.vy*g.dt
   if(b.y>=a.y&&b.vy>0){b.y=a.y;waves(g,b,angry?190:150);go(b,'aim')}
  }else go(b,'march')
 },
 crumble(g,b,a,angry){
  const p=g.player
  if(b.state==='throw'){
   b.dx=p.x<b.x?-1:1
   if(b.shots<(angry?4:3)&&b.t>.5+b.shots*.55){
    // When he is angry every other throw is a bomb.
    if(angry&&b.shots%2)lob(g,b)
    else{const high=(b.shots+b.turn)%2===0;bolt(g,'pan',b.x+b.dx*22,b.y-(high?62:13),b.dx*300,0,{ax:-b.dx*230});g.event('dash')}
    b.shots++
   }
   if(b.t>(angry?3.2:2.7)){b.turn++;b.combo=angry?2:1;go(b,'windup')}
  }else if(b.state==='windup'){
   b.dx=p.x<b.x?-1:1
   if(b.t>.7){go(b,'slide');g.event('dash')}
  }else if(b.state==='slide'){
   b.x+=b.dx*(angry?345:290)*g.dt
   const edge=b.dx<0?a.x+32:a.x+a.w-32
   if((b.x-edge)*b.dx>=0){
    b.x=edge;g.event('thud')
    if(--b.combo>0){b.dx*=-1;go(b,'slide')}else go(b,'dizzy')
   }
  }else if(b.state==='dizzy'){if(b.t>1.9)go(b,['pin','throw','flood','throw'][b.turn%4])}
  else if(b.state==='pin'){
   // The rolling pin goes out over Santa's head and comes back low, so jump on the way back.
   b.dx=p.x<b.x?-1:1
   if(b.t>.5&&!b.shots){
    const reach=clamp(Math.abs(p.x-b.x)+70,120,a.w-60)
    bolt(g,'pin',b.x,a.y-64,0,0,{path:{x:b.x,dir:b.dx,reach,T:angry?1.5:1.8}});b.shots=1;g.event('dash')
   }
   if(b.t>(angry?2.1:2.4))go(b,'throw')
  }else if(b.state==='flood'){
   // He pipes icing over the whole floor. Get up on a shelf before it sets.
   const tell=.95,long=angry?4:3.2
   b.flood=b.t<tell?-(1-b.t/tell):b.t<tell+long?1:0
   if(b.t>tell+long+.3){b.flood=0;go(b,'throw')}
  }else go(b,'throw')
 },
 sooty(g,b,a,angry){
  const p=g.player,hover=a.y-78
  const drift=(shoot=true)=>{
   b.turn+=g.dt
   const x=a.x+a.w/2+Math.sin(b.turn*(angry?1.5:1.1))*(a.w/2-40)
   b.dx=x<b.x?-1:1;b.x+=clamp(x-b.x,-140*g.dt,140*g.dt);b.y+=clamp(hover+6*Math.sin(b.t*5)-b.y,-160*g.dt,160*g.dt)
   const gap=angry?.75:1.05
   if(shoot&&b.t>.5+b.shots*gap){
    const aim=Math.atan2(p.y-20-(b.y-20),p.x-b.x)
    for(const s of angry?[-.35,0,.35]:[-.2,.2])bolt(g,'soot',b.x,b.y-18,Math.cos(aim+s)*118,Math.sin(aim+s)*118)
    b.shots++;g.event('snow')
   }
  }
  if(b.state==='drift'){drift();if(b.t>(angry?2.5:3.2))go(b,'hunt')}
  else if(b.state==='cloud'){
   // A soot cloud: the room goes dark except right around Santa.
   drift();b.dark=Math.min(1,b.dark+g.dt*1.5)
   if(b.t>4)go(b,'hunt')
  }else if(b.state==='embers'){
   // Embers glow on the ceiling, then drop.
   drift(false)
   if(b.t>.3+b.shots*(angry?.28:.38)&&b.t<3){
    const x=clamp(p.x+(Math.random()*2-1)*90,a.x+16,a.x+a.w-16)
    bolt(g,'ember',x,a.y-210,0,0,{wait:.65,g:520});b.shots++
   }
   if(b.t>3.6)go(b,'hunt')
  }else if(b.state==='hunt'){
   b.x+=clamp(p.x-b.x,-150*g.dt,150*g.dt);b.y+=clamp(hover-14-b.y,-150*g.dt,150*g.dt)
   if(b.t>1)go(b,'dive')
  }else if(b.state==='dive'){
   b.y+=390*g.dt
   if(b.y>=a.y){b.y=a.y;waves(g,b,angry?170:135);go(b,'stuck')}
  }else if(b.state==='stuck'){if(b.t>(angry?1.5:1.8)){b.cycle=(b.cycle||0)+1;go(b,['drift','cloud','drift','embers'][b.cycle%4])}}
  else go(b,'drift')
  if(b.state!=='cloud')b.dark=Math.max(0,(b.dark||0)-g.dt*1.2)
  if(angry)twin(g,b,a,hover)
 }
}
// When Sooty is angry a smaller Sooty splits off. Three ribbons pop it for a while.
function twin(g,b,a,hover){
 const p=g.player
 if(!b.twin){b.twin={x:b.x,y:b.y,hp:3,t:0,back:0};g.event('hazard','SOOTY SPLITS IN TWO!')}
 const w=b.twin;w.t+=g.dt
 if(w.hp<=0){if((w.back-=g.dt)<=0){w.hp=3;w.x=a.x+a.w-b.x+a.x;w.y=hover}return}
 const x=a.x+a.w/2-Math.sin(w.t*1.3)*(a.w/2-50)
 w.x+=clamp(x-w.x,-120*g.dt,120*g.dt);w.y+=clamp(hover-22+8*Math.sin(w.t*4)-w.y,-120*g.dt,120*g.dt)
 if(w.t%1.6<g.dt){const aim=Math.atan2(p.y-20-(w.y-12),p.x-w.x);bolt(g,'soot',w.x,w.y-12,Math.cos(aim)*110,Math.sin(aim)*110)}
 for(const s of g.shots)if(s.age<5&&Math.abs(s.x-w.x)<15&&Math.abs(s.y-w.y+12)<15){s.age=9;w.hp--;g.pops.push({x:w.x,y:w.y-12,tint:2,start:g.time});if(w.hp<=0){w.back=7;g.event('snow')}}
}
// A boss notices Santa standing in one spot and makes him pay for it.
function camping(g,b,a){
 const p=g.player,wits=g.mode.wits??1
 if(Math.abs(p.x-(b.campX??p.x))>26||!p.ground){b.campX=p.x;b.camp=0;return}
 b.camp=(b.camp||0)+g.dt
 if(b.camp<2.6/wits||['enter','dazed','dizzy','stuck','charge','slide','dive','burrow','pop','spin','rundown','nap','leap','climb','swing','speech','board','joyride'].includes(b.state))return
 b.camp=0
 const y=b.y-b.h*.6,dx=p.x-b.x,dy=p.y-22-y,d=Math.hypot(dx,dy)||1
 bolt(g,b.kind==='ned'?'walnut':b.kind==='crumble'?'pan':b.kind==='cole'?'coal':b.kind==='bear'?'note':b.kind==='twins'?'tag':b.kind==='king'?'pillow':b.kind==='granny'?'web':b.kind==='kevin'?'demand':b.kind==='bubbles'?'bubble':'soot',b.x,y,dx/d*170,dy/d*170,b.kind==='crumble'?{ax:-Math.sign(dx)*120}:{no:10})
 g.event('blaster')
}
let hurtBy=()=>{}
export function boss(g,dt,hurt){
 hurtBy=hurt
 const b=g.fight,a=g.level.arena,p=g.player
 g.dt=dt;b.t+=dt;b.flash=Math.max(0,b.flash-dt)
 if(b.tied){if(b.line&&g.time>b.line.until)b.line=null;b.y=Math.min(a.y,b.y+260*dt);b.flood=0;b.dark=Math.max(0,(b.dark||0)-dt*2);return}
 if(b.state==='enter'){
  b.y=Math.min(a.y,b.y+250*dt)
  if(b.y===a.y&&!b.landed){b.landed=true;g.event('thud')}
  if(b.t>2.3)go(b,'ready')
 }else{
  const angry=b.wrapped>=b.max/2
  if(angry&&!b.angry){b.angry=true;g.event('hazard',({ned:'NED CALLS THE TOY SOLDIERS!',crumble:'CRUMBLE IS BAKING BOMBS!',sooty:'SOOTY IS FURIOUS!',cole:'THE COAL IS COMING DOWN!',bear:'THE ELVES WIND HIM UP TIGHTER!',twins:'THE TWINS WAX THE BANISTERS!',bubbles:'CAPTAIN BUBBLES TURNS ON THE HOT TAP!',king:'THE KING HAS MISSED HIS NAP!',granny:'GRANNY WAKES THE SPIDERS!',kevin:'KEVIN CALLS IN THE TOY SOLDIERS!'})[b.kind]);if(b.kind==='ned'||b.kind==='kevin')soldiers(g,a);if(b.kind==='kevin')says(g,b,20)}
  brains[b.kind](g,b,a,angry);camping(g,b,a)
 }
 for(const s of g.shots){
  if(s.age>5||b.state==='geyser'||!(b.pair&&b.state!=='enter'?b.pair:[b]).some(q=>Math.abs(s.x-q.x)<=b.w+6&&s.y<=q.y+4&&s.y>=q.y-b.h-4))continue
  const worth=open(b,s)
  if(b.state==='float'&&b.shield>0){b.shield--;b.wobble=.25;s.age=9;g.event('paper');continue}
  if(!worth){if(b.state!=='enter'){g.event('clank');g.pops.push({x:s.x,y:s.y,tint:2,start:g.time})}s.age=9;continue}
  s.age=9;b.wrapped=Math.min(b.max,b.wrapped+worth);b.flash=.12;b.color=s.color
  g.event('snow')
  if(b.wrapped===b.max){b.tied=true;b.t=0;g.bolts=[];b.line=null;g.event('tied',b);if(b.kind==='kevin')says(g,b,21);return}
 }
 b.wobble=Math.max(0,(b.wobble||0)-dt)
 const tall=b.state==='charge'?40:b.kind==='bubbles'&&b.state==='slide'?44:b.state==='burrow'?16:b.state==='spin'?52:b.state==='joyride'?42:b.h
 if(b.kind!=='twins'&&!['enter','dizzy','dazed','stuck','pop','dive','rundown','drain','geyser','fall','nap','climb','speech','board'].includes(b.state)&&Math.abs(p.x-b.x)<(b.state==='joyride'?44:b.w+9)&&p.y>b.y-tall&&p.y-46<b.y)hurt(g,b.kind==='bubbles'?b.state==='slide'?'Run over by a rubber duck!':'Scrubbed behind the ears!':b.kind==='king'?'Squashed by royalty!':b.state==='joyride'?'Run over by my own sleigh!':b.state==='swing'?'Walloped by Granny!':b.state==='charge'?'Trampled by the drum major!':b.state==='spin'?'Spun right round!':b.state==='burrow'?'Tripped on a coal lump! Jump it!':'Bonked by '+b.name+'!')
 if(b.flood>0&&p.ground&&p.y>=a.y-1)hurt(g,'Stuck in the icing!')
 if(b.twin?.hp>0&&Math.abs(p.x-b.twin.x)<16&&p.y>b.twin.y-30&&p.y-46<b.twin.y)hurt(g,'Bonked by little Sooty!')
 g.bolts=g.bolts.filter(o=>{
  o.age+=dt
  if(o.kind==='box'){
   // It lands, sits and shakes, then the jack springs up. A ribbon ties the lid down first.
   if(o.sat===undefined){o.vy+=o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.y>=a.y&&o.vy>0){o.y=a.y;o.sat=o.age;g.event('thud')}return true}
   const since=o.age-o.sat,up=since>.85&&since<1.6
   if(!o.sprung&&up){o.sprung=true;g.event('boing')}
   const s=!up&&g.shots.find(s=>Math.abs(s.x-o.x)<15&&s.y>o.y-28)
   if(s){s.age=9;g.pops.push({x:o.x,y:o.y-12,tint:2,start:g.time});return false}
   if(up&&Math.abs(p.x-o.x)<21&&p.y>o.y-58)hurt(g,'Surprise! Right in the beard!')
   return since<1.75
  }
  if(o.path){
   const u=o.age/o.path.T;if(u>=1)return false
   o.x=o.path.x+o.path.dir*o.path.reach*Math.sin(Math.PI*u);o.y=u<.5?a.y-64:a.y-14
  }else if(o.wait>0)o.wait-=dt
  else{if(o.sway)o.vx=Math.sin(o.age*3+o.sway)*62;o.vx+=(o.ax||0)*dt;o.vy+=(o.g||0)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt}
  if(o.age>(o.life||4.5)||o.x<a.x-20||o.x>a.x+a.w+20||o.y>a.y+8)return false
  if(!o.ground&&o.kind!=='pan'&&o.kind!=='pin'&&o.kind!=='blast'||o.kind==='soldier'){
   const s=g.shots.find(s=>Math.hypot(s.x-o.x,s.y-(o.kind==='soldier'?o.y-12:o.y))<(o.kind==='soldier'?15:13))
   if(s){s.age=9;g.pops.push({x:o.x,y:o.y-(o.kind==='soldier'?12:0),tint:2,start:g.time});if(o.kind==='soldier'&&--o.hp>0)return true;return false}
  }
  if(o.kind==='soldier'&&(o.x<a.x+10||o.x>a.x+a.w-10))o.vx*=-1
  if(o.wait>0)return true
  if(Math.abs(p.x-o.x)<(o.ground?13:15)&&(o.ground?p.y>o.y-(o.kind==='soldier'?24:15):o.y>p.y-46&&o.y<p.y+4)&&p.y<=a.y+2){
   const before=g.hp;hurt(g,({pillow:'Pillow to the face!',feather:'Achoo! Feathers!',bubble:'Soap in my eyes!',tag:'Return to sender!',note:'Cymbal crash!',walnut:'Walnut to the whiskers!',pan:'Pan-caked!',pin:'Rolled by the rolling pin!',soot:'A face full of soot!',coal:'A lump of coal! How rude!',ember:'Hot ember!',soldier:'Left, right, ouch!',wave:'Jump the shockwaves!',yarn:'Bowled over by a ball of yarn!',web:'Cobweb in the beard!',spider:'Eek! Eight legs!',demand:'Paper cut! It is laminated!',blast:'What an earful!'})[o.kind]);if(o.kind==='web'&&g.hp<before)p.sticky=2
   if(g.hp<before&&!o.ground)return false
  }
  return true
 })
}
