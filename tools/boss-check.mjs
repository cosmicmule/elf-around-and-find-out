// Fights each boss with simple players and checks gates, revives, shops and Kevin's chants.
import {Runner} from '../src/runner.js'
import {parlor,kitchen,chimney} from '../src/levels.js'
import {open} from '../src/boss.js'
import {Shop,stock} from '../src/shop.js'
import assert from 'node:assert/strict'
const step=(g,n,...k)=>{while(n--)g.update(1/60,new Set(k))}
function arena(level,log=[],gear){
 const g=new Runner((id,e)=>log.push([id,e]),level,gear)
 g.enemies=[];g.toys=[];g.carried=0;g.delivered=9;g.ready=true
 Object.assign(g.player,level.tall?{x:150,y:level.arena.y}:{x:level.arena.x+40,y:244})
 step(g,2);assert.ok(g.fight,'fight starts');return g
}
// Nimble sees trouble coming. Clumsy reacts late and keeps firing.
function fight(level,clumsy){
 const g=arena(level),a=level.arena;let held=new Set(),next=0,time=0
 while(g.status==='play'&&time<150){
  if(time>=next){
   next=time+(clumsy?.12+Math.random()*.25:.03+Math.random()*.06);held=new Set()
   const b=g.fight,p=g.player,d=b.x-p.x,side=Math.sign(d)||1
   if(b.tied){held.add(d>0?'KeyD':'KeyA');if(Math.abs(d)<40){held.clear();held.add('KeyE')}}
   else{
    const reach=clumsy?42:62
    const low=g.bolts.some(o=>Math.abs(o.x-p.x)<reach&&(o.x-p.x)*o.vx<0&&o.y>p.y-40)||['slide','dive'].includes(b.state)&&Math.abs(d)<(clumsy?85:115)&&b.y>p.y-60
    if(low&&p.ground)held.add('Space')
    if(low&&!p.ground&&p.vy>-40&&p.jumps)held.add('Space')
    const away=b.state==='slide'?0:120
    if(Math.abs(d)<away)held.add(p.x<a.x+60?'KeyD':p.x>a.x+a.w-60?'KeyA':d>0?'KeyA':'KeyD')
    else if(Math.abs(d)>210)held.add(d>0?'KeyD':'KeyA')
    if(open(b)||clumsy){
     const up=b.y-b.h/2-(p.y-19)
     if(Math.abs(d)>Math.abs(up)*.45)held.add(d>0?'ArrowRight':'ArrowLeft')
     if(Math.abs(up)>Math.abs(d)*.45)held.add(up<0?'ArrowUp':'ArrowDown')
    }
   }
  }
  g.update(1/60,held);time+=1/60
 }
 return {status:g.status,hp:g.hp,time,left:g.fight.max-g.fight.wrapped}
}
for(const level of [parlor,kitchen,chimney]){
 { // Armour holds during the entrance.
  const g=arena(level);const b=g.fight
  g.shots.push({x:b.x,y:b.y-20,vx:0,vy:0,color:0,trail:[],age:0});step(g,1);assert.equal(b.wrapped,0)
 }
 { // Losing restarts the fight at the gate with every delivery kept.
  const g=arena(level);g.fight.wrapped=5;g.hp=0;g.status='lost';g.revive()
  assert.equal(g.status,'play');assert.equal(g.hp,5);assert.equal(g.fight.wrapped,0);assert.equal(g.delivered,9)
  assert.ok(g.player.x>=level.arena.x-5&&g.player.y===level.arena.y)
 }
 { // E near the tied boss wins and pays out.
  const g=arena(level);g.fight.tied=true;g.fight.x=g.player.x+20;g.fight.y=level.arena.y;step(g,2,'KeyE')
  assert.equal(g.status,'won');assert.equal(g.gear.candy,10)
 }
 for(const clumsy of [false,true]){
  const runs=Array.from({length:40},()=>fight(level,clumsy)),won=runs.filter(r=>r.status==='won'),mean=k=>(runs.reduce((n,r)=>n+r[k],0)/runs.length).toFixed(1)
  console.log(level.boss,clumsy?'clumsy':'nimble','won',won.length,'of 40, hearts',mean('hp'),'seconds',mean('time'),'wraps left',mean('left'))
 }
}
for(const level of [parlor,kitchen]){ // In a journey the next room opens and the win waits for the exit.
 const log=[],g=arena(level,log);g.linked=true;g.fight.tied=true;g.fight.x=g.player.x+20;g.fight.y=244;step(g,2,'KeyE')
 assert.equal(g.status,'play');assert.ok(g.cleared&&!g.fight);assert.equal(g.gear.candy,10)
 step(g,30,'KeyA');assert.ok(g.player.x>=level.arena.x+20&&!g.fight,'boss stays gone')
 step(g,600,'KeyD');assert.equal(g.status,'won');assert.equal(log.filter(([id])=>id==='cleared').length,1)
}
{ // The gate stays shut until the level is finished.
 const g=new Runner(()=>{},parlor);g.enemies=[];g.toys=[];g.player.x=2370;step(g,60,'KeyD')
 assert.ok(g.player.x<2400&&!g.fight);g.ready=true;step(g,60,'KeyD');assert.ok(g.fight)
}
{ // A finished tree becomes the place Santa returns to.
 const g=new Runner(()=>{},parlor);g.enemies=[];g.toys=[];const t=g.trees[0]
 Object.assign(g.player,{x:t.x,y:t.y});step(g,3,'KeyE');g.player.x=1500;g.status='lost';g.revive();assert.equal(g.player.x,t.x)
}
for(const level of [parlor,kitchen,chimney]){ // Shop doors and secret cookies are reachable places.
 const log=[],g=new Runner(id=>log.push(id),level);g.enemies=[];g.toys=[]
 Object.assign(g.player,level.shop);step(g,2);assert.ok(g.player.ground,'shop on a floor '+level.id);step(g,2,'KeyE');assert.ok(log.includes('shop'))
 Object.assign(g.player,level.cookie,{vy:0});step(g,2);assert.ok(log.includes('life'));step(g,30);assert.equal(log.filter(x=>x==='life').length,1)
}
{ // Candy is spent once for each upgrade.
 const gear={candy:100,perks:new Set()},shop=new Shop(gear,stock(gear,3));let got=null
 for(let i=0;i<40;i++)shop.update(1/60,new Set(['KeyD']))
 for(let i=0;i<900&&!got;i++)got=shop.update(1/60,new Set(i%4<2?['KeyD']:['KeyD','KeyE']))
 assert.ok(got,'bought something');console.log('shop sold',got,'candy left',gear.candy);assert.ok(gear.candy<100)
}
for(const level of [parlor,kitchen,chimney]){ // Kevin leads every chant but is never in the level as a catchable elf.
 const log=[],g=new Runner(id=>log.push(id),level)
 assert.ok(g.enemies.every(e=>e.voice!==0))
 for(const r of level.rallies.filter(r=>!r.boss)){Object.assign(g.player,{x:Math.max(45,Math.min(level.width-45,r.x)),y:r.y+60,vy:0});for(let i=0;i<900;i++){g.hp=5;g.hit=1;step(g,1)}}
 assert.ok(log.filter(x=>x==='megaphone').length>=2,level.id);assert.ok(log.filter(x=>x==='chant').length>=4)
}
console.log('Gate, revive, checkpoint, shop, cookie and Kevin checks passed')
