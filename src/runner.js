import {tactics,cooperate,holdOn} from './elf-team.js'
import {blockMovement,hazards,hurt} from './hazards.js'
import {parlor,floor,icy,blowing,roam,surfaceBelow} from './levels.js'
import {rallies} from './kevin.js'
import {boss,startBoss,open} from './boss.js'
import {modes,layout} from './difficulty.js'
import {checkpoints} from './checks.js'
import {ambushes,bounds,callOff} from './ambush.js'
import {obstacles,setUp,gone,spillAt,brittle} from './obstacles.js'
import {walls,onFlight,stairY} from './surfaces.js'
import {startFlood,flood} from './flood.js'
import {startRide,makeTub,drift,splash,crewAboard,DECK} from './tub.js'
import {startSleep,noise,sleepers,statues} from './sleep.js'
import {letGo,swing,webs} from './ropes.js'
import {startSleigh,aloft,soar,squadron} from './sleigh.js'
import {nearDoor,openDoor,stashes,beltAt,roomAt} from './doors.js'
import {arm,blocks,guard} from './shields.js'
import {thieve,forget} from './thief.js'
import {work,fakes,slide,settle,interrupt} from './jobs.js'

// Voice doubles as the outfit. Alternate so every room mixes the cast.
const cast=[6,3,1,4,2,5]
export const yells=['NOOOOO!','HELP ME!','STAY THE COURSE!']
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const near=(a,b,w,h)=>Math.abs(a.x-b.x)<=w&&Math.abs(a.y-b.y)<=h

// The candy-cane boomerang (Claude, 2026-12-18). It goes out, slows, turns and homes back to Santa.
// It ties every elf it touches on each leg, and counts once per leg against a boss.
// Everything Mrs. Claus sells, except the cookie, wears out after this many seconds of play.
export const ITEM_TIME=30
export const BOOM={speed:680,out:.42,back:720,life:2.4,grind:.6,tick:.1}
// The snowball launcher lobs a snowball that bursts and freezes every elf nearby.
// The gumdrop popper fires a gumdrop that bounces along the floor and ties every elf it hits.
export const LOB={snowball:{cool:.6,radius:30},gumdrop:{cool:.42,bounces:4}}
function launch(g,weapon){
 const p=g.player,o={x:p.x+p.dx*13,y:p.y-19+p.dy*13,age:0,hit:new Set(),color:g.serial++%5,spin:0,kind:weapon}
 if(weapon==='boomerang'){
  // One boomerang in the air at a time. It flies out, slows, then homes back to Santa.
  if(g.booms.some(o=>o.kind==='boomerang'))return
  Object.assign(o,{dir:{x:p.dx,y:p.dy},back:false});g.event('dash')
 }else if(weapon==='snowball'){
  g.cool=LOB.snowball.cool;Object.assign(o,{vx:p.dx*250,vy:p.dy*250-130});g.event('snow')
 }else{
  g.cool=LOB.gumdrop.cool;Object.assign(o,{vx:(p.dx||p.facing)*230,vy:Math.min(0,p.dy*230)-90,bounces:LOB.gumdrop.bounces,tint:['#ff4f7b','#48e9a1','#ffd548','#b67bff'][o.color%4]});g.event('boing')
 }
 g.booms.push(o)
}
function bossHit(g,o){
 const b=g.fight
 if(b&&!b.tied&&!o.hit.has(b)&&Math.abs(o.x-b.x)<b.w+6+(o.r||0)&&o.y<b.y+4+(o.r||0)&&o.y>b.y-b.h-4-(o.r||0)){o.hit.add(b);g.shots.push({x:b.x,y:b.y-b.h/2,vx:0,vy:0,color:o.color,trail:[],age:0,boom:true});return true}
}
function lobbed(g,o,dt){
 const old=o.y
 o.vy+=(o.kind==='snowball'?480:620)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.spin+=dt*12
 const s=surfaceBelow(g.level,o.x,old-1),edge=g.level.inset||14
 const [west,east]=g.level.rooms&&!g.fight&&roomAt(g.level,g.player.x)<g.level.rooms-1?walls(g.level,g.player.x):[edge,(g.level.end||g.level.width)-edge]
 if(o.x<west||o.x>east){o.vx*=-1;o.x=Math.max(west,Math.min(east,o.x))}
 const landed=o.vy>0&&o.y>=s.y
 if(o.kind==='snowball'){
  const touch=g.enemies.some(e=>e.stun<3.4&&Math.abs(o.x-e.x)<14&&Math.abs(o.y-e.y+15)<18)
  const boss=g.fight&&!g.fight.tied&&Math.abs(o.x-g.fight.x)<g.fight.w+4&&o.y<g.fight.y+4&&o.y>g.fight.y-g.fight.h
  if(!landed&&!touch&&!boss)return o.age<3
  // Burst: freeze everything in the ring.
  const r=LOB.snowball.radius
  for(const e of g.enemies)if(e.stun<3.4&&Math.abs(e.x-o.x)<r+8&&Math.abs(e.y-15-o.y)<r+10)g.wrap(e,o.color,0)
  o.r=r;bossHit(g,o)
  g.pops.push({x:o.x,y:Math.min(o.y,s.y),start:g.time,frost:true});g.event('paper')
  return false
 }
 if(landed){
  o.y=s.y;if(--o.bounces<0)return false
  o.vy=-Math.max(150,Math.abs(o.vy)*.72);g.event('boing')
 }
 for(const e of g.enemies){
  if(o.hit.has(e)||e.stun>=3.4||Math.abs(o.x-e.x)>13||Math.abs(o.y-e.y+15)>19)continue
  o.hit.add(e);g.wrap(e,o.color,Math.sign(o.vx)*90)
 }
 bossHit(g,o)
 return o.age<3
}
function fly(g,dt){
 const p=g.player
 g.booms=g.booms.filter(o=>{
  if(o.kind&&o.kind!=='boomerang'){o.age+=dt;return lobbed(g,o,dt)}
  o.age+=dt;o.spin+=dt*22
  // On a boss it latches on and spins round him, wrapping again and again while he is open.
  const b=g.fight
  if(o.grind>0){
   o.grind-=dt;o.tick-=dt;o.spin+=dt*20
   o.x=b.x+Math.cos(o.age*14)*(b.w+4);o.y=b.y-b.h*.55+Math.sin(o.age*14)*12
   if(!open(b)||b.tied)o.grind=0
   else if(o.tick<=0){o.tick=BOOM.tick;g.shots.push({x:b.x,y:b.y-b.h/2,vx:0,vy:0,color:o.color,trail:[],age:0,boom:true})}
   if(o.grind<=0){o.back=true;o.hit=new Set([b])}
   return true
  }
  if(b&&!b.tied&&b.state!=='enter'&&!o.hit.has(b)&&Math.abs(o.x-b.x)<b.w+8&&o.y<b.y+4&&o.y>b.y-b.h-6){
   o.hit.add(b)
   if(open(b)){o.grind=BOOM.grind;o.tick=0;g.event('paper')}
   // Bounced off a guarded boss: no wasted wrap, it just comes straight home.
   else{if(b.shield>0)b.shield-=2;g.event('clank');g.pops.push({x:o.x,y:o.y,tint:2,start:g.time});o.back=true;o.age=Math.max(o.age,BOOM.out)}
  }
  if(!o.back){
   const k=Math.max(0,1-o.age/BOOM.out)
   o.x+=o.dir.x*BOOM.speed*k*dt;o.y+=o.dir.y*BOOM.speed*k*dt
   if(o.age>=BOOM.out){o.back=true;o.hit=new Set()}
  }else{
   const dx=p.x-o.x,dy=p.y-19-o.y,d=Math.hypot(dx,dy)
   if(d<16)return false
   const v=Math.min(BOOM.back,260+(o.age-BOOM.out)*1400)
   o.x+=dx/d*v*dt;o.y+=dy/d*v*dt
  }
  for(const e of g.enemies){
   if(o.hit.has(e)||e.stun>=3.4||Math.abs(o.x-e.x)>17||Math.abs(o.y-e.y+15)>20)continue
   o.hit.add(e);g.wrap(e,o.color,(o.back?-1:1)*Math.sign(o.dir.x||1)*120)
  }
  return o.age<BOOM.life+BOOM.grind
 })
}
export class Runner{
  constructor(event=()=>{},level=parlor,gear={candy:0,perks:new Set()}){
    this.gear=gear;this.mode=modes[gear.mode]||modes.normal;this.max=this.mode.hearts+gear.perks.has('heart');this.bolts=[];this.check={...(level.start||{x:62,y:floor})}
    level=layout(level,this.mode)
    this.panics=.22;this.nextPanic=0
    this.sprung=new Set();this.ambush=null;this.gang=0
    this.rallied=new Set();this.rally=null
    this.cookie=level.cookie&&{...level.cookie}
    this.event=event;this.level=level
    const {platforms}=level
    this.time=this.hit=this.dash=this.rush=this.cool=this.serial=0
    this.bagged=this.lost=0
    // The same sack goes through the whole house. Whatever is left goes under the tree.
    this.gifts=this.carried=gear.gifts??9
    this.checks=(level.checks||[]).map(k=>({...k}))
    this.status='play'
    this.hp=this.max
    this.fakes=[];this.caught=new Set();this.met={};this.strikes=0
    this.toys=level.toys()
    this.lifts=(level.lifts||[]).map(l=>({...l,home:l.x,y:l.low}));this.ride=startRide(level);if(this.ride)this.lifts.push(makeTub(level));setUp(this)
    for(const d of level.drops||[])delete d.broken;this.baubles=[];this.pops=[];this.throwDelay=2.5;this.tosses=0
    this.player={x:62,y:floor,...level.start,dx:1,dy:0,moving:false,vx:0,sticky:0,vy:0,ground:true,jumps:this.jumps,facing:1}
    this.flood=startFlood(level);this.sleep=startSleep(level);this.sleigh=startSleigh(level);this.hang=null;this.lanterns=new Set();this.webs=(level.webs||[]).map(w=>({h:74,w:44,y:floor,...w}));this.popped=new Map();this.stash=(level.stash||[]).map(s=>({...s}))
    this.enemies=[]
    this.shots=[];this.booms=[]
    this.items=[]
    this.last=new Set()
    const add=(x,y,left,right)=>this.enemies.push({voice:cast[this.enemies.length%cast.length],x,y,dx:-1,stun:0,carrying:false,left,right,home:y,vy:0,speed:(44+Math.random()*18)*this.mode.pace})
    if(level.fly){this.enemies=squadron(level,this.mode);return}
    if(level.spawns){
      for(const s of level.spawns){
        const e={...s,dx:-1,stun:0,carrying:false,vy:0,speed:(42+Math.random()*16)*this.mode.pace}
        settle(this,e);this.enemies.push(e)
      }
      arm(this)
      return
    }
    const ground=(x,l,r)=>{
      if(spillAt(level,x))return
      const [a,b]=roam(level,x);add(x,floor,Math.max(a,l),Math.min(b,r))
    }
    for(let i=0;i<level.width/480;i++){
      const x=i*480
      ground(x+249,x+164,x+412)
      if(i>0)ground(x+89,x+25,x+160)
      for(const ledge of platforms.filter(l=>!l.secret&&!l.crumble&&l.w>60&&l.x>=x&&l.x<x+480&&l.y<floor)){
        if(ledge.y<165||ledge.x-x>300)add(ledge.x+ledge.w*.5,ledge.y,ledge.x+8,ledge.x+ledge.w-8)
      }
    }
  }

  // Losing a cookie returns Santa to his last lit lamp post or the boss gate.
  revive(){
    callOff(this)
    this.hp=this.max;this.status='play';this.hit=2.2;this.baubles=[]
    Object.assign(this.player,{...this.check,vx:0,vy:0,on:null,sticky:0})
    this.sleep=startSleep(this.level);this.hang=null;this.player.fling=0
    if(this.sleigh&&!this.fight&&this.check.x<this.level.fly.to)Object.assign(this.sleigh,{x:this.check.x-200,v:0,landed:false,land:0})
    if(this.flood)Object.assign(this.flood,{y:this.check.y+160,rest:4})
    // Back in the tub, beside the last lamp.
    if(this.ride&&!this.fight){const l=this.lifts.find(l=>l.tub);this.player.y=DECK-2;if(l)l.home=l.x=this.check.x-l.w/2;Object.assign(this.ride,{v:0,wait:1.2,fetch:null})}
    if(this.fight)startBoss(this)
  }
  // Smaller groups still need to fund the cupboard.
  pay(e){
    this.gear.candy+=10;this.event('candy',e)
  }
  nearShop(){const s=this.level.shop;return !this.fight&&!this.cleared&&!this.ambush&&s&&near(s,this.player,20,20)}
  nearDoor(){return nearDoor(this)}
  hurt(msg){hurt(this,msg)}
  nearBoss(){return this.fight?.tied&&near(this.fight,this.player,52,60)}
  get jumps(){return this.gear.perks.has('boots')?3:2}
  canBag(e){
    return e.stun>0&&(this.gear.perks.has('magnet')?near(e,this.player,125,78):near(e,this.player,34,30))
  }
  nearElf(){return this.enemies.find(e=>this.canBag(e))}
  // Nearest helper of a kind Santa has not caught yet.
  wanted(){
    if(!this.level.jobs)return
    const far=e=>Math.abs(e.x-this.player.x)+2*Math.abs(e.y-this.player.y)
    return this.enemies.filter(e=>!this.caught.has(e.voice)).sort((a,b)=>far(a)-far(b))[0]
  }

  // Every route that ties an elf also returns any stolen gift to the floor.
  wrap(e,color,push=0){
    // Some elves panic when the ribbon lands. One kind of yell brings friends running.
    if(!e.stun){
      e.panic=null
      if(this.time>this.nextPanic&&!this.rally&&Math.random()<this.panics){
        e.panic=yells[Math.floor(Math.random()*yells.length)];this.nextPanic=this.time+6
        this.event('panic',e);noise(this,'yell')
      }
    }
    e.stun=4;e.color=color;e.held=0;e.shield=0;e.daze=0
    if(this.level.jobs)interrupt(this,e,push)
    else if(e.hopx){e.hopx=0;settle(this,e)}
    this.event('snow')
    if(!e.carrying)return
    e.carrying=false;forget(e)
    this.items.push({x:e.x,y:e.y,base:e.home,vy:-64})
    this.event('paper')
  }

  update(dt,keys){
    if(this.status!=='play'||dt<=0)return
    const frames=Math.ceil(Math.min(dt,.12)*120)
    for(let i=0;i<frames&&this.status==='play';i++){
      this.step(Math.min(dt,.12)/frames,keys)
      if(i===0)this.last=new Set(keys)
    }
    if(this.status==='play'&&this.bare()||this.status==='won'&&this.gifts>0&&!this.carried){this.status='lost';this.empty=true}
  }

  // Weapons, worn-out items and flying ribbons. The sleigh uses the same code.
  arms(dt,held,pressed,aim){
    const p=this.player,{level}=this,{perks}=this.gear,top=level.top||0
    // Q swaps between the free ribbon blaster and the boomerang, once it is bought.
    if(pressed('KeyQ')){
      const owned=['ribbon',...['boomerang','snowball','gumdrop'].filter(w=>perks.has(w))]
      if(owned.length>1){this.gear.weapon=owned[(owned.indexOf(this.gear.weapon||'ribbon')+1)%owned.length];this.event('weapon',this.gear.weapon)}
    }
    let weapon=perks.has(this.gear.weapon)?this.gear.weapon:'ribbon'
    const left=this.gear.clock??={}
    for(const id of [...perks]){
      left[id]=(left[id]??ITEM_TIME)-dt
      if(left[id]>0)continue
      perks.delete(id);delete left[id]
      if(this.gear.weapon===id)this.gear.weapon=weapon='ribbon'
      if(id==='heart'){this.max--;this.hp=Math.min(this.hp,this.max)}
      if(id==='boots')p.jumps=Math.min(p.jumps,this.jumps)
      this.event('expired',id)
    }
    if(aim&&!this.cool&&weapon!=='ribbon'){const n=this.booms.length;launch(this,weapon);if(this.booms.length>n)noise(this,'weapon')}
    else if(aim&&!this.cool){
      this.cool=.245
      const angle=Math.atan2(p.dy,p.dx)
      for(const offset of perks.has('fan')?[0,-.28,.28]:[0]){
        const dx=Math.cos(angle+offset),dy=Math.sin(angle+offset)
        this.shots.push({x:p.x+dx*13,y:p.y-19+dy*13,vx:dx*266,vy:dy*266,color:this.serial++%5,trail:[],age:0})
      }
      this.event('blaster');noise(this,'ribbon')
    }
    fly(this,dt)
    this.shots=this.shots.filter(s=>{
      s.trail.push({x:s.x,y:s.y})
      if(s.trail.length>21)s.trail.shift()
      const curl=4.6*(Math.sin((s.age+dt)*35)-Math.sin(s.age*35))
      s.age+=dt
      s.x+=dt*s.vx-curl*s.vy/266
      s.y+=dt*s.vy+curl*s.vx/266
      const e=!s.spent&&this.enemies.find(e=>Math.abs(s.x-e.x)<16&&Math.abs(s.y-e.y+15)<19&&e.stun<3.4)
      if(e&&!blocks(this,e,s)){
        this.wrap(e,s.color,s.vx*.62)
        return false
      }
      return s.age<1.25&&s.x>(level.rooms&&!this.fight?roomAt(level,p.x)*640+14:0)&&s.x<(level.rooms&&!this.fight&&roomAt(level,p.x)<level.rooms-1?roomAt(level,p.x)*640+626:level.end||level.width)&&s.y>top&&s.y<floor+3
    })

  }
  scoop(held){
    if(held('KeyE')||this.nearElf()){
      this.enemies=this.enemies.filter(e=>{
        if(!this.canBag(e))return true
        this.bagged++;this.pay(e);this.caught.add(e.voice);this.event("scoop",e);this.event('paper')
        if(this.bagged%4===0&&this.hp<this.max){this.hp++;this.event('cookie')}
        return false
      })
    }
  }
  // Presents Kevin has, from this room and the ones before. Mrs. Claus sells one back in each room.
  missing(){return Math.max(0,9-this.carried-this.items.length-this.enemies.filter(e=>e.carrying).length)}
  winBack(){this.carried++;this.restored=true;if(this.lost>0)this.lost--;else this.gifts++}
  // With no present left to save, the night is over, whatever else Santa still has (Manny, 2026-12-19).
  // One that lies on the floor or is still in a thief's arms can be won back.
  bare(){return this.gifts>0&&!this.carried&&!this.items.length&&!this.enemies.some(e=>e.carrying)}
  // In the workshop only the elves in Santa's room are awake. The rest wait behind their walls.
  step(dt,keys){
    if(!this.level.rooms||this.fight||this.cleared)return this.live(dt,keys)
    const all=this.enemies,at=roomAt(this.level,this.player.x),here=all.filter(e=>roomAt(this.level,e.x)===at)
    const was=new Set(here)
    this.enemies=here
    this.live(dt,keys)
    if(this.fight)return
    const [l,r]=[at*640+18,at*640+622]
    for(const e of this.enemies)e.x=clamp(e.x,l,r)
    const now=new Set(this.enemies)
    this.enemies=all.filter(e=>!was.has(e)||now.has(e)).concat(this.enemies.filter(e=>!was.has(e)))
  }
  live(dt,keys){
    this.time+=dt
    for(const key of ['hit','rush','dash','cool'])this[key]=Math.max(0,this[key]-dt)
    const held=k=>keys.has(k)
    const pressed=k=>held(k)&&!this.last.has(k)
    const p=this.player
    sleepers(this,dt,keys);if(this.status!=='play')return
    if(aloft(this)&&soar(this,dt,keys,held,pressed))return
    letGo(this,pressed)
    const run=+held('KeyD')-held('KeyA')
    p.moving=!!run||!!this.rush
    if(run)p.facing=run
    const ax=+held('ArrowRight')-held('ArrowLeft'),ay=+held('ArrowDown')-held('ArrowUp')
    const aim=Math.hypot(ax,ay)
    p.dx=aim?ax/aim:p.facing
    p.dy=aim?ay/aim:0
    if(pressed('KeyS')&&p.ground&&p.y<floor&&!(this.level.flights&&(this.fight||this.cleared)&&p.y>=this.level.arena.y-1)){
      p.y+=3;p.ground=false;p.flight=null;p.vy=65;p.jumps=this.jumps-1
    }else if((pressed('Space')||pressed('KeyW'))&&p.jumps){
      p.vy=-286;p.jumps--;p.ground=false
      this.rush=0
    }
    if((pressed('ShiftLeft')||pressed('ShiftRight'))&&!this.dash){
      this.dash=1.15;this.rush=.145;this.direction=p.facing;p.vy=0;this.event('dash');noise(this,'dash')
    }
    const oldX=p.x,{level}=this,{platforms}=level,top=level.top||0,edge=level.inset||21
    drift(this,dt)
    for(const l of this.lifts){
      const y=l.low-l.range+l.range*Math.cos(this.time*l.rate+l.phase)
      const x=l.home+(l.slide||0)*Math.sin(this.time*l.rate+l.phase)
      if(p.on===l&&p.ground){p.y+=y-l.y;p.x+=x-l.x}
      l.y=y;l.x=x
    }
    p.sticky=Math.max(0,p.sticky-dt)
    if(p.ground)p.slick=icy(level,p.x,p.y)
    const {perks}=this.gear,hold=perks.has('boots')?2.4:1
    const goal=run*(p.slick?150:128)*(p.sticky?.5:1)
    if(this.rush)p.vx=this.direction*(p.slick?210:128)
    else if(p.slick){
      const grip=dt*(p.ground?(run?270:100)*hold:360)
      p.vx+=clamp(goal-p.vx,-grip,grip)
    }else p.vx=goal
    p.x=clamp(p.x+dt*(this.rush?450*this.direction:p.vx+(p.fling||0)),(this.fight||this.cleared)&&(!level.tall||level.flights)?level.arena.x+20:edge,(this.fight||this.cleared)&&level.flights?level.arena.x+level.arena.w-20:(level.boss&&level.end||level.width)-edge)
    if(level.rooms&&!this.fight&&!this.cleared&&oldX<level.width){const at=roomAt(level,oldX);p.x=clamp(p.x,at*640+30,at===level.rooms-1?1e9:at*640+610)}
    if(this.ambush){const [l,r]=bounds(this.ambush);p.x=clamp(p.x,l+20,r-20)}
    if(!this.rush)p.vy+=dt*584
    // Warm air carries a jumping Santa. Holding S lets him sink.
    if(!p.ground&&!held('KeyS')&&level.drafts?.some(d=>blowing(d,this.time)&&p.x>d.x-5&&p.x<d.x+d.w+5&&p.y>d.top&&p.y<=d.bottom+3)){
      if(p.vy>-185)p.vy=Math.max(-185,p.vy-dt*1500)
      p.jumps=Math.max(1,p.jumps)
    }
    // Belts carry Santa while he stands on them.
    if(level.belts&&p.ground){const b=beltAt(level,p.x,p.y);if(b)p.x+=b.v*dt}
    const old=p.y
    p.y+=dt*p.vy;if(p.y<top+78){p.y=top+78;p.vy=0}
    // Once Coal Cole is up, a low ceiling keeps Santa on the cellar floor.
    if(level.down&&this.fight&&p.y<level.arena.y-150){p.y=level.arena.y-150;p.vy=Math.max(0,p.vy)}
    p.ground=false;p.on=null
    let surface=floor,flight=null
    for(const l of platforms){
      if(l.crumble&&gone(this,l)||l.down)continue
      if(old<=l.y&&p.y>=l.y&&p.x>=l.x-4&&p.x<=l.x+l.w+4)surface=Math.min(surface,l.y)
    }
    for(const l of this.lifts){
      if(old<=l.y+1.2&&p.vy>=0&&p.y>=l.y&&p.x>=l.x-4&&p.x<=l.x+l.w+4&&l.y<surface){surface=l.y;p.on=l}
    }
    for(const f of level.flights||[]){
      if(p.vy<0||!onFlight(f,p.x))continue
      const y=stairY(f,p.x),held=p.flight===f
      if(!held&&!(old<=stairY(f,oldX)+1.5&&p.y>=y)||y>=surface&&!(held&&surface===floor))continue
      // Feet follow the stairs down as well as up.
      if(held)p.y=Math.max(p.y,y)
      surface=y;flight=f;p.on=null
    }
    p.flight=flight
    const fell=p.vy,pad=p.y>=surface&&!flight&&!p.on&&platforms.find(l=>l.bounce&&l.y===surface&&p.x>=l.x-4&&p.x<=l.x+l.w+4)
    if(pad&&fell>150&&!held('KeyS')&&!(this.sleep?.look>0)){
      // Beds and cushions are springy. Holding jump turns a landing into a big bounce.
      const big=held('Space')||held('KeyW')
      p.y=surface;p.vy=big?-430:-fell*.5;p.jumps=this.jumps-1;pad.sprung=this.time;this.event('boing');noise(this,'bounce')
    }else if(p.y>=surface){
      p.y=surface;p.vy=0;p.jumps=this.jumps;p.ground=true
      for(const l of platforms)if(l.crumble&&l.y===surface&&!p.on&&p.x>=l.x-4&&p.x<=l.x+l.w+4&&!this.crumbs.has(l)){this.crumbs.set(l,this.time);this.event('paper')}
    }else{
      p.on=null
      if(p.jumps===this.jumps)p.jumps--
    }

    swing(this,dt);if(this.webs.length)webs(this)
    if(this.sleigh&&!this.fight&&!this.cleared)p.x=Math.max(p.x,level.fly.to+24)
    splash(this,dt);if(this.status!=='play')return
    const reached=p.x
    blockMovement(this,oldX,old)
    if(p.x!==reached)p.vx=0
    this.arms(dt,held,pressed,aim)
    if(this.cookie&&!this.cookie.taken&&near(this.cookie,p,22,26)){this.cookie.taken=true;this.event('life')}
    checkpoints(this);ambushes(this)
    // The cellar goes down: Santa reaches the boss on the floor. The chimney goes up to the roof.
    const there=level.down?p.ground&&p.y>=level.arena.y-1:level.tall?p.y<=level.arena.y+2:p.x>(level.boss?level.arena.x+26:level.width-40)
    if(there&&!level.boss){this.status='won';this.event('level');return}
    if(!this.warned&&!this.fight&&(level.down?p.y>level.arena.y-190:level.tall?p.y<level.arena.y+190:p.x>level.arena.x-330)){this.warned=true;this.event('ready')}
    if(there&&!this.fight&&!this.cleared){
      // Gifts that elves still hold when the gate shuts are gone.
      this.lost=this.gifts-this.carried;this.items=[]
      this.hp=this.max
      this.check={x:level.tall?p.x:level.arena.x+40,y:level.arena.y};startBoss(this)
    }
    if(this.cleared&&this.time-this.clearedAt>1.5&&Math.abs(p.x-level.exit.x)<16&&p.y>level.exit.y-30){this.gear.gifts=this.carried;this.status='won';return}
    brittle(this,dt)
    if(this.fight){boss(this,dt,hurt);rallies(this,dt);if(this.status!=='play')return}
    else rallies(this,dt)
    if(!statues(this,dt)){
    tactics(this,dt)
    for(const e of this.enemies){
      if(e.flight){const y=stairY(e.flight,e.x);if(e.y===e.home&&!e.vy)e.y=y;e.home=y}
      if(e.y!==e.home||e.vy){
        e.vy+=dt*530;e.y+=dt*e.vy
        if(e.y>=e.home&&e.vy>=0){e.y=e.home;e.vy=0}
      }
      if(e.stun>0){
        if(level.jobs)slide(this,e,dt)
        if(level.belts&&e.y===e.home){const b=beltAt(level,e.x,e.y);if(b)e.x+=b.v*dt}
        if(!holdOn(this,e,dt))e.stun=Math.max(0,e.stun-dt)
        if(!e.stun&&level.jobs)settle(this,e)
        continue
      }
      if(e.daze>0){e.daze-=dt;continue}
      if(e.carrying&&!e.out&&!e.hopx&&e.y===e.home&&e.home===floor){
        const l=platforms.find(l=>!l.crumble&&!l.bounce&&l.w>60&&l.y>160&&l.y<floor&&e.x>l.x+8&&e.x<l.x+l.w-8)
        if(l){e.home=l.y;e.vy=-288;e.left=l.x+7;e.right=l.x+l.w-7}
      }
      if(!thieve(this,e,dt)&&!cooperate(this,e,dt)&&!guard(this,e,dt)&&!(level.jobs&&work(this,e,dt))){
      if(!e.wind)e.x+=e.dx*dt*(e.carrying?85*this.mode.pace:e.speed)
      if(e.x<e.left||e.x>e.right){e.dx=e.x<e.left?1:-1;e.x=clamp(e.x,16,level.width-16)}
      }
      if(!e.help&&!e.slip&&!this.rush&&!this.hit&&near(p,e,19,25)){
        this.hit=1.85*this.mode.grace;this.hp--
        if(this.carried&&!e.carrying){
          this.carried--;e.carrying=true;e.dx=p.x<=e.x?1:-1
          this.event('theft')
        }else this.event('snow')
        if(!this.hp){this.status='lost';return}
      }
    }
    hazards(this,dt);obstacles(this,dt,hurt)
    if(level.jobs)fakes(this,dt)
    }
    if(this.stash.length)stashes(this)
    crewAboard(this,dt)
    if(this.flood){flood(this,dt);if(this.status!=='play')return}
    if(this.status!=='play')return
    this.items=this.items.filter(i=>{
      i.vy+=dt*460;i.y=Math.min(i.base,i.y+dt*i.vy)
      if(!(perks.has('magnet')?near(i,p,125,78):near(i,p,32,40)))return true
      this.carried++;this.event('paper')
      return false
    })
    this.scoop(held)
    if(held('KeyE')||this.nearElf()){
      if(held('KeyE')&&this.nearBoss()){
        this.gear.candy+=10
        // In a journey the way to the next room opens. Otherwise the level ends here.
        this.gear.gifts=this.carried
        if(this.linked&&level.exit){this.cleared=true;this.clearedAt=this.time;this.event('cleared',this.fight);this.fight=null;this.bolts=[]}
        else{this.status='won';this.event('level')}
      }
      else if(pressed('KeyE')&&!this.nearElf()){if(this.nearShop())this.event('shop');else if(level.doors)openDoor(this)}
    }
  }
}
