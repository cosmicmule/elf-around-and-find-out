// Boss fights. Ribbons fill the wrap bar, then Santa bags the tied boss with E.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
import {modes} from './difficulty.js'
// `hard` is a shorter fight on Hard, where three hearts cannot outlast the full one.
export const bosses={
 ned:{name:'NUTCRACKER NED',wraps:20,hard:15,w:17,h:88,demand:'A FOUR-DAY WEEK, WITH CHRISTMAS EVE OFF!',tip:'TIE HIM WHILE HIS MOUTH IS OPEN!'},
 crumble:{name:'CHEF CRUMBLE',wraps:30,w:23,h:70,demand:'UNLIMITED COCOA, WITH REAL MARSHMALLOWS!',tip:'LET HIM CRASH, THEN TIE HIM!'},
 sooty:{name:'SOOTY',wraps:26,w:24,h:46,demand:'A UNION REP WHO IS NOT A REINDEER!',tip:'TIE HIM WHEN HE GETS STUCK!'}
}
export function startBoss(g){
 const kind=g.level.boss,a=g.level.arena,info=bosses[kind]
 g.enemies=[];g.baubles=[];g.fakes=[];g.bolts=[]
 g.fight={kind,...info,max:Math.round((g.mode===modes.hard&&info.hard||info.wraps)*g.mode.wraps),wrapped:0,x:a.x+a.w*.72,y:a.y-230,dx:-1,state:'enter',t:0,turn:0,flash:0,combo:0}
 g.player.x=Math.max(g.player.x,a.x+34)
 g.event('boss',g.fight)
}
// How many wraps one ribbon is worth right now. Zero means it bounces off.
export function open(b){
 if(b.tied||b.state==='enter')return 0
 if(b.kind==='ned')return b.state==='aim'||b.state==='fire'?1:0
 if(b.kind==='crumble')return b.state==='dizzy'?2:b.state==='slide'||b.state==='windup'?0:1
 return b.state==='stuck'?2:b.state==='drift'?1:0
}
function go(b,state){b.state=state;b.t=0;b.shots=0}
function bolt(g,kind,x,y,vx,vy,more){g.bolts.push({kind,x,y,vx,vy,age:0,...more})}
function waves(g,b,speed){
 for(const s of [-1,1])bolt(g,'wave',b.x+s*20,b.y,s*speed,0,{ground:true})
 g.event('thud')
}
const brains={
 ned(g,b,a,angry){
  const p=g.player
  if(b.state==='march'){
   b.dx=p.x<b.x?-1:1
   if(Math.abs(p.x-b.x)>40)b.x+=b.dx*(angry?78:52)*g.dt
   if(b.t>(angry?1.1:1.6)){b.turn++;go(b,b.turn%3===0?'squat':'aim')}
  }else if(b.state==='aim'){
   b.dx=p.x<b.x?-1:1
   if(b.t>.8)go(b,'fire')
  }else if(b.state==='fire'){
   const total=angry?5:3
   if(b.shots<total&&b.t>b.shots*.24){
    const y=b.y-58,d=Math.max(60,Math.abs(p.x-b.x)),v=155
    bolt(g,'walnut',b.x+b.dx*16,y,b.dx*v,(p.y-22-y)/(d/v)-30*d/v+(b.shots%3-1)*34,{g:60});b.shots++
    g.event('blaster')
   }
   if(b.t>total*.24+.8)go(b,'march')
  }else if(b.state==='squat'){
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
    const high=(b.shots+b.turn)%2===0
    bolt(g,'pan',b.x+b.dx*22,b.y-(high?62:13),b.dx*300,0,{ax:-b.dx*230});b.shots++;g.event('dash')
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
  }else if(b.state==='dizzy'){if(b.t>1.9)go(b,'throw')}
  else go(b,'throw')
 },
 sooty(g,b,a,angry){
  const p=g.player,hover=a.y-78
  if(b.state==='drift'){
   b.turn+=g.dt
   const x=a.x+a.w/2+Math.sin(b.turn*(angry?1.5:1.1))*(a.w/2-40)
   b.dx=x<b.x?-1:1;b.x+=clamp(x-b.x,-140*g.dt,140*g.dt);b.y+=clamp(hover+6*Math.sin(b.t*5)-b.y,-160*g.dt,160*g.dt)
   const gap=angry?.75:1.05
   if(b.t>.5+b.shots*gap){
    const aim=Math.atan2(p.y-20-(b.y-20),p.x-b.x)
    for(const s of angry?[-.35,0,.35]:[-.2,.2])bolt(g,'soot',b.x,b.y-18,Math.cos(aim+s)*118,Math.sin(aim+s)*118)
    b.shots++;g.event('snow')
   }
   if(b.t>(angry?2.5:3.2))go(b,'hunt')
  }else if(b.state==='hunt'){
   b.x+=clamp(p.x-b.x,-150*g.dt,150*g.dt);b.y+=clamp(hover-14-b.y,-150*g.dt,150*g.dt)
   if(b.t>1)go(b,'dive')
  }else if(b.state==='dive'){
   b.y+=390*g.dt
   if(b.y>=a.y){b.y=a.y;waves(g,b,angry?170:135);go(b,'stuck')}
  }else if(b.state==='stuck'){if(b.t>(angry?1.5:1.8))go(b,'drift')}
  else go(b,'drift')
 }
}
export function boss(g,dt,hurt){
 const b=g.fight,a=g.level.arena,p=g.player
 g.dt=dt;b.t+=dt;b.flash=Math.max(0,b.flash-dt)
 if(b.tied){b.y=Math.min(a.y,b.y+260*dt);return}
 if(b.state==='enter'){
  b.y=Math.min(a.y,b.y+250*dt)
  if(b.y===a.y&&!b.landed){b.landed=true;g.event('thud')}
  if(b.t>2.3)go(b,'ready')
 }else brains[b.kind](g,b,a,b.wrapped>=b.max/2)
 for(const s of g.shots){
  if(s.age>5||Math.abs(s.x-b.x)>b.w+6||s.y>b.y+4||s.y<b.y-b.h-4)continue
  const worth=open(b)
  if(!worth){if(b.state!=='enter'){g.event('clank');g.pops.push({x:s.x,y:s.y,tint:2,start:g.time})}s.age=9;continue}
  s.age=9;b.wrapped=Math.min(b.max,b.wrapped+worth);b.flash=.12;b.color=s.color
  g.event('snow')
  if(b.wrapped===b.max){b.tied=true;b.t=0;g.bolts=[];g.event('tied',b);return}
 }
 if(b.state!=='enter'&&b.state!=='dizzy'&&b.state!=='stuck'&&Math.abs(p.x-b.x)<b.w+9&&p.y>b.y-b.h&&p.y-46<b.y)hurt(g,'Bonked by '+b.name+'!')
 g.bolts=g.bolts.filter(o=>{
  o.age+=dt;o.vx+=(o.ax||0)*dt;o.vy+=(o.g||0)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt
  if(o.age>4.5||o.x<a.x-20||o.x>a.x+a.w+20||o.y>a.y+8)return false
  if(!o.ground&&o.kind!=='pan'){
   const s=g.shots.find(s=>Math.hypot(s.x-o.x,s.y-o.y)<13)
   if(s){s.age=9;g.pops.push({x:o.x,y:o.y,tint:2,start:g.time});return false}
  }
  if(Math.abs(p.x-o.x)<(o.ground?13:15)&&(o.ground?p.y>o.y-15:o.y>p.y-46&&o.y<p.y+4)&&p.y<=a.y+2){
   const before=g.hp;hurt(g,({walnut:'Walnut to the whiskers!',pan:'Pan-caked!',soot:'A face full of soot!',wave:'Jump the shockwaves!'})[o.kind])
   if(g.hp<before&&!o.ground)return false
  }
  return true
 })
}
