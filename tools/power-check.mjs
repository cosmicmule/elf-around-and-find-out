import assert from 'node:assert/strict'
import {Runner} from '../src/runner.js'
import {Shop,stock,spots,goods} from '../src/shop.js'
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
 const slot=stock(bag,3).indexOf(id);shop.x=spots[slot];step(shop)
 assert.equal(step(shop,'KeyE'),id);assert.equal(bag.candy,0)
 assert.equal(stock(bag,3)[slot],null)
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

{ // The boomerang: Q swaps to it, it ties elves going out and coming back, returns, and hits a boss once per leg.
 const bag=gear('normal');bag.candy=45;const shop=new Shop(bag,stock(bag,3))
 shop.x=spots[1];step(shop);assert.equal(step(shop,'KeyE'),'boomerang');assert.equal(bag.candy,0)
 const g=new Runner(undefined,{...parlor,boss:null},bag);g.toys=[];g.traps=[];g.throwDelay=99
 const base=g.enemies[0];g.enemies=[[160],[200]].map(([x])=>({...base,x,y:244,home:244,left:20,right:600,speed:0,weapon:null,cool:9}))
 g.player.x=100;step(g,'KeyQ');assert.equal(bag.weapon,'boomerang');step(g)
 step(g,'ArrowRight');assert.equal(g.booms.length,1);assert.equal(g.shots.length,0)
 for(let i=0;i<20;i++)step(g,'ArrowRight');assert.equal(g.booms.length,1,'only one in the air')
 assert.ok(g.enemies.every(e=>e.stun>0),'both tied on the way out')
 let t=0;while(g.booms.length&&t<4){step(g);t+=1/60}
 assert.equal(g.booms.length,0,'comes back');assert.ok(t<2.4,'back in '+t.toFixed(2))
 step(g,'KeyQ');assert.equal(bag.weapon,'ribbon');step(g);step(g,'ArrowRight');assert.ok(g.shots.length>0)
 console.log('Boomerang: swap, double tie, return and ribbon swap back passed')
}

for(const [weapon,level] of [['snowball',kitchen],['gumdrop',chimney]]){ // Each room's shop sells its own weapon.
 const bag=gear('normal');bag.candy=45;const items=stock(bag,3,level.weapon)
 assert.equal(items[1],weapon);assert.equal(items.length,7)
 const shop=new Shop(bag,items);shop.x=spots[1];step(shop);assert.equal(step(shop,'KeyE'),weapon)
 const g=new Runner(undefined,{...parlor,boss:null},bag);g.toys=[];g.traps=[];g.throwDelay=99
 const base=g.enemies[0];g.enemies=[150,168,260].map(x=>({...base,x,y:244,home:244,left:20,right:600,speed:0,weapon:null,cool:9,vy:0}))
 g.player.x=100;step(g,'KeyQ');assert.equal(bag.weapon,weapon);step(g)
 // Aim down-right so the shot lands near the first two elves.
 for(let i=0;i<(weapon==='snowball'?1:1);i++)step(g,'ArrowRight')
 let t=0;while(g.booms.length&&t<4){step(g);t+=1/60}
 const tied=g.enemies.filter(e=>e.stun>0).length
 if(weapon==='snowball')assert.ok(tied>=2,'snowball froze '+tied)
 else assert.equal(tied,3,'gumdrop tied '+tied)
 console.log(weapon,'tied',tied,'elves in one shot')
}
console.log('Snowball launcher and gumdrop popper passed')
{ // A bought weapon wears out after 30 seconds of holding it and Santa goes back to ribbons.
 const bag=gear('normal');bag.perks.add('gumdrop');bag.weapon='gumdrop'
 const g=new Runner(undefined,{...parlor,boss:null},bag);g.enemies=[];g.toys=[];g.traps=[];let n=0
 while(bag.perks.has('gumdrop')&&n<200*60){g.hp=g.max;g.hit=1;g.update(1/60,new Set());n++}
 assert.ok(Math.abs(n/60-30)<.5,'wore out after '+(n/60).toFixed(1)+' s');assert.equal(bag.weapon,'ribbon')
 assert.equal(stock(bag,3,'gumdrop')[1],'gumdrop','can be bought again')
 console.log('Weapons wear out after 30 seconds')
}
