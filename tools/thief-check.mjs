// Thieves run to a hatch and the present is gone, unless Santa ties them first (Manny, 2026-12-19).
import {Runner} from '../src/runner.js'
import {surfaceBelow,walls} from '../src/surfaces.js'
import * as levels from '../src/levels.js'
import assert from 'node:assert/strict'
const total=g=>g.carried+g.lost+g.items.length+g.enemies.filter(e=>e.carrying).length
for(const id of ['cellar','workshop','parlor','kitchen','stairs','bedroom','attic','chimney'])for(const mode of ['easy','normal','hard']){
 const level=levels[id],times=[];let tries=0,stuck=0
 const all=new Runner(()=>{},{...level,boss:null},{mode,candy:0,perks:new Set()}).enemies
 for(const from of all.filter((e,i)=>i%Math.ceil(all.length/24)===0)){
  const g=new Runner(()=>{},{...level,boss:null,ambushes:[],rallies:[],flood:null,beds:null},{mode,candy:0,perks:new Set()})
  const e={...from,stun:0,carrying:true,weapon:null};g.enemies=[e];g.carried--;g.traps=[];g.toys=[];g.panics=0
  const [l,r]=walls(level,e.x);let gone=0
  g.event=s=>{if(s==='gone')gone=g.time}
  tries++
  for(let i=0;i<1500&&!gone;i++){
   Object.assign(g.player,{x:level.rooms?l+200:Math.max(20,e.x-110),y:level.tall?Math.max(Math.min(e.y-70,200),level.arena.y+(level.down?-400:120)):Math.min(e.y-70,200),vy:0});g.hit=9;g.hp=9;g.update(1/60,new Set())
   assert.equal(total(g),9,id);assert.ok(e.x>l-12&&e.x<r+12,id+' left the room')
  }
  if(!gone){stuck++;if(process.env.SHOW)console.log('  stuck',id,e.x|0,e.y|0,e.home|0,e.l,g.status,!!e.out,e.carrying,e.flight&&'flight',surfaceBelow(level,e.x,e.y));continue}
  times.push(gone);assert.equal(g.lost,1);assert.ok(!e.carrying&&!e.out)
  const s=surfaceBelow(level,e.x,e.y);assert.ok(Math.abs(s.y-e.y)<3,id+' stands on nothing')
 }
 times.sort((a,b)=>a-b)
 console.log(id,mode,'thieves',tries,'never got away',stuck,'seconds',times[0]?.toFixed(1),times[times.length>>1]?.toFixed(1),times.at(-1)?.toFixed(1))
 assert.ok(times.length>=tries*.7,id);assert.ok(times[0]>3,id+' too quick')
}
{ // Tying the thief gets it back.
 const g=new Runner(()=>{},{...levels.parlor,boss:null,ambushes:[],rallies:[]},{mode:'normal',candy:0,perks:new Set()});g.panics=0;g.enemies.splice(1);const e=g.enemies[0];e.carrying=true;g.carried--;g.player.x=2500
 for(let i=0;i<150;i++)g.update(1/60,new Set());assert.ok(e.out);g.wrap(e,0);assert.ok(!e.out&&!e.carrying&&g.items.length===0&&g.carried===9&&g.missing()===0&&g.lost===0)
 g.wrap(e,0);assert.equal(g.carried,9)
}
{ // The last gift can be rescued until the thief escapes.
 const g=new Runner(()=>{},{...levels.parlor,boss:null,ambushes:[],rallies:[]},{mode:'normal',gifts:1,candy:0,perks:new Set()});g.panics=0;g.enemies.splice(1);const e=g.enemies[0];e.carrying=true;g.carried--;g.player.x=2500
 for(let i=0;i<200;i++){g.hit=9;g.update(1/60,new Set())}assert.equal(g.status,'play')
 for(let i=0;i<1200&&g.status==='play';i++){g.hit=9;g.update(1/60,new Set())}assert.ok(g.empty&&g.status==='lost'&&g.lost===1)
}
{ // A held gift cannot be bought. Only escaped gifts qualify, once per room.
 const g=new Runner(()=>{},levels.parlor,{mode:'normal',candy:300,perks:new Set()})
 const e=g.enemies[0];e.carrying=true;g.carried--
 g.winBack();assert.equal(g.carried,8);assert.ok(!g.restored)
 e.carrying=false;g.lost++;g.carried--;g.lost++
 g.winBack();g.winBack();assert.equal(g.carried,8);assert.equal(g.lost,1);assert.equal(total(g),9)
}
console.log('Thief checks passed')
