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
{ // Ornament bombs land, fizz, then burst. Leaving the ring or tying the bomb avoids the blast, and elves nearby get dazed.
 const {BOMB}=await import('../src/hazards.js')
 for(const response of ['stay','leave','defuse','elf']){
  const g=new Runner(()=>{},{...parlor,boss:null})
  g.enemies=[];g.toys=[];g.traps=[];g.player.x=300;g.hit=0
  const play=(n,...keys)=>{while(n--)g.update(1/60,new Set(keys))}
  g.baubles.push({x:325,y:200,vx:0,vy:0,gravity:396,tint:0,age:0,floor:244})
  play(34);const b=g.baubles[0];assert.ok(b&&b.lit>0,'lands and lights')
  if(response==='elf'){const e={voice:2,x:315,y:244,home:244,dx:-1,stun:0,carrying:false,left:250,right:350,vy:0,speed:0};g.enemies=[e];g.player.x=60}
  if(response==='leave')play(30,'KeyA')
  if(response==='defuse')g.shots.push({x:b.x,y:b.y,vx:0,vy:0,age:0,trail:[],color:0})
  play(90)
  assert.equal(g.baubles.length,0)
  if(response==='stay')assert.equal(g.hp,g.max-1)
  if(response==='leave'||response==='defuse')assert.equal(g.hp,g.max)
  if(response==='elf'){assert.equal(g.hp,g.max);assert.equal(g.enemies[0].stun,0,'no ribbon from a bomb');assert.ok(g.enemies[0].daze>0,'dizzy');play(90);assert.ok(g.enemies[0].daze<=0,'shakes it off')}
  assert.ok(BOMB.radius>20)
 }
 console.log('Ornament bombs: fuse, blast, escape, defuse and dazed elves passed')
}
