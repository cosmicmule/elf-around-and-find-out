import {floor,stairY} from './surfaces.js'
// Picked on the title screen and fixed for the whole night.
// wits: how quickly bosses and elves react to Santa. fuse: how long an ornament bomb fizzes.
// elves: every elf in a level, patrols plus ambush gangs (Manny, 2026-12-18).
// pace: elf speed. throws: time between ornaments. wraps: ribbon a boss needs. grace: safe time after a hit. short: ambushes skip their last wave.
export const modes={
 easy:{name:'Easy',rushInterval:0,text:'6 hearts, 5 cookies and slower elves',hearts:6,cookies:5,elves:25,flow:.65,tide:.85,ears:.7,fuse:1.3,wits:.6,pace:.82,throws:1.6,wraps:.75,grace:1.4,short:true},
 normal:{name:'Normal',rushInterval:8,text:'4 hearts and 3 cookies',hearts:4,cookies:3,elves:45,fuse:1,wits:1,pace:1,throws:1,wraps:1,grace:1},
 hard:{name:'Hard',rushInterval:4,text:'3 hearts, 2 cookies and faster elves',hearts:3,cookies:2,elves:75,flow:1.25,tide:1.15,ears:1.2,fuse:.85,wits:1.4,pace:1.18,throws:.7,wraps:1,grace:1.1}
}
// Reduce patrol speed and throw frequency together. Bosses keep their full wrap counts, since Manny asked for longer, harder fights.
const pressure=.75
for(const mode of Object.values(modes)){
 mode.pace*=pressure
 mode.throws/=pressure
}
const KEY='seasons-beatings-difficulty'
export function load(){try{const id=localStorage.getItem(KEY);return Object.hasOwn(modes,id)?id:'normal'}catch{return 'normal'}}
export function save(id){try{localStorage.setItem(KEY,id)}catch{}}

// Extra patrols and hazards sit outside the locked gates. Never stack waves.
const extras={
 parlor:{
  spawns:[{voice:3,x:720,y:137},{voice:1,x:1806,y:187},{voice:5,x:3970,y:244}],
  traps:[{kind:'swing',x:2010,y:-90,len:300,arc:.45,rate:1.6},{kind:'jack',x:4450}]
 },
 kitchen:{
  spawns:[{voice:4,x:675,y:187},{voice:2,x:1175,y:187},{voice:5,x:3680,y:244}],
  traps:[{kind:'jack',x:1300},{kind:'mallet',x:3380,period:3.5,skin:'cutter'}]
 },
 cellar:{
  spawns:[{voice:2,x:370,y:-200},{voice:6,x:90,y:-620}],
  traps:[{kind:'cannon',x:420,y:-440,dir:-1,range:280,period:3.6},{kind:'jack',x:90,y:-80}]
 },
 workshop:{
  spawns:[{voice:1,x:1020,y:137},{voice:3,x:4440,y:137},{voice:5,x:5520,y:137}],
  traps:[{kind:'jack',x:1700,y:187},{kind:'mallet',x:3070,period:3.4}]
 },
 stairs:{
  spawns:[{voice:1,x:240,y:-420},{voice:3,x:240,y:-1000}],
  traps:[{kind:'tumble',from:4,n:2,period:5,offset:2.5,speed:125},{kind:'jack',x:400,y:-836}]
 },
 bathroom:{
  spawns:[{voice:1,x:800,y:165},{voice:3,x:3990,y:165},{voice:5,x:2240,y:244}],
  traps:[{kind:'rail',x:2180},{kind:'tap',x:4020,period:3.2,on:1.3}]
 },
 attic:{
  spawns:[{voice:1,x:1410,y:125},{voice:3,x:2540,y:244},{voice:5,x:4880,y:125}],
  traps:[{kind:'spider',x:1090,period:3},{kind:'jack',x:2390},{kind:'spider',x:4640,period:2.6}]
 },
 bedroom:{
  spawns:[{voice:1,x:1330,y:180},{voice:3,x:2790,y:137},{voice:5,x:3480,y:120}],
  traps:[{kind:'squeak',x:1390},{kind:'jack',x:3700},{kind:'squeak',x:4250}]
 },
 chimney:{
  spawns:[{voice:1,x:240,y:-194},{voice:3,x:90,y:-1000}],
  traps:[{kind:'cannon',x:60,y:-260,dir:1,range:310,period:3},{kind:'jack',x:350,y:-392}]
 }
}
export function layout(level,mode){
 const extra=extras[level.id]
 if(!extra||!level.spawns)return level
 const easy=mode===modes.easy,hard=mode===modes.hard
 const base=easy?level.spawns.filter((_,i)=>i%3!==2):hard?level.spawns.concat(extra.spawns):level.spawns
 return {...level,
  spawns:crowd(level,base,mode.elves),
  traps:easy?level.traps.filter((_,i)=>i%2===0):hard?level.traps.concat(extra.traps):level.traps,
  drops:easy?level.drops.slice(0,1):level.drops,
  toys:easy?()=>level.toys().filter((_,i)=>i%2===0):level.toys
 }
}

// Fill a level up to its elf count with extra patrols, spread evenly along it.
// Hand-placed elves (archers, pitchers, the cast) stay where they are.
const cast=[6,3,1,4,2,5,3,4,5,2,6]
export function crowd(level,base,total){
 if(!total)return base
 const gang=(level.ambushes||[]).reduce((n,a)=>n+a.waves.reduce((m,w)=>m+w.length,0),0)
 const want=total-gang-base.length
 if(want<=0)return base.slice(0,Math.max(0,total-gang))
 const blocked=(x,y)=>
  (level.spills||[]).some(s=>x>s.x-22&&x<s.x+s.w+22&&y===floor)||
  (level.ambushes||[]).some(a=>x>a.x-350&&x<a.x+330)||
  level.shop&&Math.abs(x-level.shop.x)<40&&Math.abs(y-level.shop.y)<40||
  (level.doors||[]).some(d=>[d,d.to].some(e=>e&&Math.abs(x-e.x)<75&&Math.abs(y-e.y)<4))||
  (level.down?y<=level.start.y+70||y>100:level.tall?y>100||y<=level.arena.y+40:x<380||x>level.width-60)
 const spots=[]
 const ledges=level.platforms.filter(l=>!l.secret&&!l.crumble&&!l.brittle&&!l.bounce&&l.w>=60&&l.y<floor)
 for(const l of ledges)for(let x=l.x+22;x<=l.x+l.w-22;x+=34)spots.push({x,y:l.y})
 if(!level.tall)for(let x=380;x<level.width-60;x+=30)if(!level.rooms||x%640>50&&x%640<590)spots.push({x,y:floor})
 for(const f of level.flights||[])for(let x=Math.max(f.l,118);x<=Math.min(f.r,362);x+=30)spots.push({x,y:stairY(f,x)-2})
 const open=s=>!blocked(s.x,s.y)
 let free=spots.filter(open)
 // Keep clear of the hand-placed elves first; crowd closer only if the level runs out of room.
 for(const gap of [40,26,0]){
  const pool=free.filter(s=>base.every(b=>Math.abs(b.x-s.x)>=gap||Math.abs((b.y??floor)-s.y)>4))
  if(pool.length>=want||!gap){free=pool;break}
 }
 free.sort((a,b)=>level.tall?b.y-a.y||a.x-b.x:a.x-b.x||a.y-b.y)
 const added=[]
 // Closed rooms share the crowd evenly, so no single screen is overrun. A calm room gets half. Each newcomer stands where there is most space.
 if(level.rooms){
  const room=e=>Math.floor(e.x/640),all=[...base]
  while(added.length<want&&free.length){
   const open=[...new Set(free.map(room))],size=r=>all.filter(e=>room(e)===r).length*(r===level.calm?2:1),r=open.sort((a,b)=>size(a)-size(b)||a-b)[0]
   const space=s=>Math.min(999,...all.filter(e=>room(e)===r).map(e=>Math.hypot(e.x-s.x,((e.y??floor)-s.y)*1.5)))
   const s=free.filter(s=>room(s)===r).sort((a,b)=>space(b)-space(a))[0]
   const e={voice:cast[added.length%cast.length],x:s.x,y:s.y};added.push(e);all.push(e);free.splice(free.indexOf(s),1)
  }
  return base.concat(added)
 }
 for(let i=0;i<want&&free.length;i++){
  const s=free[Math.min(free.length-1,Math.floor((i+.5)*free.length/want))]
  added.push({voice:cast[i%cast.length],x:s.x,y:s.y})
 }
 return base.concat(added)
}
