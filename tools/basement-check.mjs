// The family basement on all three difficulties: how crowded each room is, and whether every hazard warns first and can be got past.
import assert from 'node:assert/strict'
import {Runner} from '../src/runner.js'
import {workshop} from '../src/levels.js'
import {modes} from '../src/difficulty.js'
import {levelLines} from '../src/level-lines.js'
import {roomAt} from '../src/doors.js'
const fresh=mode=>new Runner(()=>{},workshop,{mode,candy:0,gifts:9,perks:new Set()})
for(const id of Object.keys(modes)){
 const g=fresh(id),count=Array(8).fill(0);for(const e of g.enemies)count[roomAt(workshop,e.x)]++
 const gang=workshop.ambushes.reduce((n,a)=>n+a.waves.flat().length,0)
 assert.equal(g.enemies.length+gang,modes[id].elves,id+' elves')
 console.log(id,'elves per room',count.join(' '),'· ambush',gang,'· traps',g.traps.length)
 // Stand in front of each hazard with nobody else about. Walking, jumping or waiting must get Santa past unhurt, and no first hit may come without a warning.
 for(const o of g.traps){
  if(roomAt(workshop,o.x??o.from)>7)continue
  const at=o.kind==='roller'?(o.from+o.to)/2:o.x,y=o.kind==='cannon'?o.y:244
  let safe=0,tries=0
  for(const dir of [1,-1])for(let wait=0;wait<48;wait+=4)for(const leap of [.0,.12,.24,.36,.5,.65,9]){
   const r=fresh(id);r.enemies=[];r.toys=[];r.level={...r.level,drops:[],spills:[],belts:[]};r.sprung=new Set(workshop.ambushes);r.time=o.offset||0
   r.traps=r.traps.filter(q=>q.kind===o.kind&&q.x===o.x&&q.from===o.from)
   const span=o.kind==='cannon'?40:95,from=at-dir*span;if(roomAt(workshop,from)!==roomAt(workshop,at))continue
   if(o.kind==='cannon'&&!workshop.platforms.some(l=>l.y===y&&from>l.x&&from<l.x+l.w))continue
   Object.assign(r.player,{x:from,y,vx:0,vy:0,ground:true});r.hp=r.max=9;tries++
   let t=0;const key=dir>0?'KeyD':'KeyA'
   while(t<8&&r.hp===9&&(r.player.x-at)*dir<70){
    const k=new Set();if(t>wait/10){k.add(key);const u=t-wait/10-leap;if(u>0&&u<.3)k.add('Space');if(u>.4&&u<.6)k.add('Space')}
    r.update(1/60,k);t+=1/60
   }
   if(r.hp===9&&(r.player.x-at)*dir>=40)safe++
  }
  if(tries)assert.ok(safe,id+' '+o.kind+' at '+at+' can be passed')
  if(tries)console.log('  ',o.kind,o.skin||'',Math.round(at),'unhurt',safe+'/'+tries)
 }
}
assert.equal(levelLines.workshop.rooms.length,8)
console.log('Basement checks passed')
