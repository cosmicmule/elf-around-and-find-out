// Each kitchen elf has one readable trick, and every trick has a counter.
import {surfaceBelow,icy,floor} from './levels.js'
export const crew=[
 {name:'KEVIN',job:'RINGLEADER'},{name:'PIP',job:'THROWER'},{name:'SQUEAKS',job:'BOUNCER'},
 {name:'HOLLY',job:'CAPTAIN'},{name:'IVY',job:'UNTIER'},{name:'NOEL',job:'FAKER'},{name:'BARRY',job:'SPRINTER'}
]
// Kevin only leads the chants, so the sack never holds him before the finale.
export const catchable=[6,1,2,3,4,5]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const free=e=>!e.stun&&!e.carrying&&!e.help&&!e.slip&&!e.hopx

export function settle(g,e){
 const s=surfaceBelow(g.level,e.x,e.y)
 e.home=s.y
 const edge=g.level.inset||18
 e.left=s.ground?Math.max(edge,e.x-165):s.x+8
 e.right=s.ground?Math.min(g.level.width-edge,e.x+165):s.x+s.w-8
}
function walk(g,e,dt,speed){
 e.x+=e.dx*dt*speed
 if(e.x<e.left||e.x>e.right){e.dx=e.x<e.left?1:-1;e.x=clamp(e.x,16,g.level.width-16)}
}
// Tying an elf interrupts whatever job it was doing.
export function interrupt(g,e,push=0){
 if(e.call)g.event('hazard','Swarm cancelled!')
 e.call=e.rev=e.charge=e.squat=e.slip=e.hopx=0
 e.slide=push
 if(e.vy||e.y!==e.home)settle(g,e)
}
export function slide(g,e,dt){
 if(!e.slide||e.y!==e.home)return
 const grip=dt*(icy(g.level,e.x,e.y)?45:620)
 e.slide-=clamp(e.slide,-grip,grip)
 const edge=g.level.inset||18
 e.x=clamp(e.x+e.slide*dt,edge,g.level.width-edge)
 for(const o of g.enemies){
  if(o===e||o.stun||Math.abs(e.slide)<45||Math.abs(o.x-e.x)>18||Math.abs(o.y-e.y)>22)continue
  g.wrap(o,e.color,e.slide*.85);o.stun=3.4
  e.slide*=.6;g.strikes++
  g.event('hazard','STRIKE!')
 }
 if(surfaceBelow(g.level,e.x,e.y).y!==e.home)settle(g,e)
}
// Holly calls the swarm. Everyone else attends to their own trick.
export function command(g,dt){
 const p=g.player,t=g.time
 if(!g.intro||t>g.intro.until){
  const e=g.enemies.find(e=>!g.met[e.voice]&&Math.abs(e.x-p.x)<185&&Math.abs(e.y-p.y)<125)
  if(e){g.met[e.voice]=true;g.intro={e,until:t+2.3}}
 }
 for(const e of g.enemies){
  e.cool=Math.max(0,(e.cool??1)-dt)
  if(g.level.tall&&e.voice===4&&free(e)&&!e.cool)climbToFriend(g,e)
  if(e.voice!==3||!free(e)||e.call||e.cool||t<g.endRush||Math.abs(e.x-p.x)>240||Math.abs(e.y-p.y)>130)continue
  if(!recruits(g,e).length)continue
  e.call=1.15;e.dx=p.x<e.x?-1:1
  g.event('swarm',e)
 }
}
// Ivy jumps to a tied friend on a nearby ledge before untying them.
function climbToFriend(g,e){
 const pal=g.enemies.find(o=>o.stun>1.7&&o.stun<3.7&&!o.vy&&o.home!==e.home&&Math.abs(o.x-e.x)<210&&Math.abs(o.home-e.home)<140&&!g.enemies.some(h=>h.help===o))
 if(!pal)return
 const s=surfaceBelow(g.level,pal.x,pal.home)
 leap(g,e,{x:clamp(pal.x+(e.x<pal.x?-20:20),s.x+9,s.x+s.w-9),y:s.y});e.cool=1.5
}
function recruits(g,captain){
 const p=g.player,{tall}=g.level
 return g.enemies.filter(e=>(!tall||Math.abs(e.home-p.y)<150)&&[6,2,5].includes(e.voice)&&free(e)&&Math.abs(e.x-captain.x)<330)
  .sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)).slice(0,3)
}
function rally(g,captain){
 const p=g.player
 g.endRush=g.time+3.6;captain.cool=8.5
 recruits(g,captain).forEach((e,i)=>{
  e.rev=e.charge=e.squat=0
  if(g.level.tall){
   // On ledges the crew leaps to Santa instead of running along the floor.
   const s=surfaceBelow(g.level,p.x,p.y)
   leap(g,e,{x:clamp(p.x+(i%2?1:-1)*(24+i*12),s.x+10,s.x+s.w-10),y:s.y})
   return
  }
  if(e.home!==floor){e.home=floor;e.vy=0;e.left=Math.max(18,e.x-165);e.right=Math.min(g.level.width-18,e.x+165)}
  e.flank=i===2?2:e.x<p.x?-1:1
  e.go=g.time+.25+.16*i
 })
}
function hop(g,e){
 const spots=[]
 for(const l of g.level.platforms){
  const x=clamp(e.x+e.dx*70,l.x+12,l.x+l.w-12)
  if(Math.abs(x-e.x)<170&&Math.abs(l.y-e.home)<75&&Math.abs(x-e.x)>25)spots.push({x,y:l.y})
 }
 const x=clamp(e.x+e.dx*80,24,g.level.width-24)
 if(floor-e.home<75&&Math.abs(x-e.x)>25)spots.push({x,y:floor})
 const to=spots[Math.floor(Math.random()*spots.length)]
 if(!to){e.dx*=-1;return}
 leap(g,e,to)
}
function leap(g,e,to){
 const T=.75
 e.dx=to.x<e.x?-1:1
 e.hopx=(to.x-e.x)/T
 e.vy=(to.y-e.y)/T-.5*530*T
 e.home=to.y
 if(Math.abs(e.x-g.player.x)<230)g.event('boing')
}
// Returns true when the job has moved the elf this step.
export function work(g,e,dt){
 const p=g.player
 if(e.wind)return true
 if(e.slip>0){e.slip=Math.max(0,e.slip-dt);return true}
 if(e.hopx){
  if(e.y===e.home&&!e.vy){e.hopx=0;settle(g,e)}
  else e.x+=e.hopx*dt
  return true
 }
 const gap=p.x-e.x,away=Math.abs(gap)
 if(e.voice===6){
  if(e.carrying){walk(g,e,dt,120);return true}
  if(e.rev>0){
   e.rev-=dt
   if(e.rev<=0){e.rev=0;e.charge=.8}
   return true
  }
  if(e.charge>0){
   e.charge-=dt;e.x+=e.dx*205*dt
   const edge=e.x<e.left||e.x>e.right
   if(edge)e.x=clamp(e.x,e.left,e.right)
   if(edge||e.charge<=0){
    e.charge=0;e.cool=2.3
    if(icy(g.level,e.x,e.y))e.slip=1.15
   }
   return true
  }
  if(!e.cool&&!g.hit&&Math.abs(p.y-e.y)<14&&away>45&&away<165){
   if(e.home===floor){e.left=Math.max(18,e.x-190);e.right=Math.min(g.level.width-18,e.x+190)}
   e.dx=Math.sign(gap);e.rev=.55
   return true
  }
 }
 if(e.voice===2){
  if(e.squat>0){
   e.squat-=dt
   if(e.squat<=0){e.squat=0;hop(g,e)}
   return true
  }
  e.hop=(e.hop??.8+Math.random())-dt
  if(e.hop<=0){e.hop=1+Math.random()*.8;e.squat=.3;return true}
 }
 if(e.voice===3&&e.call>0){
  e.call-=dt
  if(e.call<=0){e.call=0;rally(g,e)}
  return true
 }
 if(e.voice===5&&!e.carrying&&!e.cool&&away>50&&away<250&&g.fakes.length<3){
  e.cool=5
  if(!g.fakes.some(f=>Math.abs(f.x-e.x)<45&&f.y===e.y)&&!g.trees.some(t=>Math.abs(t.x-e.x)<45&&t.y===e.y)){
   g.fakes.push({x:e.x,y:e.y,age:0});g.event('paper')
  }
 }
 return false
}
export function fakes(g,dt){
 const p=g.player
 g.fakes=g.fakes.filter(f=>{
  f.age+=dt
  const shot=g.shots.find(s=>Math.hypot(s.x-f.x,s.y-f.y+9)<15)
  const touch=f.age>.5&&!g.hit&&!g.rush&&Math.abs(p.x-f.x)<17&&Math.abs(p.y-f.y)<22
  if(!shot&&!touch)return true
  g.pops.push({x:f.x,y:f.y-9,tint:3,start:g.time})
  if(shot){shot.age=9;g.event('paper');return false}
  g.hit=1.3;p.sticky=1.3
  if(g.carried){
   g.carried--
   const x=clamp(p.x-p.facing*58,20,g.level.width-20)
   g.items.push({x,y:p.y-8,base:surfaceBelow(g.level,x,p.y).y,vy:-130})
  }
  g.event('hazard','FAKE GIFT! SPLAT!')
  return false
 })
}
