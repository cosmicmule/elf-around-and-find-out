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

for(const weapon of ['bow','snow']){
 for(const response of ['still','dodge','block','tie']){
  const g=new Runner(()=>{},parlor)
  const elf=g.enemies.find(e=>e.weapon===weapon)
  g.enemies=[elf]
  Object.assign(elf,{x:220,y:244,home:244,speed:0,left:10,right:320})
  g.throwDelay=0
  const play=(frames,...keys)=>{while(frames--)g.update(1/60,new Set(keys))}
  play(42)
  assert.ok(elf.wind>0&&!g.baubles.length)
  if(response==='tie')g.wrap(elf,0)
  play(12)
  if(response==='tie'){assert.equal(g.baubles.length,0);continue}
  const b=g.baubles[0]
  assert.equal(b.kind,weapon)
  if(response==='block'){
   g.shots.push({x:b.x,y:b.y,vx:0,vy:0,age:0,trail:[]})
   play(1);assert.equal(g.baubles.length,0)
  }
  if(response==='dodge'){
   if(weapon==='bow'){play(20);play(40,'Space')}
   else play(40,'KeyD')
  }
  play(80)
  assert.equal(g.hp,g.max-(response==='still'?1:0),weapon+' '+response)
 }
}
console.log('Archers and pitchers: warnings, hits, dodges, blocks and interruptions passed')
