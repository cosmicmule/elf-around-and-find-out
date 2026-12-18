// Picked on the title screen and fixed for the whole night.
// wits: how quickly bosses and elves react to Santa. fuse: how long an ornament bomb fizzes.
// pace: elf speed. throws: time between ornaments. wraps: ribbon a boss needs. grace: safe time after a hit. short: ambushes skip their last wave.
export const modes={
 easy:{name:'Easy',rushInterval:0,text:'6 hearts, 5 cookies and slower elves',hearts:6,cookies:5,fuse:1.3,wits:.6,pace:.82,throws:1.6,wraps:.75,grace:1.4,short:true},
 normal:{name:'Normal',rushInterval:8,text:'4 hearts and 3 cookies',hearts:4,cookies:3,fuse:1,wits:1,pace:1,throws:1,wraps:1,grace:1},
 hard:{name:'Hard',rushInterval:4,text:'3 hearts, 2 cookies and faster elves',hearts:3,cookies:2,fuse:.85,wits:1.4,pace:1.18,throws:.7,wraps:1,grace:1.1}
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
 chimney:{
  spawns:[{voice:1,x:240,y:-194},{voice:3,x:90,y:-1000}],
  traps:[{kind:'cannon',x:60,y:-260,dir:1,range:310,period:3},{kind:'jack',x:350,y:-392}]
 }
}
export function layout(level,mode){
 const extra=extras[level.id]
 if(!extra||!level.spawns||mode===modes.normal)return level
 const easy=mode===modes.easy
 return {...level,
  spawns:easy?level.spawns.filter((_,i)=>i%3!==2):level.spawns.concat(extra.spawns),
  traps:easy?level.traps.filter((_,i)=>i%2===0):level.traps.concat(extra.traps),
  drops:easy?level.drops.slice(0,1):level.drops,
  toys:easy?()=>level.toys().filter((_,i)=>i%2===0):level.toys
 }
}
