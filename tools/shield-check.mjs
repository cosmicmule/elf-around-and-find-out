// Peppermint shields stop ribbons from the front and can always be beaten.
import {Runner} from '../src/runner.js'
import * as levels from '../src/levels.js'
import assert from 'node:assert/strict'
const make=(mode,dx)=>{const g=new Runner(()=>{},{...levels.parlor,boss:null,ambushes:[],rallies:[],platforms:[],spills:[],lifts:[],drops:[]},{mode,candy:0,perks:new Set()})
 const e=g.enemies.find(e=>e.shield);g.enemies=[e];g.traps=[];g.toys=[];g.panics=0;Object.assign(e,{x:1100,y:244,home:244,left:900,right:1300,dx,vy:0});Object.assign(g.player,{x:1000,y:244});return [g,e]}
const shoot=(g,e,vx)=>{g.shots=[{x:e.x-Math.sign(vx)*14,y:e.y-15,vx,vy:0,color:0,trail:[],age:0}];g.hit=9;g.update(1/60,new Set())}
for(const mode of ['easy','normal','hard']){
 let [g,e]=make(mode,-1),n=0;while(e.shield&&n<9){shoot(g,e,266);n++;assert.ok(!e.stun)}shoot(g,e,266);assert.ok(e.stun,'breaks');console.log(mode,'breaks after',n)
 ;[g,e]=make(mode,1);shoot(g,e,266);assert.ok(e.stun,'open from behind')
 ;[g,e]=make(mode,-1);g.shots=[{x:e.x,y:e.y-32,vx:0,vy:266,color:0,trail:[],age:0}];g.update(1/60,new Set());assert.ok(e.stun,'open from above')
 ;[g,e]=make(mode,-1);g.player.x=1170;let t=0;g.hit=9;while(e.dx<0&&t<200){g.hit=9;g.update(1/60,new Set());t++}assert.ok(t>25&&t<120,'turns round after a moment');console.log(mode,'turns after',(t/60).toFixed(2))
 for(const id of ['cellar','workshop','parlor','kitchen','stairs','bedroom','attic','chimney']){const g=new Runner(()=>{},levels[id],{mode,candy:0,perks:new Set()});console.log(' ',id,g.enemies.filter(e=>e.shield).length,'of',g.enemies.length)}
}
console.log('Shield checks passed')
