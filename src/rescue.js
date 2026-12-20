// How a free elf gets to a tied friend: along the floor, over gaps, and up or down between ledges.
import {floor,walls,stairY} from './surfaces.js'
import {bounds} from './ambush.js'
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
// The height and width of one jump. They pass through ledges from below, as Santa does.
const UP=125,DOWN=270,ACROSS=175,AIR=.75
const yAt=(s,x)=>s.flight?stairY(s.flight,x):s.y
// Every place to stand near an elf. Crumbling shelves and springy beds are left out.
export function places(level,x){
 const list=[],[west,east]=walls(level,x)
 for(const l of level.platforms){
  if(l.crumble||l.down||l.bounce)continue
  const a=Math.max(west,l.x+6),b=Math.min(east,l.x+l.w-6)
  if(b-a>8)list.push({l:a,r:b,y:l.y})
 }
 for(const f of level.flights||[])list.push({l:Math.max(west,f.l+4),r:Math.min(east,f.r-4),flight:f})
 // The floor is cut up by whatever is spilled on it.
 let from=west
 for(const s of [...level.spills||[]].sort((a,b)=>a.x-b.x)){
  if(s.x+s.w<west||s.x>east)continue
  if(s.x-12-from>8)list.push({l:from,r:s.x-12,y:floor,ground:true})
  from=Math.max(from,s.x+s.w+12)
 }
 if(east-from>8)list.push({l:from,r:east,y:floor,ground:true})
 return list
}
// Flights of stairs touch the floor, so an elf on the floor prefers the floor.
const under=(list,x,y,flight)=>{const on=list.filter(s=>x>=s.l-14&&x<=s.r+14&&Math.abs(yAt(s,clamp(x,s.l,s.r))-y)<(s.flight?12:3));return on.find(s=>(s.flight||null)===(flight||null))||on[0]}
// The surface both stand on, if it is the same one.
export function together(g,e,o){const list=places(g.level,e.x),s=under(list,e.x,e.home,e.flight);return s&&s===under(list,o.x,o.home,o.flight)?s:null}
// Gates close off an ambush and the boss.
function shut(g,e,o){
 if((e.gang||null)!==(o.gang||null)&&g.ambush)return true
 if(g.ambush){const [l,r]=bounds(g.ambush);if((e.x>l&&e.x<r)!==(o.x>l&&o.x<r))return true}
 if(g.fight&&!g.level.tall){const a=g.level.arena.x;if(e.x>a!==o.x>a)return true}
 return false
}
// The quickest way, as {time, hops:[{from,to,y}]}, or null if there is none within `limit` seconds.
export function route(g,e,target,speed,limit){
 if(shut(g,e,target))return null
 const [west,east]=walls(g.level,e.x)
 if(target.x<west-14||target.x>east+14)return null
 const near=speed*limit+60
 if(Math.abs(target.x-e.x)>near)return null
 const list=places(g.level,e.x).filter(s=>s.r>Math.min(e.x,target.x)-260&&s.l<Math.max(e.x,target.x)+260)
 const start=under(list,e.x,e.home,e.flight),end=under(list,target.x,target.home,target.flight)
 if(!start||!end)return null
 const best=new Map([[start,{time:0,x:e.x,hops:[]}]]),done=new Set()
 for(;;){
  let at=null
  for(const [s,b] of best)if(!done.has(s)&&(!at||b.time<best.get(at).time))at=s
  if(!at)return null
  const b=best.get(at);done.add(at)
  if(at===end){const time=b.time+Math.max(0,Math.abs(target.x-b.x)-26)/speed;return time<=limit?{time,hops:b.hops}:null}
  if(b.time>limit||b.hops.length>5)continue
  for(const s of list){
   if(done.has(s))continue
   // Jump from the spot on this surface that is nearest to the other one, heading for the friend where they overlap.
   const aim=s===end?target.x:b.x
   const from=clamp(clamp(aim,s.l,s.r),at.l,at.r),to=clamp(from,s.l,s.r)
   const y0=yAt(at,from),y1=yAt(s,to),rise=y0-y1
   if(Math.abs(to-from)>ACROSS||rise>UP||rise<-DOWN||Math.abs(rise)<2&&to===from)continue
   const time=b.time+Math.abs(from-b.x)/speed+AIR
   if(time<=limit&&time<(best.get(s)?.time??1e9))best.set(s,{time,x:to,hops:[...b.hops,{from,to,y:y1}]})
  }
 }
}
// Lands exactly where the jump was aimed.
export function land(e){e.hopx=0;if(e.landing!=null&&Math.abs(e.x-e.landing)<24)e.x=e.landing;e.landing=null}
// Moves a rescuer one step along its way. Says whether it is on the same surface as its friend.
export function travel(g,e,dt,speed){
 if(e.y!==e.home||e.vy)return false // Still landing.
 const next=e.path?.[0]
 if(!next)return true
 const d=next.from-e.x
 if(Math.abs(d)>3){e.dx=Math.sign(d);e.x+=e.dx*Math.min(Math.abs(d),dt*speed);return false}
 e.path=e.path.slice(1)
 e.x=next.from
 const across=next.to-e.x
 if(Math.abs(across)>2)e.dx=Math.sign(across)
 // A high jump takes a little longer, so it comes down onto the ledge.
 const air=e.y-next.y>80?.9:AIR
 e.hopx=across/air||.001;e.landing=next.to
 e.vy=(next.y-e.y)/air-.5*530*air
 e.home=next.y;e.flight=null
 if(Math.abs(e.x-g.player.x)<230)g.event('boing')
 return false
}
