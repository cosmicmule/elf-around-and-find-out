import {Runner} from '../src/runner.js'
import assert from 'node:assert/strict'
function setup(){
 const g=new Runner()
 g.enemies=[100,200,300].map(x=>({...g.enemies[0],x,left:20,right:430}))
 g.player.x=400;g.nextRush=20;g.throwDelay=20
 return g
}
function step(g,n){while(n--)g.update(1/60,new Set())}
for(const cancel of [true,false]){
 const g=setup(),[a,b]=g.enemies
 g.enemies.pop();a.stun=4;step(g,70)
 assert.equal(b.help,a)
 if(cancel)b.stun=4
 step(g,70)
 assert.equal(a.stun>0,cancel)
}
const g=setup()
g.player.x=200;g.enemies.splice(1,1);g.nextRush=0
step(g,60)
assert.ok(g.enemies[0].x>100&&g.enemies[1].x<300)
console.log('Rescue, interruption and two-sided rush passed')
