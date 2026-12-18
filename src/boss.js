// Boss fights. Ribbons fill the wrap bar, then Santa bags the tied boss with E.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
import {modes} from './difficulty.js'
// `hard` is a shorter fight on Hard, where three hearts cannot outlast the full one.
export const bosses={
 ned:{name:'NUTCRACKER NED',wraps:20,hard:18,w:17,h:88,demand:'A FOUR-DAY WEEK, WITH CHRISTMAS EVE OFF!',tip:'TIE HIM WHILE HIS MOUTH IS OPEN!'},
 crumble:{name:'CHEF CRUMBLE',wraps:30,hard:27,w:23,h:70,demand:'UNLIMITED COCOA, WITH REAL MARSHMALLOWS!',tip:'LET HIM CRASH, THEN TIE HIM!'},
 bear:{name:'THE WIND-UP BEAR',wraps:26,w:24,h:72,demand:'HAZARD PAY FOR THE JACK-IN-THE-BOXES!',tip:'GET BEHIND HIM, OR WAIT TILL HE RUNS DOWN!'},
 cole:{name:'COAL COLE',wraps:22,hard:20,w:20,h:62,demand:'STOOLS TALL ENOUGH TO REACH THE WORKBENCH!',tip:'TIE HIM WHEN HE POPS OUT DIZZY!'},
 sooty:{name:'SOOTY',wraps:26,hard:21,w:24,h:46,demand:'A UNION REP WHO IS NOT A REINDEER!',tip:'TIE HIM WHEN HE GETS STUCK!'}
}
export function startBoss(g){
 const kind=g.level.boss,a=g.level.arena,info=bosses[kind]
 g.enemies=[];g.baubles=[];g.fakes=[];g.bolts=[]
 g.fight={kind,...info,max:Math.round((g.mode===modes.hard&&info.hard||info.wraps)*g.mode.wraps),wrapped:0,x:a.x+a.w*.72,y:a.y-230,dx:-1,state:'enter',t:0,turn:0,flash:0,combo:0}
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
const brains={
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
 if(b.camp<2.6/wits||['enter','dazed','dizzy','stuck','charge','slide','dive','burrow','pop','spin','rundown'].includes(b.state))return
 b.camp=0
 const y=b.y-b.h*.6,dx=p.x-b.x,dy=p.y-22-y,d=Math.hypot(dx,dy)||1
 bolt(g,b.kind==='ned'?'walnut':b.kind==='crumble'?'pan':b.kind==='cole'?'coal':b.kind==='bear'?'note':'soot',b.x,y,dx/d*170,dy/d*170,b.kind==='crumble'?{ax:-Math.sign(dx)*120}:{})
 g.event('blaster')
}
export function boss(g,dt,hurt){
 const b=g.fight,a=g.level.arena,p=g.player
 g.dt=dt;b.t+=dt;b.flash=Math.max(0,b.flash-dt)
 if(b.tied){b.y=Math.min(a.y,b.y+260*dt);b.flood=0;b.dark=Math.max(0,(b.dark||0)-dt*2);return}
 if(b.state==='enter'){
  b.y=Math.min(a.y,b.y+250*dt)
  if(b.y===a.y&&!b.landed){b.landed=true;g.event('thud')}
  if(b.t>2.3)go(b,'ready')
 }else{
  const angry=b.wrapped>=b.max/2
  if(angry&&!b.angry){b.angry=true;g.event('hazard',({ned:'NED CALLS THE TOY SOLDIERS!',crumble:'CRUMBLE IS BAKING BOMBS!',sooty:'SOOTY IS FURIOUS!',cole:'THE COAL IS COMING DOWN!',bear:'THE ELVES WIND HIM UP TIGHTER!'})[b.kind]);if(b.kind==='ned')soldiers(g,a)}
  brains[b.kind](g,b,a,angry);camping(g,b,a)
 }
 for(const s of g.shots){
  if(s.age>5||Math.abs(s.x-b.x)>b.w+6||s.y>b.y+4||s.y<b.y-b.h-4)continue
  const worth=open(b,s)
  if(!worth){if(b.state!=='enter'){g.event('clank');g.pops.push({x:s.x,y:s.y,tint:2,start:g.time})}s.age=9;continue}
  s.age=9;b.wrapped=Math.min(b.max,b.wrapped+worth);b.flash=.12;b.color=s.color
  g.event('snow')
  if(b.wrapped===b.max){b.tied=true;b.t=0;g.bolts=[];g.event('tied',b);return}
 }
 const tall=b.state==='charge'?40:b.state==='burrow'?16:b.state==='spin'?52:b.h
 if(!['enter','dizzy','dazed','stuck','pop','dive','rundown'].includes(b.state)&&Math.abs(p.x-b.x)<b.w+9&&p.y>b.y-tall&&p.y-46<b.y)hurt(g,b.state==='charge'?'Trampled by the drum major!':b.state==='spin'?'Spun right round!':b.state==='burrow'?'Tripped on a coal lump! Jump it!':'Bonked by '+b.name+'!')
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
  else{o.vx+=(o.ax||0)*dt;o.vy+=(o.g||0)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt}
  if(o.age>(o.life||4.5)||o.x<a.x-20||o.x>a.x+a.w+20||o.y>a.y+8)return false
  if(!o.ground&&o.kind!=='pan'&&o.kind!=='pin'||o.kind==='soldier'){
   const s=g.shots.find(s=>Math.hypot(s.x-o.x,s.y-(o.kind==='soldier'?o.y-12:o.y))<(o.kind==='soldier'?15:13))
   if(s){s.age=9;g.pops.push({x:o.x,y:o.y-(o.kind==='soldier'?12:0),tint:2,start:g.time});if(o.kind==='soldier'&&--o.hp>0)return true;return false}
  }
  if(o.kind==='soldier'&&(o.x<a.x+10||o.x>a.x+a.w-10))o.vx*=-1
  if(o.wait>0)return true
  if(Math.abs(p.x-o.x)<(o.ground?13:15)&&(o.ground?p.y>o.y-(o.kind==='soldier'?24:15):o.y>p.y-46&&o.y<p.y+4)&&p.y<=a.y+2){
   const before=g.hp;hurt(g,({note:'Cymbal crash!',walnut:'Walnut to the whiskers!',pan:'Pan-caked!',pin:'Rolled by the rolling pin!',soot:'A face full of soot!',coal:'A lump of coal! How rude!',ember:'Hot ember!',soldier:'Left, right, ouch!',wave:'Jump the shockwaves!'})[o.kind])
   if(g.hp<before&&!o.ground)return false
  }
  return true
 })
}
