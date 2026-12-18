// The sleeping children: noise wakes them, standing still is safe, moving costs a heart, and the wardrobes need a bed.
import assert from 'node:assert/strict'
import {Runner} from '../src/runner.js'
import {bedroom} from '../src/levels.js'
const fresh=()=>{const g=new Runner(()=>{},bedroom);g.enemies=[];g.traps=[];g.level={...g.level,drops:[],rallies:[]};return g}
const run=(g,s,...k)=>{for(let i=0;i<s*60;i++)g.update(1/60,new Set(k))}
for(const still of [true,false]){
 const g=fresh();Object.assign(g.player,{x:600,y:244});g.sleep.noise=1;run(g,.1);assert.ok(g.sleep.warn>0,'a child stirs')
 run(g,1.2);assert.ok(g.sleep.look>0,'and looks');const hp=g.hp;run(g,still?2.2:.4,...(still?[]:['KeyD']))
 assert.equal(g.hp,still?hp:hp-1);assert.equal(g.sleep.look,0);assert.ok(g.sleep.noise<.01)
}
{ // Elves hold still while a child looks, and cannot hurt Santa.
 const g=new Runner(()=>{},bedroom);Object.assign(g.player,{x:g.enemies[1].x,y:244});g.sleep.look=1.5;g.sleep.kid=bedroom.beds[0]
 const at=g.enemies.map(e=>e.x),hp=g.hp;run(g,1);assert.deepEqual(g.enemies.map(e=>e.x),at);assert.equal(g.hp,hp)
}
{ // A quick burst of ribbons is fine. Half a minute of it is not.
 const g=fresh();Object.assign(g.player,{x:600,y:244});run(g,5,'ArrowRight');assert.ok(g.sleep.noise<.5&&!g.sleep.woken);run(g,25,'ArrowRight');assert.ok(g.sleep.woken)
}
for(const w of bedroom.toys().filter(t=>t.skin==='wardrobe')){ // Two jumps from the floor are not enough. One bounce is.
 const best=(x,y,keys)=>{const g=fresh();Object.assign(g.player,{x,y,vy:0});let top=999;for(let i=0;i<240;i++){g.sleep.noise=0;g.update(1/60,new Set(keys(i,g)));top=Math.min(top,g.player.y)}return top}
 const floor=best(w.x-60,244,(i)=>i%40<4?['KeyW']:[]),bed=bedroom.beds.filter(b=>b.x<w.x).pop()
 assert.ok(floor>244-w.height,'floor jump reaches '+floor);assert.ok(best(bed.x+80,120,()=>['KeyW'])<244-w.height,'bed bounce clears it')
}
console.log('Sleeping children, statues and bed bounces passed')
