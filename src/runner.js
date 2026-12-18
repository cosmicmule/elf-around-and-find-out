import {tactics,cooperate} from './elf-team.js'
import {blockMovement,hazards,hurt} from './hazards.js'
import {parlor,floor,icy,blowing,roam} from './levels.js'
import {rallies} from './kevin.js'
import {boss,startBoss} from './boss.js'
import {modes,layout} from './difficulty.js'
import {checkpoints} from './checks.js'
import {ambushes,bounds,callOff} from './ambush.js'
import {obstacles,setUp,gone,spillAt,brittle} from './obstacles.js'
import {work,fakes,slide,settle,interrupt} from './jobs.js'

// Voice doubles as the outfit. Alternate so every room mixes the cast.
const cast=[6,3,1,4,2,5]
export const yells=['NOOOOO!','HELP ME!','STAY THE COURSE!']
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const near=(a,b,w,h)=>Math.abs(a.x-b.x)<=w&&Math.abs(a.y-b.y)<=h

export class Runner{
  constructor(event=()=>{},level=parlor,gear={candy:0,perks:new Set()}){
    this.gear=gear;this.mode=modes[gear.mode]||modes.normal;this.max=this.mode.hearts+gear.perks.has('heart');this.bolts=[];this.check={x:62,y:floor}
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
    this.lifts=(level.lifts||[]).map(l=>({...l,home:l.x,y:l.low}));setUp(this)
    for(const d of level.drops||[])delete d.broken;this.baubles=[];this.pops=[];this.throwDelay=2.5;this.tosses=0
    this.player={x:62,y:floor,dx:1,dy:0,moving:false,vx:0,sticky:0,vy:0,ground:true,jumps:this.jumps,facing:1}
    this.enemies=[]
    this.shots=[]
    this.items=[]
    this.last=new Set()
    const add=(x,y,left,right)=>this.enemies.push({voice:cast[this.enemies.length%cast.length],x,y,dx:-1,stun:0,carrying:false,left,right,home:y,vy:0,speed:(44+Math.random()*18)*this.mode.pace})
    if(level.spawns){
      for(const s of level.spawns){
        const e={...s,dx:-1,stun:0,carrying:false,vy:0,speed:(42+Math.random()*16)*this.mode.pace}
        settle(this,e);this.enemies.push(e)
      }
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
    if(this.fight)startBoss(this)
  }
  // Smaller groups still need to fund the cupboard.
  pay(e){
    this.gear.candy+=10;this.event('candy',e)
  }
  nearShop(){const s=this.level.shop;return !this.fight&&!this.cleared&&!this.ambush&&s&&near(s,this.player,20,20)}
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
        this.event('panic',e)
      }
    }
    e.stun=4;e.color=color
    if(this.level.jobs)interrupt(this,e,push)
    this.event('snow')
    if(!e.carrying)return
    e.carrying=false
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
  }

  step(dt,keys){
    this.time+=dt
    for(const key of ['hit','rush','dash','cool'])this[key]=Math.max(0,this[key]-dt)
    const held=k=>keys.has(k)
    const pressed=k=>held(k)&&!this.last.has(k)
    const p=this.player
    const run=+held('KeyD')-held('KeyA')
    p.moving=!!run||!!this.rush
    if(run)p.facing=run
    const ax=+held('ArrowRight')-held('ArrowLeft'),ay=+held('ArrowDown')-held('ArrowUp')
    const aim=Math.hypot(ax,ay)
    p.dx=aim?ax/aim:p.facing
    p.dy=aim?ay/aim:0
    if(pressed('KeyS')&&p.ground&&p.y<floor){
      p.y+=3;p.ground=false;p.vy=65;p.jumps=this.jumps-1
    }else if((pressed('Space')||pressed('KeyW'))&&p.jumps){
      p.vy=-286;p.jumps--;p.ground=false
      this.rush=0
    }
    if((pressed('ShiftLeft')||pressed('ShiftRight'))&&!this.dash){
      this.dash=1.15;this.rush=.145;this.direction=p.facing;p.vy=0;this.event('dash')
    }
    const oldX=p.x,{level}=this,{platforms}=level,top=level.top||0,edge=level.inset||21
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
    p.x=clamp(p.x+dt*(this.rush?450*this.direction:p.vx),(this.fight||this.cleared)&&!level.tall?level.arena.x+20:edge,(level.boss&&level.end||level.width)-edge)
    if(this.ambush){const [l,r]=bounds(this.ambush);p.x=clamp(p.x,l+20,r-20)}
    if(!this.rush)p.vy+=dt*584
    // Warm air carries a jumping Santa. Holding S lets him sink.
    if(!p.ground&&!held('KeyS')&&level.drafts?.some(d=>blowing(d,this.time)&&p.x>d.x-5&&p.x<d.x+d.w+5&&p.y>d.top&&p.y<=d.bottom+3)){
      if(p.vy>-185)p.vy=Math.max(-185,p.vy-dt*1500)
      p.jumps=Math.max(1,p.jumps)
    }
    const old=p.y
    p.y+=dt*p.vy;if(p.y<top+78){p.y=top+78;p.vy=0}
    p.ground=false;p.on=null
    let surface=floor
    for(const l of platforms){
      if(l.crumble&&gone(this,l)||l.down)continue
      if(old<=l.y&&p.y>=l.y&&p.x>=l.x-4&&p.x<=l.x+l.w+4)surface=Math.min(surface,l.y)
    }
    for(const l of this.lifts){
      if(old<=l.y+1.2&&p.vy>=0&&p.y>=l.y&&p.x>=l.x-4&&p.x<=l.x+l.w+4&&l.y<surface){surface=l.y;p.on=l}
    }
    if(p.y>=surface){
      p.y=surface;p.vy=0;p.jumps=this.jumps;p.ground=true
      for(const l of platforms)if(l.crumble&&l.y===surface&&!p.on&&p.x>=l.x-4&&p.x<=l.x+l.w+4&&!this.crumbs.has(l)){this.crumbs.set(l,this.time);this.event('paper')}
    }else{
      p.on=null
      if(p.jumps===this.jumps)p.jumps--
    }

    const reached=p.x
    blockMovement(this,oldX,old)
    if(p.x!==reached)p.vx=0
    if(aim&&!this.cool){
      this.cool=.245
      const angle=Math.atan2(p.dy,p.dx)
      for(const offset of perks.has('fan')?[0,-.28,.28]:[0]){
        const dx=Math.cos(angle+offset),dy=Math.sin(angle+offset)
        this.shots.push({x:p.x+dx*13,y:p.y-19+dy*13,vx:dx*266,vy:dy*266,color:this.serial++%5,trail:[],age:0})
      }
      this.event('blaster')
    }
    this.shots=this.shots.filter(s=>{
      s.trail.push({x:s.x,y:s.y})
      if(s.trail.length>21)s.trail.shift()
      const curl=4.6*(Math.sin((s.age+dt)*35)-Math.sin(s.age*35))
      s.age+=dt
      s.x+=dt*s.vx-curl*s.vy/266
      s.y+=dt*s.vy+curl*s.vx/266
      const e=this.enemies.find(e=>Math.abs(s.x-e.x)<16&&Math.abs(s.y-e.y+15)<19&&e.stun<3.4)
      if(e){
        this.wrap(e,s.color,s.vx*.62)
        return false
      }
      return s.age<1.25&&s.x>0&&s.x<(level.end||level.width)&&s.y>top&&s.y<floor+3
    })

    if(this.cookie&&!this.cookie.taken&&near(this.cookie,p,22,26)){this.cookie.taken=true;this.event('life')}
    checkpoints(this);ambushes(this)
    const there=level.tall?p.y<=level.arena.y+2:p.x>(level.boss?level.arena.x+26:level.width-40)
    if(there&&!level.boss){this.status='won';this.event('level');return}
    if(!this.warned&&!this.fight&&(level.tall?p.y<level.arena.y+190:p.x>level.arena.x-330)){this.warned=true;this.event('ready')}
    if(there&&!this.fight&&!this.cleared){
      // Gifts that elves still hold when the gate shuts are gone.
      this.lost=this.gifts-this.carried;this.items=[]
      this.hp=this.max
      this.check={x:level.tall?p.x:level.arena.x+40,y:level.arena.y};startBoss(this)
    }
    if(this.cleared&&Math.abs(p.x-level.exit.x)<16&&p.y>level.exit.y-30){this.status='won';return}
    brittle(this,dt)
    if(this.fight){boss(this,dt,hurt);rallies(this,dt);if(this.status!=='play')return}
    else rallies(this,dt)
    tactics(this,dt)
    for(const e of this.enemies){
      if(e.y!==e.home||e.vy){
        e.vy+=dt*530;e.y+=dt*e.vy
        if(e.y>=e.home&&e.vy>=0){e.y=e.home;e.vy=0}
      }
      if(e.stun>0){
        if(level.jobs)slide(this,e,dt)
        e.stun=Math.max(0,e.stun-dt)
        if(!e.stun&&level.jobs)settle(this,e)
        continue
      }
      if(e.carrying&&!e.hopx&&e.y===e.home&&e.home===floor){
        const l=platforms.find(l=>!l.crumble&&l.w>60&&l.y>160&&l.y<floor&&e.x>l.x+8&&e.x<l.x+l.w-8)
        if(l){e.home=l.y;e.vy=-288;e.left=l.x+7;e.right=l.x+l.w-7}
      }
      if(!cooperate(this,e,dt)&&!(level.jobs&&work(this,e,dt))){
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
    if(this.status!=='play')return
    this.items=this.items.filter(i=>{
      i.vy+=dt*460;i.y=Math.min(i.base,i.y+dt*i.vy)
      if(!(perks.has('magnet')?near(i,p,125,78):near(i,p,32,40)))return true
      this.carried++;this.event('paper')
      return false
    })
    if(held('KeyE')||this.nearElf()){
      this.enemies=this.enemies.filter(e=>{
        if(!this.canBag(e))return true
        this.bagged++;this.pay(e);this.caught.add(e.voice);this.event("scoop",e);this.event('paper')
        if(this.bagged%4===0&&this.hp<this.max){this.hp++;this.event('cookie')}
        return false
      })
      if(held('KeyE')&&this.nearBoss()){
        this.gear.candy+=10
        // In a journey the way to the next room opens. Otherwise the level ends here.
        this.gear.gifts=this.carried
        if(this.linked&&level.exit){this.cleared=true;this.event('cleared',this.fight);this.fight=null;this.bolts=[]}
        else{this.status='won';this.event('level')}
      }
      else if(pressed('KeyE')&&this.nearShop()&&!this.nearElf())this.event('shop')
    }
  }
}
