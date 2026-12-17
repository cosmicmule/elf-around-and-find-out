import {tactics,cooperate} from './elf-team.js'
import {toys,blockMovement,hazards} from './hazards.js'
import {platforms,trees} from './route.js'

const floor=244
// Voice doubles as the outfit. Alternate so every room mixes the cast.
const cast=[0,3,1,4,2,5]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const near=(a,b,w,h)=>Math.abs(a.x-b.x)<=w&&Math.abs(a.y-b.y)<=h

export class Runner{
  constructor(event=()=>{}){
    this.event=event
    this.time=this.hit=this.dash=this.rush=this.cool=this.serial=0
    this.bagged=this.delivered=0
    this.trees=trees.map(t=>({...t,count:0}))
    this.carried=this.trees.length*3
    this.status='play'
    this.hp=5;this.nextRush=2.9;this.endRush=0
    this.toys=toys();this.baubles=[];this.pops=[];this.throwDelay=2.5;this.tosses=0
    this.player={x:62,y:floor,dx:1,dy:0,moving:false,vy:0,ground:true,jumps:2,facing:1}
    this.enemies=[]
    this.shots=[]
    this.items=[]
    this.last=new Set()
    const add=(x,y,left,right)=>this.enemies.push({voice:cast[this.enemies.length%cast.length],x,y,dx:-1,stun:0,carrying:false,left,right,home:y,vy:0,speed:38+Math.random()*16})
    for(let i=0;i<5;i++){
      const x=i*480
      add(x+249,floor,x+164,x+412)
      if(i>0)add(x+89,floor,x+25,x+160)
      for(const ledge of platforms.filter(l=>l.x>=x&&l.x<x+480&&l.y<floor)){
        if(ledge.y<165||ledge.x-x>300)add(ledge.x+ledge.w*.5,ledge.y,ledge.x+8,ledge.x+ledge.w-8)
      }
    }
  }

  nearElf(){return this.enemies.find(e=>e.stun>0&&near(e,this.player,34,30))}
  nearTree(){return this.trees.find(t=>t.count<3&&near(t,this.player,39,37))}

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
      p.y+=3;p.ground=false;p.vy=65;p.jumps=1
    }else if((pressed('Space')||pressed('KeyW'))&&p.jumps){
      p.vy=-286;p.jumps--;p.ground=false
      this.rush=0
    }
    if((pressed('ShiftLeft')||pressed('ShiftRight'))&&!this.dash){
      this.dash=1.15;this.rush=.145;this.direction=p.facing;p.vy=0;this.event('dash')
    }
    const oldX=p.x
    p.x=clamp(p.x+dt*(this.rush?450*this.direction:run*128),21,2379)
    if(!this.rush)p.vy+=dt*584
    const old=p.y
    p.y+=dt*p.vy;if(p.y<78){p.y=78;p.vy=0}
    p.ground=false
    let surface=floor
    for(const l of platforms){
      if(old<=l.y&&p.y>=l.y&&p.x>=l.x-4&&p.x<=l.x+l.w+4)surface=Math.min(surface,l.y)
    }
    if(p.y>=surface){
      p.y=surface;p.vy=0;p.jumps=2;p.ground=true
    }else if(p.jumps===2)p.jumps=1

    blockMovement(this,oldX,old)
    if(aim&&!this.cool){
      this.cool=.245
      const color=this.serial++%5
      this.shots.push({x:p.x+p.dx*13,y:p.y-19+p.dy*13,vx:p.dx*266,vy:p.dy*266,color,trail:[],age:0})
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
        e.stun=4;e.color=s.color
        this.event('snow')
        if(e.carrying){
          e.carrying=false
          this.items.push({x:e.x,y:e.y,base:e.home,vy:-64})
          this.event('paper')
        }
        return false
      }
      return s.age<1.25&&s.x>0&&s.x<2400&&s.y>0&&s.y<floor+3
    })

    tactics(this,dt)
    for(const e of this.enemies){
      if(e.y!==e.home||e.vy){
        e.vy+=dt*530;e.y+=dt*e.vy
        if(e.y>=e.home&&e.vy>=0){e.y=e.home;e.vy=0}
      }
      if(e.stun>0){e.stun=Math.max(0,e.stun-dt);continue}
      if(e.carrying&&e.y===e.home&&e.home===floor){
        const l=platforms.find(l=>l.y>160&&l.y<floor&&e.x>l.x+8&&e.x<l.x+l.w-8)
        if(l){e.home=l.y;e.vy=-288;e.left=l.x+7;e.right=l.x+l.w-7}
      }
      if(!cooperate(this,e,dt)){
      if(!e.wind)e.x+=e.dx*dt*(e.carrying?85:e.speed)
      if(e.x<e.left||e.x>e.right){e.dx=e.x<e.left?1:-1;e.x=clamp(e.x,16,2384)}
      }
      if(!e.help&&!this.rush&&!this.hit&&near(p,e,19,25)){
        this.hit=1.85;this.hp--
        if(this.carried&&!e.carrying){
          this.carried--;e.carrying=true;e.dx=p.x<=e.x?1:-1
          this.event('theft')
        }else this.event('snow')
        if(!this.hp){this.status='lost';return}
      }
    }
    hazards(this,dt)
    if(this.status!=='play')return
    this.items=this.items.filter(i=>{
      i.vy+=dt*460;i.y=Math.min(i.base,i.y+dt*i.vy)
      if(!near(i,p,32,40))return true
      this.carried++;this.event('paper')
      return false
    })
    if(held('KeyE')){
      this.enemies=this.enemies.filter(e=>{
        if(!e.stun||!near(e,p,34,30))return true
        this.bagged++;this.event("scoop",e);this.event('paper')
        if(this.bagged%3===0&&this.hp<5){this.hp++;this.event('cookie')}
        return false
      })
      for(const t of this.trees){
        if(!near(t,p,39,37)||!this.carried||t.count===3)continue
        const n=Math.min(3-t.count,this.carried)
        this.carried-=n;this.delivered+=n;t.count+=n
        this.event('delivery')
        if(this.delivered===9){this.status='won';this.event('level')}
      }
    }
  }
}
