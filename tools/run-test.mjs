import {Runner} from '../src/runner.js'
import {parlor} from "../src/levels.js"
import assert from 'node:assert/strict'
for(let round=0;round<10;round++){
 const game=new Runner(()=>{},{...parlor,boss:null})
 for(let i=0;i<3600&&game.status==='play';i++){
  const k=new Set(['KeyE'])
  const p=game.player,t=game.items[0]||game.enemies.find(e=>e.carrying)||game.trees.find(t=>t.count<3)
  const dir=t.x>=p.x?1:-1
  k.add(dir===1?'ArrowRight':'ArrowLeft')
  if(Math.abs(t.x-p.x)>3)k.add(dir===1?'KeyD':'KeyA')
  if(p.ground&&p.y<244&&p.y<t.y-37)k.add('KeyS')
  if(p.ground&&game.toys.some(o=>o.kind==="blocks"&&(o.x-p.x)*dir>=29&&(o.x-p.x)*dir<65))k.add("Space")
  if(Math.abs(p.x-t.x)<15&&p.y>t.y+37&&(p.ground||p.vy>0&&p.jumps))k.add('Space')
  game.update(1/60,k)
  assert.equal(game.carried+game.delivered+game.items.length+game.enemies.filter(e=>e.carrying).length,9)
 }
 console.log(game.status,game.delivered,game.bagged,game.hp)
}
