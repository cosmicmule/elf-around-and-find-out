import assert from 'node:assert/strict'
import {Runner} from '../src/runner.js'
import {Shop,stock} from '../src/shop.js'
import {parlor,kitchen,chimney} from '../src/levels.js'
const gear=mode=>({mode,candy:30,perks:new Set()})
for(const l of [parlor,kitchen,chimney]){
 let enemies=0,hazards=0
 for(const mode of ['easy','normal','hard']){
  const g=new Runner(undefined,l,gear(mode))
  const count=g.toys.length+g.traps.length+g.level.drops.length
  assert.ok(g.enemies.length>enemies&&count>hazards)
  enemies=g.enemies.length;hazards=count
  console.log(l.id,mode,enemies,hazards)
  for(const e of g.enemies)if(e.home!==e.y)console.log('settling',e.x,e.y,e.home)
  for(const a of g.level.ambushes||[])assert.ok(a.waves.flat().length<=2)
 }
}
const step=(g,...keys)=>g.update(1/60,new Set(keys))
for(const [index,id] of ['fan','magnet','boots'].entries()){
 const bag=gear('normal'),shop=new Shop(bag,stock(bag,3))
 shop.x=174+index*84;step(shop)
 assert.equal(step(shop,'KeyE'),id);assert.equal(bag.candy,0)
 assert.equal(stock(bag,3)[index],null)
 const g=new Runner(undefined,parlor,bag)
 if(id==='fan'){
  step(g,'ArrowRight');assert.equal(g.shots.length,3)
  assert.equal(new Set(g.shots.map(s=>s.vy)).size,3)
 }
 if(id==='boots'){
  for(let i=2;i>=0;i--){step(g,'Space');assert.equal(g.player.jumps,i);step(g)}
 }
 if(id==='magnet'){
  const e=g.enemies[0];e.x=g.player.x+105;e.carrying=true;g.carried--
  g.wrap(e,0);step(g);assert.equal(g.bagged,1);assert.equal(g.carried,9)
 }
}
console.log('Shop purchases and effects passed')
