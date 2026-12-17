// A short warning precedes each charge. Helpers can drop from shelves but
// cannot reach a higher shelf unless they are already standing on it.
function available(e){return !e.stun&&!e.carrying&&!e.help}
function ground(e){
 if(e.home===244)return
 e.home=244;e.vy=0
 e.left=Math.max(18,e.x-165);e.right=Math.min(2382,e.x+165)
}
function reachable(e,target){
 return e.home===target.home && (e.home===244||target.x>=e.left-9&&target.x<=e.right+9)
  ||target.home===244&&e.home<244
}
export function tactics(g,dt){
 const p=g.player,t=g.time
 for(const e of g.enemies){
  if(e.help&&(e.stun||e.carrying||!e.help.stun||!g.enemies.includes(e.help))){
   e.help=null;e.progress=0
  }
  if(e.stun||e.carrying||e.help||t>=g.endRush)e.flank=0
 }
 for(const target of g.enemies){
  if(target.stun<1.1||target.stun>3.8||target.vy||g.enemies.some(h=>h.help===target))continue
  const dist=e=>Math.abs(e.x-target.x)
  const h=g.enemies.filter(e=>available(e)&&reachable(e,target)&&dist(e)<Math.min(210,(target.stun-.95)*103)).sort((a,b)=>dist(a)-dist(b))[0]
  if(!h)continue
  h.help=target;h.progress=0;h.flank=0;h.wind=0
  if(target.home===244)ground(h)
  if(dist(p)<250)g.event('rescue',h)
 }
 if(!g.taunted&&t>.18){
  const speaker=g.enemies.find(e=>available(e)&&Math.abs(e.x-p.x)<220)
  if(speaker){g.taunted=true;g.event('taunt',speaker)}
 }
 if(t<g.nextRush)return
 const close=g.enemies.filter(e=>available(e)&&!e.wind&&Math.abs(e.x-p.x)<265)
 if(close.length<2){g.nextRush=t+.4;return}
 close.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))
 const first=close[0],opposite=close.find(e=>(e.x-p.x)*(first.x-p.x)<0)
 const team=[...new Set([first,opposite,...close].filter(Boolean))].slice(0,p.x<600?2:3)
 g.endRush=t+3.8;g.nextRush=t+6.8
 team.forEach((e,i)=>{
  ground(e)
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
  if(Math.abs(d)>26)e.x+=e.dx*dt*110
  else if(Math.abs(e.y-target.y)<10){
   e.progress+=dt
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
 e.x=Math.max(16,Math.min(2384,e.x+Math.sign(step)*Math.min(Math.abs(step),dt*(g.hit?64:104))))
 return true
}
