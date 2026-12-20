// A player that looks ahead walks every level from start to gate, so each obstacle is known to be beatable.
// Usage: node tools/level-check.mjs [runs] [level] [easy, normal or hard]. The second player makes a mistake in a third of its choices.
import {Runner} from '../src/runner.js'
import {parlor,kitchen,chimney,cellar,workshop,stairs,bathroom,bedroom,attic,rooftop} from '../src/levels.js'
import {roomAt,nearDoor} from '../src/doors.js'
import assert from 'node:assert/strict'
const flat=o=>({...o})
// A copy that can be played forward without touching the real run.
function fork(g){
 const f=Object.assign(Object.create(Runner.prototype),g),map=new Map()
 for(const k of ['enemies','items','shots','toys','baubles','pops','fakes','traps','lifts','checks','bolts'])f[k]=g[k].map(o=>{const n=flat(o);if(n.trail)n.trail=[];map.set(o,n);return n})
 for(const e of f.enemies)if(e.help)e.help=map.get(e.help)||null
 f.player=flat(g.player);if(f.player.on)f.player.on=map.get(f.player.on)
 f.crumbs=new Map(g.crumbs);f.gear={...g.gear};f.met={...g.met};f.cookie=g.cookie&&flat(g.cookie)
 f.flood=g.flood&&{...g.flood};f.ride=g.ride&&{...g.ride,done:new Set(g.ride.done),fetch:g.ride.fetch&&{...g.ride.fetch}};f.sleep=g.sleep&&{...g.sleep};f.sleigh=g.sleigh&&{...g.sleigh};f.webs=g.webs.map(flat);f.lanterns=new Set(g.lanterns);f.popped=new Map(g.popped);f.stash=g.stash.map(flat)
 for(const k of ['last','sprung','rallied','caught'])f[k]=new Set(g[k])
 f.rally=null;f.level={...g.level,rallies:[]};f.event=()=>{}
 return f
}
// The way through the toy workshop: the door to take in each room.
const way=[['kite',0],['star',1],['train',2],null,['duck',4],['ball',5],['moon',6],['bear',7],null].map(w=>{if(!w)return;const d=workshop.doors.find(d=>d.toy===w[0]&&!d.trick&&[d,d.to].some(e=>roomAt(workshop,e.x)===w[1])),e=[d,d.to].find(e=>roomAt(workshop,e.x)===w[1]);return {d,x:e.x,y:e.y}})
way[3]={d:workshop.doors.find(d=>d.toy==='drum'&&!d.trick),x:3*640+60,y:244}
const order=[0,1,2,2.5,3,4,4.5,5,6,7]
const bouncy=[['KeyD','KeyW'],['KeyW'],['KeyA','KeyW']]
const moves=[[],['KeyD'],['KeyA'],['KeyD','Space'],['KeyA','Space'],['Space'],['KeyD','ShiftLeft'],['KeyS'],['KeyD','KeyS'],['KeyA','KeyS']]
const steer=[[],['KeyW'],['KeyS'],['KeyD'],['KeyA'],['KeyW','KeyD'],['KeyS','KeyD'],['KeyW','KeyA'],['KeyS','KeyA'],['KeyW','ShiftLeft'],['KeyS','ShiftLeft']]
const total=g=>g.carried+g.lost+g.items.length+g.enemies.filter(e=>e.carrying).length
function play(level,{sloppy=0,empty=false,limit=400,mode='normal'}={}){
 const g=new Runner(()=>{},{...level,boss:null},{mode,candy:0,perks:new Set()});g.panics=.2
 if(empty){g.enemies=[];g.level.ambushes=[]}
 let cookies=0,hurts=0,best=-1e9,stall=0,where=[]
 const tall=level.tall,value=(f,foe)=>{
  const p=f.player,fight=f.ambush&&f.enemies.filter(e=>e.gang)
  let v=level.down?p.y*1.2:tall?-p.y*1.2:p.x
  if(level.rooms&&p.x<level.width){const r=roomAt(level,p.x),w=way[r];v=order[r]*1400-(w?Math.abs(p.x-w.x)+Math.abs(p.y-w.y)*2.2:level.width-p.x)}
  // The tub does the travelling. Stay over it until it runs aground.
  const ship=f.ride&&f.lifts.find(l=>l.tub);if(ship&&p.x<level.arena.x-105)v=p.x*.2-Math.max(0,Math.abs(p.x-ship.home-66)-35)*2
  // In the sleigh the view moves by itself, so what counts is hearts, gifts and not hugging an edge.
  if(f.sleigh&&!f.sleigh.landed)v=f.sleigh.x+f.carried*60-Math.abs(p.y-115)*.15-Math.abs(p.x-f.sleigh.x-220)*.1
  if(tall)v-=Math.min(60,Math.abs(p.x-240)*.05)
  // Score entry at the gate position, independent of earlier captures.
  if(fight?.length)v=f.ambush.x+300-Math.min(...fight.map(e=>Math.abs(e.x-p.x)+Math.abs(e.y-p.y)*.6-(e.stun>0?160:0)))+(f.bagged-g.bagged)*150
  return v+f.hp*(fight?.length?110:230)+(fight?.length?0:f.bagged*10)-(p.ground?0:12)
 }
 while(g.status==='play'&&g.time<limit){
  const foe=g.enemies.filter(e=>!e.stun&&Math.abs(e.y-g.player.y)<26&&Math.abs(e.x-g.player.x)<230).sort((a,b)=>Math.abs(a.x-g.player.x)-Math.abs(b.x-g.player.x))[0]
  const shoot=g.sleigh&&!g.sleigh.landed?['ArrowRight']:foe&&(!sloppy||Math.random()>.3)?[foe.x>g.player.x?'ArrowRight':'ArrowLeft']:[]
  const air=g.sleigh&&!g.sleigh.landed
  let pick=air?steer[0]:moves[1],top=-1e9
  if(sloppy&&Math.random()<sloppy)pick=air?steer[Math.floor(Math.random()*9)]:moves[Math.floor(Math.random()*7)]
  else for(const a of air?steer:level.beds?[...moves,...bouncy]:moves)for(const b of air?steer.slice(0,5):[moves[0],a.includes('KeyA')?moves[2]:moves[1],moves[3],moves[4],moves[5],...(level.beds?bouncy.slice(0,1):[])]){
   const f=fork(g),ka=new Set([...a,'KeyE',...shoot]),kb=new Set([...b,'KeyE',...shoot])
   for(let i=0;i<46&&f.status==='play';i++)f.update(1/30,i<6?i%6<4?ka:new Set([...ka].filter(k=>k!=='Space')):i<22&&i>=14?kb:new Set([...kb].filter(k=>k!=='Space')))
   const v=(f.status==='won'?1e6:value(f))+Math.random()*(stall>20?120:3)
   if(v>top){top=v;pick=a}
  }
  // Commit to the gate when the short lookahead keeps waiting outside it.
  if(stall>4&&!g.ambush&&level.ambushes?.some(a=>!g.sprung.has(a)&&a.x>=g.player.x&&a.x-g.player.x<300))pick=["KeyD","ShiftLeft"]
  const prey=g.ambush&&g.enemies.filter(e=>e.gang&&e.y>60).sort((a,b)=>(b.stun>0)-(a.stun>0)||Math.abs(a.x-g.player.x)-Math.abs(b.x-g.player.x))[0]
  if(prey&&stall%3!==2){const d=prey.x-g.player.x;pick=prey.stun||Math.abs(d)>110?[d>0?'KeyD':'KeyA']:Math.abs(d)<46?[d>0?'KeyA':'KeyD']:[];if(Math.abs(d)<14&&prey.stun)pick=[];if(prey.y<g.player.y-40&&Math.abs(d)<60)pick.push('Space');if(prey.y>g.player.y+20&&Math.abs(d)<60)pick.push('KeyS')}
  // Play statues when a child stirs.
  if(g.sleep&&(g.sleep.look>0||g.sleep.warn>0&&g.sleep.warn<.35)){pick=[];shoot.length=0}
  const keys=new Set([...pick,'KeyE',...shoot]),hp=g.hp
  // Only press E at the right door, and let go of it otherwise.
  if(level.rooms&&g.player.x<level.width){const at=nearDoor(g),w=way[roomAt(level,g.player.x)];if(at&&at.d===w?.d){g.last.delete('KeyE')}else if(at)keys.delete('KeyE')}
  for(let i=0;i<6&&g.status==='play';i++)g.update(1/30,i<4?keys:new Set([...keys].filter(k=>k!=='Space')))
  if(g.hp<hp){hurts++;where.push(Math.round(tall||level.down?g.player.y:g.player.x))}
  assert.ok(Number.isFinite(g.player.x+g.player.y));assert.equal(total(g),9,'gifts')
  const far=level.rooms&&g.player.x<level.width?value(g)-g.hp*230-g.bagged*10+(g.player.ground?0:12):level.rooms?1e5:level.down?g.player.y:tall?-g.player.y:g.player.x;if(far>best+4){best=far;stall=0}else stall++
  if(g.empty)break
  if(g.status==='lost'){cookies++;g.revive();if(cookies>25)break}
 }
 if(g.status==='play')console.log('stuck at',Math.round(g.player.x),Math.round(g.player.y),g.ambush&&JSON.stringify(g.enemies.filter(e=>e.gang).map(e=>({v:e.voice,x:Math.round(e.x),y:Math.round(e.y),home:e.home,l:e.left,r:e.right,stun:e.stun,c:e.carrying,s:e.speed}))),JSON.stringify(g.items))
 return {done:g.status==='won',time:Math.round(g.time),hurts,cookies,gone:g.lost,empty:!!g.empty,bagged:g.bagged,best:Math.round(best),candy:g.gear.candy,woken:g.sleep?.woken,where}
}
const N=+process.argv[2]||3
for(const level of [cellar,workshop,parlor,kitchen,stairs,bathroom,bedroom,attic,chimney,rooftop].filter(l=>!process.argv[3]||l.id===process.argv[3])){
 // Each 240-wide stretch must be crossed unhurt in at least one of several tries.
 // Bad luck can spoil five tries in the same place, so a stubborn stretch gets up to fifteen.
 const tries=[],spots=[],stuck=()=>[...spots[0]].some(x=>spots.every(q=>q.has(x)))
 while(tries.length<5||tries.length<15&&stuck()){const r=play(level,{empty:true});tries.push(r);spots.push(new Set(r.where.map(x=>Math.round(x/240))))}
 console.log(level.id,'obstacles only, hits per try',tries.map(r=>r.hurts).join(' '),'seconds',tries.map(r=>r.time).join(' '),'at',tries.map(r=>r.where.join(',')).join(' | '))
 assert.ok(tries.every(r=>r.done)&&!stuck(),'every obstacle can be passed unhurt')
 for(const mode of process.argv[4]?[process.argv[4]]:['normal'])for(const sloppy of [0,.35])for(let i=0;i<N;i++){
  const r=play(level,{sloppy,mode});console.log(level.id,mode,sloppy?'sloppy':'careful',JSON.stringify(r));assert.ok(r.done||sloppy,'careful player finishes')
 }
}
