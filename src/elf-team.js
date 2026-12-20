import {command,settle} from './jobs.js'
import {floor,roam,surfaceBelow,walls} from './surfaces.js'
import {route,travel,together,land} from './rescue.js'
// In the flooded bathroom helpers stay on their own shelf or drop from it. Everywhere else they run and jump to a friend (src/rescue.js).
function available(e){return !e.stun&&!(e.daze>0)&&!e.carrying&&!e.help&&!e.slip&&!e.hopx}
function ground(g,e){
 if(e.home===244)return
 e.home=244;e.vy=0
 ;[e.left,e.right]=roam(g.level,e.x)
}
function reachable(e,target){
 return e.flight&&e.flight===target.flight||e.home===target.home && (e.home===244||target.x>=e.left-9&&target.x<=e.right+9)
  ||target.home===244&&e.home<244
}
// Recruit nearby patrols only. A rush never adds elves or overlaps a gate.
function rushes(g){
 const {time:t,player:p,level,mode}=g
 const interval=mode.rushInterval
 if(!interval)return
 const blocked=g.ambush||g.fight||g.cleared||g.rally
 for(const e of g.enemies){
  if(e.rushAt&&(blocked||!available(e)||t>=e.rushAt+1.55))e.rushAt=0
 }
 if(blocked||g.hit||t<(g.nextRush??interval/2))return
 const distance=e=>Math.abs(e.x-p.x)
 const team=g.enemies.filter(e=>{
  if(!available(e)||!e.speed||e.wind||e.gang||e.vy||e.rev||e.charge||e.squat||distance(e)>260)return false
  if(level.tall)return (p.y===e.home||e.flight&&p.flight===e.flight)&&distance(e)>36&&p.x>=e.left-12&&p.x<=e.right+12
  if(distance(e)<68||Math.abs(e.y-p.y)>120)return false
  if(e.home!==floor&&Math.abs(p.y-floor)>40)return false
  return !level.spills?.some(s=>Math.min(e.x,p.x)<s.x+s.w&&Math.max(e.x,p.x)>s.x)
 }).sort((a,b)=>distance(a)-distance(b)).slice(0,2)
 if(!team.length){g.nextRush=t+.2;return}
 g.nextRush=t+interval
 team.forEach((e,i)=>{
  e.wind=0;e.rushAt=t+.75+i*.25
  e.dx=Math.sign(p.x-e.x)
 })
 g.event('swarm',team[0])
}
// "Surround him! Both sides!" is a real order: fresh elves drop in on either side of Santa (Manny, 2026-12-19).
// These come on top of the level's own count. Two on Normal, three on Hard. Returns how many found somewhere to land.
export function surround(g){
 const {player:p,level}=g
 if(g.status!=='play'||g.fight||g.ambush||g.cleared||g.sleigh&&!g.sleigh.landed)return 0
 const [l,r]=walls(level,p.x),want=g.mode.wits>1?3:2,taken=[]
 const land=side=>{
  for(const far of [120,150,95,180,210,70]){
   const x=p.x+side*far
   if(x<l+14||x>r-14||taken.some(q=>Math.abs(q-x)<26))continue
   const s=surfaceBelow(level,x,p.y-70)
   if(s.bounce||s.brittle||s.y>p.y+(level.tall?60:250)||s.ground&&(level.tall&&p.y<floor-60||level.spills?.some(q=>x>q.x-16&&x<q.x+q.w+16)))continue
   return x
  }
 }
 for(let i=0;i<want;i++){
  const side=i%2?1:-1,x=land(side)??land(-side)
  if(x===undefined)break
  const e={voice:[3,1,4,2,5,6][(g.calls=(g.calls??-1)+1)%6],x,y:p.y-70,dx:Math.sign(p.x-x),stun:0,carrying:false,vy:0,speed:(44+Math.random()*16)*g.mode.pace}
  settle(g,e);e.y=e.home-190-i*34;taken.push(x);g.enemies.push(e)
 }
 return taken.length
}
// How fast a rescuer runs. A cry for help makes anybody sprint.
const pace=(g,e,target)=>target.panic==='HELP ME!'?200:100+60*(g.mode.wits??1)
// A tied friend hangs on a little longer while somebody is on the way, so a long run is not for nothing.
export function holdOn(g,e,dt){
 if(e.stun>.5||(e.held??0)>3||!g.enemies.some(h=>h.help===e&&!h.stun))return false
 e.held=(e.held??0)+dt;return true
}
export function tactics(g,dt){
 const p=g.player,t=g.time,{jobs}=g.level
 for(const e of g.enemies){
  if(e.help&&(e.stun||e.carrying||!e.help.stun||!g.enemies.includes(e.help))){
   e.help=null;e.progress=0
  }
  if(e.help&&g.level.ride){
   if(!reachable(e,e.help)){e.help=null;e.progress=0}
   else if(e.help.home===244)ground(g,e)
  }
 }
 for(const target of g.enemies){
  // A cry for help brings one friend of any kind, and they sprint.
  const cry=target.panic==='HELP ME!'
  if(target.stun<1.1||target.stun>3.8||target.vy||g.enemies.filter(h=>h.help===target).length>=1)continue
  const dist=e=>Math.abs(e.x-target.x)
  // Any free elf comes to untie a friend. Ivy and anyone answering a cry for help come from further away.
  const wits=g.mode.wits??1,far=e=>cry?Math.min(340,(target.stun-.9)*170):e.voice===4?Math.min(320,(target.stun-.8)*150):Math.min(220,(target.stun-.95)*110*wits)
  if(!cry&&target.stun>4-.25/wits)continue
  let h,path=null
  if(g.level.ride)h=g.enemies.filter(e=>available(e)&&reachable(e,target)&&dist(e)<far(e)).sort((a,b)=>dist(a)-dist(b))[0]
  else{
   // The quickest of the five nearest, from anywhere up to a screen away (Manny, 2026-12-19). Looked up a few times a second.
   if(t<(target.ask??0))continue
   target.ask=t+.2
   const near=g.enemies.filter(e=>available(e)&&e.y===e.home&&!e.vy).sort((a,b)=>dist(a)+Math.abs(a.home-target.home)-dist(b)-Math.abs(b.home-target.home)).slice(0,5)
   let best=null
   for(const e of near){
    const way=route(g,e,target,pace(g,e,target),(1+2.8*wits)*(cry||e.voice===4?1.2:1))
    if(way&&(!best||way.time<best.time)){best=way;h=e}
   }
   path=best?.hops
  }
  if(!h)continue
  h.help=target;h.progress=0;h.wind=0;h.rushAt=0;h.path=path
  if(path)h.rev=h.charge=h.squat=0
  // Untying takes about a second and a half, quicker for Ivy and on Hard.
  h.need=1.5/wits*(h.voice===4?.7:1)
  if(g.level.ride&&target.home===244)ground(g,h)
  if(dist(p)<250)g.event('rescue',h)
 }
 if(!g.taunted&&t>.18){
  const speaker=g.enemies.find(e=>available(e)&&Math.abs(e.x-p.x)<220)
  if(speaker){g.taunted=true;g.event('taunt',speaker)}
 }
 if(jobs)command(g,dt)
 rushes(g)
 dodge(g)
 keepAway(g)
}
// Some elves hop over a ribbon coming at them. More of them on Hard, hardly any on Easy.
function dodge(g){
 const chance=.2*(g.mode.wits??1)**2
 for(const s of g.shots){
  if(s.read||Math.abs(s.vy)>Math.abs(s.vx)*.6)continue
  const e=g.enemies.find(e=>available(e)&&!e.vy&&!e.rushAt&&e.y===e.home&&(e.x-s.x)*Math.sign(s.vx)>24&&(e.x-s.x)*Math.sign(s.vx)<70&&Math.abs(s.y-e.y+15)<19)
  if(!e)continue
  s.read=true
  if(g.time<(e.hopped??-9)+1.6||Math.random()>chance)continue
  e.hopped=g.time;e.vy=-230
 }
}
// Archers, pitchers and Pip back away when Santa gets close, so they can keep throwing.
function keepAway(g){
 const p=g.player
 for(const e of g.enemies){
  if(!available(e)||e.rushAt||e.wind||!(e.weapon||e.voice===1)||Math.abs(e.y-p.y)>30)continue
  const d=e.x-p.x
  const away=Math.sign(d)||1
  if(Math.abs(d)<95&&(away<0?e.x>e.left+6:e.x<e.right-6))e.dx=away
 }
}
export function cooperate(g,e,dt){
 // In the middle of a jump between ledges.
 if(e.hopx&&(e.help||!g.level.jobs)){
  if(e.y===e.home&&!e.vy){land(e);settle(g,e)}else e.x+=e.hopx*dt
  return true
 }
 if(e.rushAt){
  if(g.time<e.rushAt)return true
  if(!g.level.tall)ground(g,e)
  const d=g.player.x-e.x
  e.dx=Math.sign(d)||e.dx
  const step=Math.min(Math.abs(d),dt*142)
  const [l,r]=g.level.tall?[e.left,e.right]:roam(g.level,e.x,300)
  e.x=Math.max(l,Math.min(r,e.x+e.dx*step))
  if(g.hit||e.x===l||e.x===r)e.rushAt=0
  return true
 }
 if(e.help){
  const target=e.help,d=target.x-e.x
  if(!target.stun){e.help=null;return false}
  if(!g.level.ride){
   if(!travel(g,e,dt,pace(g,e,target)))return true
   const here=together(g,e,target)
   if(!here){ // A friend who was pushed off or carried along needs a new way there.
    const way=route(g,e,target,pace(g,e,target),4)
    if(!way?.hops.length){e.help=null;return false}
    e.path=way.hops;return true
   }
   if(Math.abs(d)>26){e.dx=Math.sign(d);e.x=Math.max(here.l-6,Math.min(here.r+6,e.x+e.dx*dt*pace(g,e,target)));return true}
  }
  e.dx=Math.sign(d)||1
  // A rescuer never runs off the end of its own shelf.
  if(Math.abs(d)>26)e.x=Math.max(e.left-6,Math.min(e.right+6,e.x+e.dx*dt*(target.panic==='HELP ME!'?175:g.level.jobs?150:110)))
  else if(Math.abs(e.y-target.y)<(e.flight?16:10)){
   e.progress+=dt
   if(e.progress>=(e.need||1.5)){
    target.stun=0;e.help=null;e.progress=0
    g.event('freed',target)
   }
  }
  return true
 }
 return false
}
