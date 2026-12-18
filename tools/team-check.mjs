import {Runner,yells} from '../src/runner.js'
import {parlor,kitchen} from "../src/levels.js"
import assert from 'node:assert/strict'
function setup(){
 const g=new Runner(()=>{},{...parlor,boss:null})
 g.enemies=[100,200,300].map(x=>({...g.enemies[0],x,left:20,right:430}))
 g.player.x=400;g.throwDelay=20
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
g.player.x=200;g.enemies.splice(1,1)
g.event=id=>assert.notEqual(id,'swarm')
step(g,60)
assert.ok(g.enemies.every(e=>!e.flank))
{ // Only some tied elves panic, with all three yells, and never again while still tied.
 const g=setup(),e=g.enemies[0],heard={};let quiet=0
 for(let i=0;i<600;i++){g.time+=2;e.stun=0;g.wrap(e,0);const was=e.panic;g.wrap(e,0);assert.equal(e.panic,was);was?heard[was]=(heard[was]||0)+1:quiet++}
 assert.deepEqual(Object.keys(heard).sort(),[...yells].sort());assert.ok(quiet>410&&quiet<530)
}
for(const yell of yells){ // Only a cry for help brings every kind of elf running, one at a time.
 const g=new Runner(()=>{},{...kitchen,boss:null}),base=g.enemies[0];g.panics=0;g.toys=[];g.player.x=1800;g.throwDelay=99
 g.enemies=[[2,600],[5,760],[6,480],[1,860]].map(([voice,x])=>({...base,voice,x,y:244,home:244,left:20,right:1900,speed:0,cool:9,hop:99}))
 const e=g.enemies[0];g.wrap(e,0);e.panic=yell;step(g,30)
 assert.equal(g.enemies.filter(h=>h.help===e).length,yell==='HELP ME!'?1:0);step(g,110);assert.equal(e.stun===0,yell==='HELP ME!')
}
console.log('Panic, rescue, interruption and independent patrols passed')
