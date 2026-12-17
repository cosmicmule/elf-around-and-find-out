import {Runner} from '../src/runner.js'
import {chimney,blowing,surfaceBelow,floor} from '../src/levels.js'
import {dropAt} from '../src/hazards.js'
import assert from 'node:assert/strict'
const total=g=>g.carried+g.lost+g.items.length+g.enemies.filter(e=>e.carrying).length
const quiet=(x,y)=>{const g=new Runner(()=>{},{...chimney,boss:null,traps:[]});g.sample={...g.enemies[0]};g.enemies=[];g.panics=0;Object.assign(g.player,{x,y});return g}
const step=(g,n,...k)=>{const keys=new Set(k);while(n--)g.update(1/60,keys)}
{ // A basket carries Santa up and down without dropping him.
 for(let i=0;i<chimney.lifts.length;i++){
  const g=quiet(chimney.lifts[i].x+30,chimney.lifts[i].low-1);step(g,1)
  const l=g.lifts[i];g.player.y=l.y;let low=-9999,high=9999
  for(let n=0;n<900;n++){step(g,1);assert.equal(g.player.on,l);low=Math.max(low,g.player.y);high=Math.min(high,g.player.y)}
  assert.ok(low-high>140)
 }
}
{ // Warm air lifts a jumping Santa to the top of the column.
 for(const d of chimney.drafts){
  const g=quiet(d.x+d.w/2,d.bottom);g.level={...chimney,drops:[]};while(!blowing(d,g.time))step(g,1);
  let best=g.player.y
  for(let i=0;i<300;i++){step(g,1,...(i<3?['Space']:[]));best=Math.min(best,g.player.y)}
  assert.ok(best<d.bottom-170,'draft only reached '+best)
 }
}
{ // Snow warns, hurts once, and a ribbon breaks it.
 const d=chimney.drops[0],end=surfaceBelow(chimney,d.x,d.y+1).y
 const g=quiet(d.x,end);step(g,200);assert.equal(g.hp,g.max-1)
 assert.ok([...Array(40)].some((_,i)=>dropAt(chimney,d,i/10).warn))
}
{ // Holly's crew leaps to Santa's ledge and Ivy climbs to a tied friend.
 const g=quiet(90,-128),e=g.sample
 g.enemies=[{...e,voice:3,x:140,y:-128,home:-128,left:48,right:152,cool:0,speed:0},{...e,voice:2,x:90,y:-58,home:-58,left:48,right:122,hop:99,speed:0}]
 g.taunted=true;let landed=false
 for(let i=0;i<130;i++){step(g,1);if(g.enemies[1].y===-128)landed=true}
 assert.ok(landed)
 const h=quiet(420,244)
 h.enemies=[{...e,voice:6,x:80,y:-58,home:-58,left:48,right:122,speed:0},{...e,voice:4,x:100,y:-128,home:-128,left:48,right:152,cool:0,speed:0}]
 h.wrap(h.enemies[0],0);step(h,200);assert.equal(h.enemies[0].stun,0)
}
console.log('Baskets, warm air, snow, leaping crew and climbing rescue passed')
// The simulated player plans a route between ledges, then jumps it.
const nodes=[...chimney.platforms.map(p=>({...p})),{x:40,y:floor,w:400,ground:true}]
const at=o=>nodes.reduce((best,n)=>o.x>=n.x-5&&o.x<=n.x+n.w+5&&n.y>=o.y-2&&(!best||n.y<best.y)?n:best,null)
const links=new Map(nodes.map(a=>[a,nodes.filter(b=>{
 const gap=Math.max(0,b.x-(a.x+a.w),a.x-(b.x+b.w)),rise=a.y-b.y
 return a!==b&&(rise>0?rise<118&&gap<62:rise<0&&gap<10&&-rise<160)
})]))
function route(a,b){
 const from=new Map([[a,null]]),q=[a]
 while(q.length){
  const n=q.shift()
  if(n===b){let k=b;while(from.get(k)!==a&&from.get(k))k=from.get(k);return k}
  for(const m of links.get(n))if(!from.has(m)){from.set(m,n);q.push(m)}
 }
}
const N=+process.argv[2]||40
for(const casual of [false,true]){
 const result={};let hp=0,time=0,high=0
 for(let round=0;round<N;round++){
  const g=new Runner(()=>{},{...chimney,boss:null,traps:[]});let cookies=3
  for(let i=0;i<21600&&g.status==='play';i++){
   const p=g.player,k=new Set(['KeyE'])
   const t=g.items[0]||g.enemies.find(e=>e.carrying)||{x:p.x,y:-1192}
   const here=at(p),goal=at({x:t.x,y:t.home??t.y})||here
   if(p.ground)g.plan=here===goal?null:route(here,goal)
   const next=g.plan
   const foe=g.enemies.filter(e=>!e.stun&&Math.abs(e.y-p.y)<26&&Math.abs(e.x-p.x)<150)[0]
   if(foe&&(!casual||i%80<26))k.add(foe.x>p.x?'ArrowRight':'ArrowLeft')
   const aim=next?Math.max(next.x+14,Math.min(next.x+next.w-14,p.x)):t.x
   if(Math.abs(aim-p.x)>5&&!(casual&&i%150>110))k.add(aim>p.x?'KeyD':'KeyA')
   if(next&&next.y<p.y-3&&(p.ground||p.vy>-20&&p.jumps)&&Math.abs(aim-p.x)<75)k.add('Space')
   if(next&&next.y>p.y&&p.ground&&Math.abs(aim-p.x)<8&&i%4<2)k.add('KeyS')
   if(next&&next.y>p.y&&!p.ground&&i%4<2)k.add('KeyS')
   if(i%2)k.delete('Space')
   g.update(1/60,k);if(g.status==='lost'&&--cookies>0)g.revive();assert.equal(total(g),9);high=Math.min(high,p.y)
   for(const e of g.enemies)if(!e.hopx&&!e.vy&&e.y===e.home)assert.equal(surfaceBelow(chimney,e.x,e.y).y,e.y,'floating elf '+JSON.stringify({...e,help:!!e.help}))
   for(const it of g.items)assert.equal(surfaceBelow(chimney,it.x,it.base).y,it.base,'floating gift')
  }
  result[g.status]=(result[g.status]||0)+1;hp+=g.hp;time+=g.time
 }
 console.log(N,casual?'casual':'expert','bot runs',result,'average hearts',(hp/N).toFixed(1),'seconds',(time/N).toFixed(0),'highest',Math.round(high))
}
