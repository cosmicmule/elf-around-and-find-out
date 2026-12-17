import {command} from './jobs.js'
import {roam} from './surfaces.js'
// A short warning precedes each charge. Helpers can drop from shelves but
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
  if(e.stun||e.carrying||e.help||t>=g.endRush)e.flank=0
 }
 for(const target of g.enemies){
  // A cry for help brings up to two friends of any kind, and they sprint.
  const cry=target.panic==='HELP ME!'
  if(target.stun<1.1||target.stun>3.8||target.vy||g.enemies.filter(h=>h.help===target).length>=(cry?2:1))continue
  const dist=e=>Math.abs(e.x-target.x)
  const h=g.enemies.filter(e=>available(e)&&(!jobs||cry||e.voice===4)&&reachable(e,target)&&dist(e)<(cry?Math.min(340,(target.stun-.9)*170):jobs?Math.min(320,(target.stun-.8)*150):Math.min(210,(target.stun-.95)*103))).sort((a,b)=>dist(a)-dist(b))[0]
  if(!h)continue
  h.help=target;h.progress=0;h.flank=0;h.wind=0
  if(target.home===244)ground(g,h)
  if(dist(p)<250)g.event('rescue',h)
 }
 if(!g.taunted&&t>.18){
  const speaker=g.enemies.find(e=>available(e)&&Math.abs(e.x-p.x)<220)
  if(speaker){g.taunted=true;g.event('taunt',speaker)}
 }
 if(jobs){command(g,dt);return}
 if(t<g.nextRush)return
 const close=g.enemies.filter(e=>available(e)&&!e.wind&&Math.abs(e.x-p.x)<265)
 if(close.length<2){g.nextRush=t+.4;return}
 close.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))
 const first=close[0],opposite=close.find(e=>(e.x-p.x)*(first.x-p.x)<0)
 const team=[...new Set([first,opposite,...close].filter(Boolean))].slice(0,p.x<600?2:3)
 g.endRush=t+3.8;g.nextRush=t+6.8
 team.forEach((e,i)=>{
  ground(g,e)
  e.flank=i===2?2:e.x<p.x?-1:1
  e.go=t+.65+.16*i
 })
 g.event('swarm',first)
}
export function cooperate(g,e,dt){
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
 if(!e.flank)return false
 const p=g.player
 const d=p.x-e.x
 e.dx=Math.sign(d)||e.dx
 if(g.time<e.go)return true
 const spacing=g.hit?38:11
 const offset=(Math.abs(e.flank)===2?spacing+32:spacing)*Math.sign(e.flank)
 const step=p.x+offset-e.x
 const [left,right]=roam(g.level,e.x,999)
 e.x=Math.max(left,Math.min(right,e.x+Math.sign(step)*Math.min(Math.abs(step),dt*(g.hit?64:112))))
 return true
}
