import {command} from './jobs.js'
import {floor,roam} from './surfaces.js'
// Helpers can drop from shelves but
// cannot reach a higher shelf unless they are already standing on it.
function available(e){return !e.stun&&!e.carrying&&!e.help&&!e.slip&&!e.hopx}
function ground(g,e){
 if(e.home===244)return
 e.home=244;e.vy=0
 ;[e.left,e.right]=roam(g.level,e.x)
}
function reachable(e,target){
 return e.home===target.home && (e.home===244||target.x>=e.left-9&&target.x<=e.right+9)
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
  if(level.tall)return p.y===e.home&&distance(e)>36&&p.x>=e.left-12&&p.x<=e.right+12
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
export function tactics(g,dt){
 const p=g.player,t=g.time,{jobs}=g.level
 for(const e of g.enemies){
  if(e.help&&(e.stun||e.carrying||!e.help.stun||!g.enemies.includes(e.help))){
   e.help=null;e.progress=0
  }
  if(e.help&&g.level.jobs){
   if(!reachable(e,e.help)){e.help=null;e.progress=0}
   else if(e.help.home===244)ground(g,e)
  }
 }
 for(const target of g.enemies){
  // A cry for help brings one friend of any kind, and they sprint.
  const cry=target.panic==='HELP ME!'
  if(target.stun<1.1||target.stun>3.8||target.vy||g.enemies.filter(h=>h.help===target).length>=1)continue
  const dist=e=>Math.abs(e.x-target.x)
  const h=g.enemies.filter(e=>available(e)&&(!jobs||cry||e.voice===4)&&reachable(e,target)&&dist(e)<(cry?Math.min(340,(target.stun-.9)*170):jobs?Math.min(320,(target.stun-.8)*150):Math.min(210,(target.stun-.95)*103))).sort((a,b)=>dist(a)-dist(b))[0]
  if(!h)continue
  h.help=target;h.progress=0;h.wind=0
  if(target.home===244)ground(g,h)
  if(dist(p)<250)g.event('rescue',h)
 }
 if(!g.taunted&&t>.18){
  const speaker=g.enemies.find(e=>available(e)&&Math.abs(e.x-p.x)<220)
  if(speaker){g.taunted=true;g.event('taunt',speaker)}
 }
 if(jobs)command(g,dt)
 rushes(g)
}
export function cooperate(g,e,dt){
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
  e.dx=Math.sign(d)||1
  if(Math.abs(d)>26)e.x+=e.dx*dt*(target.panic==='HELP ME!'?175:g.level.jobs?150:110)
  else if(Math.abs(e.y-target.y)<10){
   e.progress+=dt*(g.level.jobs?1.25:1)
   if(e.progress>=.88){
    target.stun=0;e.help=null;e.progress=0
    g.event('freed',target)
   }
  }
  return true
 }
 return false
}
