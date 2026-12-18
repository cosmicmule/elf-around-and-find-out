// An ambush shuts candy-cane gates on both sides until the whole gang is in the sack.
import {paint} from './route.js'
import {settle} from './jobs.js'
import {floor} from './surfaces.js'
const ink='#1d1022',SPAN=640
export const bounds=a=>[a.x-330,a.x-330+SPAN]
function drop(g,a,voices){
 const [l,r]=bounds(a),p=g.player
 voices.forEach((voice,i)=>{
  // They land on both sides of Santa, never on top of him.
  const side=i%2?1:-1,x=Math.max(l+40,Math.min(r-40,p.x+side*(120+i*38)))
  const e={voice,x,y:floor,home:floor,dx:-side,stun:0,carrying:false,vy:0,speed:(44+Math.random()*16)*g.mode.pace,left:l+24,right:r-24,gang:a}
  if(g.level.jobs){settle(g,e);e.left=Math.max(e.left,l+24);e.right=Math.min(e.right,r-24)}
  e.y=-70-i*46;g.enemies.push(e)
 })
}
export function ambushes(g){
 const p=g.player
 if(!g.ambush){
  const a=g.level.ambushes?.find(a=>!g.sprung.has(a)&&p.x>a.x&&p.x<a.x+200)
  if(!a||g.fight)return
  g.sprung.add(a);g.ambush=a;g.wave=0;g.event('ambush',a);drop(g,a,a.waves[0]);return
 }
 const a=g.ambush,[l,r]=bounds(a),left=g.enemies.filter(e=>e.gang===a)
 for(const e of left)e.x=Math.max(l+18,Math.min(r-18,e.x))
 g.gang=left.length
 // The next wave arrives when all elves are bagged.
 if(g.wave<a.waves.length-1-(g.mode.short&&a.waves.length>1?1:0)&&!left.length){drop(g,a,a.waves[++g.wave]);g.event('wave',a);return}
 if(!left.length){g.ambush=null;g.hp=Math.min(g.max,g.hp+1);g.event('clear',a)}
}
// Losing a cookie in the middle of an ambush resets it and hands back what the gang took.
export function callOff(g){
 const a=g.ambush
 if(!a)return
 g.carried+=g.enemies.filter(e=>e.gang===a&&e.carrying).length
 g.enemies=g.enemies.filter(e=>e.gang!==a);g.sprung.delete(a);g.ambush=null
}
export function drawAmbush(c,g){
 if(!g.ambush)return
 const {rect,glow}=paint(c)
 for(const x of bounds(g.ambush)){
  glow(x,190,60,'#ff4a5633');rect(x-9,116,18,9,ink);rect(x-8,117,16,6,'#ffce66');rect(x-7,124,14,121,ink)
  for(let y=125;y<244;y+=12){rect(x-6,y,6,6,'#e8324a');rect(x-6,y+6,6,6,'#fff6ec');rect(x,y+6,6,6,'#e8324a');rect(x,y,6,6,'#fff6ec')}
 }
}
