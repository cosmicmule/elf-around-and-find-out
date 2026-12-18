// Everything Mrs. Claus sells wears out after 30 seconds, used or not.
import assert from 'node:assert/strict'
import {Runner,ITEM_TIME} from '../src/runner.js'
import {goods} from '../src/shop.js'
assert.equal(ITEM_TIME,30)
for(const id of Object.keys(goods).filter(id=>id!=='cookie')){
 const gone=[],gear={candy:0,perks:new Set()},g=new Runner((s,e)=>{if(s==='expired')gone.push(e)},undefined,gear)
 g.enemies=[];g.panics=0;const max=g.max
 gear.perks.add(id);if(id==='heart')g.hp=++g.max
 const run=s=>{for(let i=0;i<s*20;i++){g.enemies=[];g.hit=1;g.update(.05,new Set())}}
 run(29.5);assert.ok(gear.perks.has(id),id+' still works')
 run(1);assert.ok(!gear.perks.has(id),id+' is gone');assert.deepEqual(gone,[id])
 assert.equal(g.max,max);assert.ok(g.hp<=max);assert.equal(g.jumps,2)
}
console.log('Every shop item wears out after 30 seconds')
