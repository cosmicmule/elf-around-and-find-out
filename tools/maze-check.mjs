// Checks the toy workshop's doors: every door stands on something, pairs lead both ways, trick doors pay, and elves keep to their rooms.
import {Runner} from '../src/runner.js'
import {workshop} from '../src/levels.js'
import {roomAt,ends} from '../src/doors.js'
import {modes} from '../src/difficulty.js'
import assert from 'node:assert/strict'
const step=(g,n,...k)=>{while(n--)g.update(1/60,new Set(k))}
const fresh=mode=>{const g=new Runner(()=>{},workshop,{mode:mode||'normal',candy:0,perks:new Set()});g.toys=[];g.traps=[];return g}
const links=new Map()
for(const d of workshop.doors)for(const e of ends(d)){
 const g=fresh();g.enemies=[];g.stash=[];Object.assign(g.player,{x:e.x,y:e.y-1,vy:0});step(g,12)
 assert.equal(g.player.y,e.y,d.toy+' stands on a floor');assert.equal(g.nearDoor()?.d,d)
 assert.ok(!workshop.doors.some(o=>o!==d&&ends(o).some(q=>q.y===e.y&&Math.abs(q.x-e.x)<45)),d.toy+' has room')
 const from=roomAt(workshop,e.x),hp=g.hp;step(g,1);step(g,1,'KeyE')
 if(d.trick){assert.equal(g.hp,hp-1);assert.equal(g.gear.candy,10);step(g,60);step(g,1,'KeyE');assert.equal(g.gear.candy,10,'pays once');continue}
 const to=e===d?d.to:d;assert.equal(g.player.x,to.x);step(g,20);assert.equal(g.player.y,to.y,d.toy+' lands on a floor')
 links.set(from,(links.get(from)||new Set()).add(roomAt(workshop,to.x)))
}
// Every room can be reached, and every room has a way on to the stage.
const reach=from=>{const seen=new Set([from]),q=[from];while(q.length)for(const n of links.get(q.pop())||[])if(!seen.has(n)){seen.add(n);q.push(n)}return seen}
assert.equal(reach(0).size,9);for(let i=0;i<9;i++)assert.ok(reach(i).has(8),'room '+i+' leads on')
for(const id of Object.keys(modes)){
 const g=fresh(id),home=new Map(g.enemies.map(e=>[e,roomAt(workshop,e.x)]));g.max=g.hp=99
 for(let r=0;r<9;r++){Object.assign(g.player,{x:r*640+320,y:100,vy:0});for(const a of workshop.ambushes)g.sprung.add(a);for(let i=0;i<900;i++){g.hp=99;step(g,1,i%40<20?'KeyD':'KeyA')}}
 for(const e of g.enemies)assert.equal(roomAt(workshop,e.x),home.get(e),id+' elf stays in its room')
 assert.equal(g.carried+g.lost+g.items.length+g.enemies.filter(e=>e.carrying).length,9)
}
console.log('Workshop doors, trick doors, reachability and closed rooms passed')
