import {Runner} from '../src/runner.js'
import {parlor} from "../src/levels.js"
import assert from 'node:assert/strict'
const game=new Runner(()=>{},{...parlor,boss:null})
game.enemies=[game.enemies[0]]
const e=game.enemies[0]
e.speed=0
const step=(n,...keys)=>{while(n--)game.update(1/60,new Set(keys))}
step(160)
assert.ok(e.wind>0)
e.stun=1
step(50)
assert.equal(game.baubles.length,0)
while(!game.baubles.length&&game.time<9)step(1)
assert.equal(game.baubles.length,1)
step(70)
assert.equal(game.hp,game.max-1)
game.enemies=[]
game.player.x=540
step(30,'KeyD')
assert.equal(game.player.x,570)
step(50,'KeyD','Space')
assert.ok(game.player.x>630)
console.log('Windup cancellation, bauble impact and toy jump passed')
