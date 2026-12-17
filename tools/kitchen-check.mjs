import {Runner} from '../src/runner.js'
import {kitchen,surfaceBelow,icy} from '../src/levels.js'
import assert from 'node:assert/strict'
const none=new Set()
const step=(g,n,...k)=>{const keys=new Set(k);while(n--)g.update(1/60,keys)}
// Builds a quiet kitchen with only the listed [voice, x] elves on the floor.
function scene(x,...cast){
 const log=[],g=new Runner((id,e)=>log.push([id,e]),kitchen)
 const base=g.enemies[0]
 g.enemies=cast.map(([voice,x,y=244])=>({...base,voice,x,y,home:y,left:20,right:1900,speed:0,cool:0}))
 g.panics=0;g.toys=[];g.player.x=x;g.taunted=true;g.throwDelay=0;g.log=log
 return g
}
const total=g=>g.carried+g.lost+g.items.length+g.enemies.filter(e=>e.carrying).length
{ // Icing keeps Santa moving, plain tiles do not.
 const ice=scene(330),dry=scene(170)
 for(const g of [ice,dry])step(g,12,'KeyD')
 const a=ice.player.x,b=dry.player.x
 step(ice,20);step(dry,20)
 assert.ok(ice.player.x>a+3);assert.ok(dry.player.x-b<1)
}
{ // Barry winds up, sprints, then slips on icing.
 const g=scene(1100,[6,1240]);g.hit=0
 step(g,5);assert.ok(g.enemies[0].rev>0)
 g.player.y=100;g.player.x=1800
 step(g,90);assert.ok(g.enemies[0].slip>0)
}
{ // Pip throws most. Squeaks and Noel join in, and the others never do.
 const tosses=voice=>{const g=scene(100,[voice,250]);g.enemies[0].hop=99;g.enemies[0].cool=99;for(let i=0;i<900;i++){g.hp=5;g.player.x=100;g.enemies[0].x=250;step(g,1)}return g.tosses}
 const n=[6,1,2,3,4,5].map(tosses)
 assert.deepEqual([n[0],n[3],n[4]],[0,0,0]);assert.ok(n[2]>0&&n[5]>0);assert.ok(n[1]>n[2]*2&&n[1]>n[5]*2,String(n))
}
{ // Squeaks always lands on a real surface.
 const g=scene(1800,[2,620,187])
 for(let i=0;i<3000;i++){
  step(g,1);const e=g.enemies[0]
  if(!e.hopx&&!e.vy)assert.equal(surfaceBelow(kitchen,e.x,e.y).y,e.y,'floating at '+e.x+','+e.y)
 }
}
{ // Tying Holly during her call cancels the swarm. Leaving her alone sends it.
 for(const cancel of [true,false]){
  const g=scene(700,[3,820],[2,880],[5,600]);step(g,20)
  assert.ok(g.enemies[0].call>0)
  if(cancel)g.wrap(g.enemies[0],0)
  step(g,65)
  assert.equal(g.enemies.some(e=>e.flank),!cancel)
 }
}
{ // Ivy unties friends. Nobody else does.
 for(const voice of [4,2]){
  const g=scene(100,[6,700],[voice,850]);g.wrap(g.enemies[0],0);step(g,150)
  assert.equal(g.enemies[0].stun===0,voice===4)
 }
}
{ // Noel's fake costs one gift, which stays recoverable. A ribbon defuses it.
 const g=scene(100,[5,220]);step(g,2);assert.equal(g.fakes.length,1)
 g.enemies=[];g.fakes[0].age=1;g.player.x=220;step(g,1)
 assert.equal(g.carried,8);assert.equal(total(g),9);assert.equal(g.hp,g.max)
 const h=scene(100,[5,220]);step(h,2);h.enemies=[];step(h,60,'ArrowRight')
 assert.equal(h.fakes.length,0);assert.equal(h.carried,9)
}
{ // Ribbon bowling on the icing.
 const g=scene(60,[0,1100],[2,1170]);g.enemies[1].hop=99;g.wrap(g.enemies[0],0,165);step(g,60)
 assert.ok(g.enemies[1].stun>0);assert.equal(g.strikes,1)
}
{ // A tied elf slides off a shelf and takes its gift to a reachable surface.
 const g=scene(60,[2,280,137]);const e=g.enemies[0];e.hop=99;e.carrying=true;g.carried--
 g.wrap(e,0,165);step(g,90)
 assert.equal(e.y,surfaceBelow(kitchen,e.x,e.y).y);assert.ok(e.y>137);assert.equal(total(g),9)
}
{ // The pot lifts Santa to the shelf above.
 const g=scene(672);g.player.y=187;g.toys=kitchen.toys().filter(t=>t.kind==='kettle')
 let top=187;for(let i=0;i<240;i++){step(g,1);top=Math.min(top,g.player.y)}
 assert.ok(top<100)
}
console.log('Icing, all six jobs, counters, bowling and steam passed')
const N=+process.argv[2]||40
// The second player is slow to react and only fires now and then.
for(const casual of [false,true]){
const result={}
let hp=0,time=0,bag=0,strikes=0
for(let round=0;round<N;round++){
 const g=new Runner(()=>{},{...kitchen,boss:null,traps:[],spills:[],drops:[]});let stuck=0,lastX=0,cookies=3
 for(let i=0;i<21600&&g.status==='play';i++){
  const k=new Set(['KeyE']),p=g.player
  const t=g.items[0]||g.enemies.find(e=>e.carrying)||(g.ambush&&g.enemies.filter(e=>e.gang&&e.y>-20).sort((a,b)=>(b.stun>0)-(a.stun>0)||Math.abs(a.x-g.player.x)-Math.abs(b.x-g.player.x))[0])||{x:kitchen.width-20,y:244}
  const dx=t.x-p.x,dir=dx>=0?1:-1
  const foe=g.enemies.filter(e=>!e.stun&&Math.abs(e.y-p.y)<24&&Math.abs(e.x-p.x)<150).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]
  if(!casual||foe&&i%75<22)k.add((foe?foe.x>p.x:dir===1)?'ArrowRight':'ArrowLeft')
  if(Math.abs(dx)>8&&!(casual&&i%140>95))k.add(dir===1?'KeyD':'KeyA')
  if(p.ground&&p.y<244&&p.y<t.y-30&&Math.abs(dx)<60)k.add('KeyS')
  if(p.ground&&g.toys.some(o=>(o.kind==='blocks')&&(o.x-p.x)*dir>=29&&(o.x-p.x)*dir<65&&p.y>206))k.add('Space')
  if(Math.abs(dx)<70&&p.y>t.y+30&&(p.ground||p.vy>0&&p.jumps))k.add('Space')
  stuck=Math.abs(p.x-lastX)<.1?stuck+1:0;lastX=p.x
  if(stuck>50&&i%9===0)k.add('Space')
  g.update(1/60,k);if(g.status==='lost'&&--cookies>0)g.revive()
  assert.equal(total(g),9)
  for(const x of [...g.items,...g.enemies])assert.ok(Number.isFinite(x.x+x.y))
  for(const it of g.items)assert.equal(surfaceBelow(kitchen,it.x,it.base).y,it.base,'floating gift')
 }
 result[g.status]=(result[g.status]||0)+1;hp+=g.hp;time+=g.time;bag+=g.bagged;strikes+=g.strikes
}
console.log(N,casual?'casual':'expert','bot runs',result,'average hearts',(hp/N).toFixed(1),'seconds',(time/N).toFixed(0),'bagged',(bag/N).toFixed(1),'strikes',(strikes/N).toFixed(1))
}
