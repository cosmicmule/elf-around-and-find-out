import assert from 'node:assert/strict'
import {Runner} from '../src/runner.js'
import {parlor} from '../src/levels.js'
import {tactics,cooperate} from '../src/elf-team.js'
for(const [mode,expected] of [['easy',[]],['normal',[4,12,20]],['hard',[2,6,10,14,18,22]]]){
 const times=[]
 const g=new Runner(id=>{if(id==='swarm')times.push(g.time)},parlor,{mode,perks:new Set(),candy:0})
 g.enemies=[180,230,300].map(x=>({...g.enemies[0],x}))
 for(let i=0;i<24*60;i++){
  g.time=i/60;tactics(g,1/60)
  assert.ok(g.enemies.filter(e=>e.rushAt).length<=2)
 }
 assert.deepEqual(times,expected)
 if(!times.length)continue
 g.time=30;tactics(g,1/60)
 const [a,b]=g.enemies
 assert.ok(a.rushAt&&b.rushAt)
 cooperate(g,a,.1);assert.equal(a.x,180)
 g.time+=1;tactics(g,1/60);cooperate(g,a,.1);assert.ok(a.x<180)
 g.wrap(a,0);tactics(g,1/60);assert.ok(!a.rushAt)
 g.ambush={};tactics(g,1/60);assert.ok(!b.rushAt)
}
console.log('Rush cadence, cap, warning, movement and cancellation passed')
