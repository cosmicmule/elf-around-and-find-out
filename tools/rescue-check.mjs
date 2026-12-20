// Elves cross the screen and jump between ledges to free a tied friend (Manny, 2026-12-19).
import {Runner} from '../src/runner.js'
import {modes} from '../src/difficulty.js'
import {surfaceBelow,walls} from '../src/surfaces.js'
import * as levels from '../src/levels.js'
import assert from 'node:assert/strict'
const step=(g,n)=>{while(n--)g.update(1/60,new Set())}
function scene(level,mode,at){
 const g=new Runner(()=>{},{...level,boss:null,ambushes:[],rallies:[],flood:null,beds:null},{mode,gifts:9,candy:0,perks:new Set()}),base=g.enemies[0]
 g.panics=0;g.throwDelay=999;g.toys=[];g.traps=[]
 g.enemies=at.map(([x,y])=>{const s=surfaceBelow(level,x,y);return {...base,voice:3,x,y:s.y,home:s.y,flight:s.flight||null,left:s.ground?x-60:s.x+8,right:s.ground?x+60:s.x+s.w-8,speed:0,vy:0,cool:99,hop:99,weapon:null,carrying:false,stun:0,help:null}})
 return g
}
{ // Across the floor, half a screen away and more. Easy elves come from less far.
 const far={}
 for(const m in modes)for(let d=80;d<1300;d+=40){
  const g=scene({...levels.parlor,platforms:[],spills:[],lifts:[],drops:[]},m,[[1000,244],[1000+d,244]]);let free=false
  g.player.x=3500;g.wrap(g.enemies[0],0);g.event=e=>{if(e==='freed')free=true};step(g,600)
  if(free)far[m]=d
 }
 console.log('furthest rescue along the floor',far);assert.ok(far.easy<far.normal&&far.normal>=520&&far.hard>far.normal)
}
// Every level: tie an elf at many places with one friend elsewhere on the screen, and see who gets there.
for(const id of ['cellar','workshop','parlor','kitchen','stairs','bedroom','attic','chimney']){
 const level=levels[id],spots=[]
 for(const l of level.platforms)if(!l.crumble&&!l.down&&!l.bounce&&l.w>40&&l.x<level.width)spots.push([l.x+l.w/2,l.y-1])
 for(const f of level.flights||[])spots.push([(f.l+f.r)/2,surfaceBelow(level,(f.l+f.r)/2,Math.min(f.y1,f.y2)).y])
 for(let x=90;x<level.width;x+=170)if(!level.spills?.some(s=>x>s.x-20&&x<s.x+s.w+20))spots.push([x,243])
 for(let i=spots.length;i--;){const [l,r]=walls(level,spots[i][0]);if(spots[i][0]<l+8||spots[i][0]>r-8)spots.splice(i,1)}
 let tries=0,came=0,up=0,down=0
 for(const a of spots)for(const b of spots){
  const dx=Math.abs(a[0]-b[0]),dy=Math.abs(a[1]-b[1])
  if(a===b||dx>480||dy>200||walls(level,a[0])[0]!==walls(level,b[0])[0])continue
  const g=scene(level,'normal',[a,b]),[t,h]=g.enemies;g.player.x=-500;g.player.y=-5000;g.hit=99;g.hp=99
  Object.defineProperty(g,'status',{value:'play',writable:true})
  g.wrap(t,0);let free=false;g.event=e=>{if(e==='freed')free=true}
  for(let i=0;i<520&&!free;i++){g.player.x=a[0]<300?a[0]+900:a[0]-900;g.player.y=a[1];if(level.rooms){g.player.x=walls(level,a[0])[0]+290;g.player.y=-85} // Only the room Santa is in wakes up.
   g.player.vy=0;g.hit=9;g.hp=9;step(g,1);if(g.status!=='play')g.status='play'
   assert.ok(h.x>=walls(level,b[0])[0]-12&&h.x<=walls(level,b[0])[1]+12,id+' left the room '+[a,b,h.x,h.y,h.home,h.hopx,!!h.help])}
  tries++;if(free){came++;if(b[1]>a[1]+20)up++;if(b[1]<a[1]-20)down++}
  for(let i=0;i<120;i++){g.hit=9;g.hp=9;step(g,1)}
  if(h.y===h.home&&!h.hopx&&!h.stun&&!h.flight){const s=surfaceBelow(level,h.x,h.y);assert.ok(Math.abs(s.y-h.y)<2,id+' stands on nothing at '+h.x+' '+h.y)}
 }
 console.log(id,'pairs on one screen',tries,'freed',came,'by climbing',up,'by dropping',down);assert.ok(came>tries*.4,id);assert.ok(up>0,id)
}
console.log('Rescue checks passed')
