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
 step(g,140)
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
 assert.deepEqual(Object.keys(heard).sort(),[...yells].sort());assert.ok(quiet>440&&quiet<560)
}
for(const yell of yells){ // Any tied elf gets one rescuer of any kind, whatever it yells. Manny asked for this on 2026-12-18.
 const g=new Runner(()=>{},{...kitchen,boss:null}),base=g.enemies[0];g.panics=0;g.toys=[];g.player.x=1800;g.throwDelay=99
 g.enemies=[[2,600],[5,760],[6,480],[1,860]].map(([voice,x])=>({...base,voice,x,y:244,home:244,left:20,right:1900,speed:0,cool:9,hop:99}))
 const e=g.enemies[0];g.wrap(e,0);e.panic=yell;step(g,30)
 assert.equal(g.enemies.filter(h=>h.help===e).length,1);step(g,200);assert.equal(e.stun,0)
}
console.log('Panic, rescue, interruption and independent patrols passed')
{ // Untying is quicker on Hard than on Easy, and elves hop more ribbons on Hard.
 const untie=mode=>{const g=new Runner(()=>{},{...parlor,boss:null},{mode,candy:0,perks:new Set()});const base=g.enemies[0]
  g.enemies=[150,180].map(x=>({...base,x,y:244,home:244,left:20,right:430,speed:0}));g.player.x=420;g.throwDelay=99;g.toys=[];g.traps=[];g.panics=0
  const [a]=g.enemies;g.wrap(a,0);let t=0;while(a.stun>0&&t<5){step(g,1);t+=1/60};return t}
 const easy=untie('easy'),hard=untie('hard');assert.ok(hard<easy,'hard '+hard+' easy '+easy)
 const hops=mode=>{let n=0;for(let i=0;i<200;i++){const g=new Runner(()=>{},{...parlor,boss:null},{mode,candy:0,perks:new Set()});const e={...g.enemies[0],x:300,y:244,home:244,left:20,right:430,speed:0,vy:0}
  g.enemies=[e];g.player.x=240;g.throwDelay=99;g.toys=[];g.traps=[];g.shots.push({x:250,y:225,vx:266,vy:0,color:0,trail:[],age:0});step(g,1);n+=e.vy<0}return n}
 const he=hops('easy'),hh=hops('hard');assert.ok(hh>he&&hh>20,'hops easy '+he+' hard '+hh)
 console.log('Untie time and ribbon hops scale with difficulty: untie',easy.toFixed(1),'s on Easy,',hard.toFixed(1),'s on Hard; hops of 200:',he,'and',hh)
}

// "Surround him!" drops elves in on both sides of Santa, in every room and on every difficulty.
{
 const levels=await import('../src/levels.js'),{surround}=await import('../src/elf-team.js'),{modes}=await import('../src/difficulty.js')
 for(const id of ['cellar','workshop','parlor','kitchen','stairs','bathroom','bedroom','attic','chimney'])for(const m of ['easy','normal','hard']){
  let calls=0,none=0,both=0
  const level=levels[id]
  for(const k of [level.start||{x:400,y:244},...level.checks.filter(k=>!k.sky)])for(const off of [-90,0,90]){
   const g=new Runner(()=>{},level,{gifts:9,candy:0,perks:new Set(),mode:modes[m]});g.enemies=[];Object.assign(g.player,{x:Math.max(60,Math.min(level.width-60,k.x+off)),y:k.y})
   const n=surround(g),new_=g.enemies.slice();calls++;if(!n)none++
   assert.ok(n<=(m==='hard'?3:2));assert.equal(n,new_.length)
   if(new_.some(e=>e.x<g.player.x)&&new_.some(e=>e.x>g.player.x))both++
   for(const e of new_){assert.ok(Math.abs(e.x-g.player.x)>=60,'never on top of him');assert.ok(e.y<e.home)}
   for(let i=0;i<150;i++){g.hp=5;g.hit=1;g.update(1/60,new Set())}
   for(const e of new_)if(g.enemies.includes(e))assert.ok(Number.isFinite(e.x)&&e.x>0&&e.y<=e.home+1&&e.y>e.home-160,id+' landed '+e.y+' '+e.home)
   assert.equal(g.carried+g.lost+g.items.length+g.enemies.filter(e=>e.carrying).length,9,id+' gifts')
  }
  console.log('surround',id,m,'calls',calls,'both sides',both,'nowhere to land',none)
 }
}
