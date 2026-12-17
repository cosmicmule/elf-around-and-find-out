import {animateRug} from './parlor.js'
import {drawRoom} from './room.js'
import {santa,elf,gift,cookie} from './sprites.js'

const tree={x:415,y:120}, gold='#ffdf66', ice='#a0faff'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const rand=(a,b)=>a+Math.random()*(b-a)
function move(p,x,y) {
  p.x=clamp(p.x+x,85,418)
  p.y=clamp(p.y+y,100,246)
}
function label(c,text,x,y,color=gold,bubble=false) {
  c.font='bold 9px monospace'
  c.textAlign='center'
  const w=Math.ceil(c.measureText(text).width/2)+4
  x=clamp(Math.round(x),w+3,477-w)
  y=clamp(Math.round(y),45,248)
  if (bubble){
    c.fillStyle='#1d132a';c.fillRect(x-w-1,y-11,w*2+2,15)
    c.fillStyle=color;c.fillRect(x-w,y-10,w*2,13)
    c.fillRect(x-2,y+3,5,2)
    c.fillRect(x-1,y+5,3,2)
  }else{
    c.strokeStyle='#201229';c.lineWidth=3;c.lineJoin='round';c.strokeText(text,x,y)
  }
  c.fillStyle=bubble?'#241327':color
  c.fillText(text,x,y)
}

// Draw at integer pixel coordinates first so scaling keeps the sprite outlines crisp.
function actor(c,x,y,scale,render){
 const temp=actor.canvas??=document.createElement('canvas')
 if(temp.width!==128){temp.width=128;temp.height=96}
 const ink=temp.getContext('2d')
 ink.clearRect(0,0,128,96)
 render(ink)
 c.drawImage(temp,x-Math.round(64*scale),y-Math.round(64*scale),Math.round(128*scale),Math.round(96*scale))
}
export class Game {
  constructor({skills={},weapon='blaster',onEvent=()=>{}}={}){
    this.weapon=weapon
    this.onEvent=onEvent
    this.subtitles=true
    this.maxHp=5+(skills.health||0)
    this.hp=this.maxHp
    this.speed=85*(1+.08*(skills.speed||0))
    this.rate=1+.08*(skills.fire||0)
    this.power=1
    this.volley=0
    this.pierce=0
    this.reach=21
    this.time=this.xp=this.kills=0
    this.level=1
    this.xpNext=4
    this.status='play'
    this.choices=null
    this.enter(1)
  }

  enter(house){
    this.house=house
    this.goal=4+house
    this.carried=this.delivered=this.age=this.dash=this.boost=this.rush=this.reload=this.hit=0
    this.player={x:212,y:185,dx:1,dy:0}
    this.enemies=[];this.shots=[];this.items=[];this.effects=[]
    this.spawnTime=2;this.treatTime=5
    this.hp=Math.min(this.hp+2,this.maxHp)
    this.spawn(320,149,true)
    this.spawn(385,218,true)
    this.spawn(98,221,false)
    this.boss=null
    if(house===3){
      this.boss=this.spawn(338,181,false)
      Object.assign(this.boss,{boss:true,hp:36,maxHp:36,attack:2,speed:23})
    }
    if(house>1)this.onEvent('house',house)
  }

  spawn(x,y,carrying){
    const e={x,y,dx:-1,carrying,hp:this.house===1?2:3,speed:rand(21,30)+this.house*4,phase:rand(0,6),flash:0}
    this.enemies.push(e)
    return e
  }

  sound(name){this.onEvent('sound',name)}
  burst(p,color,text){
    if(text)this.effects.push({x:p.x,y:p.y-30,text,color,t:1,vx:0,vy:-19})
    for(let i=0;i<9;i++)this.effects.push({x:p.x,y:p.y-13,color,t:rand(.16,.43),vx:rand(-68,68),vy:rand(-80,18)})
  }

  upgrade(){
    const pool=[
      ['Heavy snow','+60% base damage','❄️',()=>this.power+=.6],
      ['Sugar rush','+30% fire rate','⚡',()=>this.rate+=.3],
      ['Jingle jog','+20% movement speed','🥾',()=>this.speed+=17],
      ['Extra cookies','+1 max HP and full heal','🍪',()=>this.hp=++this.maxHp],
      ['Twin tinsel','+2 angled projectiles','🎄',()=>this.volley++],
      ['Punch through','Pierce one more elf','🎯',()=>this.pierce++],
      ['Gift magnet','+30 pickup range','🧲',()=>this.reach+=30]
    ]
    this.level++
    this.xp-=this.xpNext
    this.xpNext+=2
    this.choices=Array.from({length:3},()=>{
      const [name,desc,icon,apply]=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
      return {name,desc,icon,apply}
    })
    this.status='upgrade'
    this.sound('level')
    this.onEvent('upgrade',this.choices)
  }

  choose(index){
    if(this.status!=='upgrade'||!this.choices[index])return
    this.choices[index].apply()
    this.choices=null
    this.status='play'
    this.hit=Math.max(.7,this.hit)
  }

  fire(p,angle){
    const shotgun=this.weapon==='shotgun', star=this.weapon==='star'
    this.reload=(shotgun?.43:star?.29:.2)/this.rate
    const count=this.volley+(shotgun?1:0)
    for(let i=-count;i<=count;i++){
      const a=angle+i*(shotgun?.24:.19)
      const v=shotgun?275:star?210:260
      this.shots.push({x:p.x,y:p.y-5,vx:v*Math.cos(a),vy:v*Math.sin(a),
        t:shotgun?.56:1.9,damage:this.power*(star?1.6:1),
        left:this.pierce+(star?3:1),hits:new Set(),star})
    }
    this.sound('blaster')
  }

  controls(dt,keys){
    const p=this.player
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
    const x=axis('KeyD','KeyA'), y=axis('KeyS','KeyW')
    const dx=axis('ArrowRight','ArrowLeft'),dy=axis('ArrowDown','ArrowUp')
    const len=Math.hypot(x,y)||1
    p.moving=!!(x||y)
    if(dx||dy){
      const a=Math.atan2(dy,dx)
      p.dx=Math.cos(a);p.dy=Math.sin(a)
      if(this.reload<=0)this.fire(p,a)
    }else if(p.moving){p.dx=x/len;p.dy=y/len}
    if(keys.has('Space')&&!this.dash&&!this.space){
      this.dash=1.6;this.rush=.15
      this.mx=p.moving?x/len:p.dx;this.my=p.moving?y/len:p.dy
      this.sound('dash')
    }
    this.space=keys.has('Space')
    if(this.rush){
      this.effects.push({x:p.x,y:p.y-7,color:ice,vx:0,vy:0,t:.23})
      move(p,this.mx*dt*345,this.my*dt*345)
    }else{
      const step=this.speed*dt*(this.boost?1.55:1)/len
      move(p,x*step,y*step)
    }
    if(keys.has('KeyE')&&this.carried&&dist(p,tree)<36){
      this.delivered+=this.carried
      this.burst(tree,gold,'+'+this.carried+' DELIVERED')
      this.carried=0
      this.sound('delivery')
      this.rugTime=this.time
    }
  }

  actors(dt){
    const p=this.player
    for(const e of this.enemies){
      e.flash=Math.max(0,e.flash-dt)
      const flee=e.carrying
      const tx=flee?58:p.x,ty=flee?172+56*Math.sin(e.phase+this.age*.7):p.y
      const d=Math.hypot(tx-e.x,ty-e.y)||1
      e.dx=tx<e.x?-1:1
      const step=dt*e.speed*(e.flash?.2:1)
      e.x+=(tx-e.x)*step/d;e.y+=(ty-e.y)*step/d
      if(flee&&e.x<75){
        this.burst(e,gold,'GOT AWAY!')
        this.sound('theft');e.gone=true
      }
      if(e.boss&&(e.attack-=dt)<=0){
        e.attack=e.hp<18?1.65:2.3
        const aim=Math.atan2(p.y-e.y,p.x-e.x)
        for(let i=-2;i<=2;i++){
          const a=aim+i*.44
          this.shots.push({x:e.x,y:e.y,vx:88*Math.cos(a),vy:88*Math.sin(a),enemy:true,t:5})
        }
      }
      if(dist(p,e)<(e.boss?27:19))this.hurt()
    }
    this.enemies=this.enemies.filter(e=>!e.gone)
    this.spawnTime-=dt
    if(this.spawnTime<=0&&this.enemies.length<9){
      this.spawnTime=2.24-this.house*.35
      const need=this.goal-this.delivered-this.carried-this.items.filter(i=>!i.cookie).length
      const thieves=this.enemies.filter(e=>e.carrying).length
      const steal=need>thieves&&(thieves===0||Math.random()<.65)
      this.spawn(steal||p.x<240?419:83,rand(110,240),steal)
    }
  }

  hurt(){
    if(this.hit||this.rush)return
    this.hp--;this.hit=1.35
    this.burst(this.player,'#ff8872','OUCH!')
    this.sound('snow')
  }

  projectiles(dt){
    for(const s of this.shots){
      s.t-=dt;s.x+=dt*s.vx;s.y+=dt*s.vy
      if(s.enemy){
        if(dist(s,this.player)<15){this.hurt();s.t=0}
        continue
      }
      if(s.star&&(s.x<35||s.x>455)&&!s.bounced){s.vx*=-1;s.bounced=true}
      for(const e of this.enemies){
        if(e.hp<=0||s.hits.has(e)||dist(s,e)>(e.boss?29:18))continue
        e.hp-=s.damage;e.flash=.11;s.hits.add(e)
        this.burst(e,ice)
        this.sound('snow')
        if(e.hp<=0){
          this.kills++;this.xp++
          if(e.carrying){
            this.items.push({x:e.x,y:e.y})
            this.sound('paper')
          }
          if(e.boss){
            this.boss=null;this.burst(e,gold,'BARRY RESIGNS!')
          }
        }
        if(--s.left<=0){s.t=0;break}
      }
    }
    this.enemies=this.enemies.filter(e=>e.hp>0)
    this.shots=this.shots.filter(s=>s.t>0&&s.x>18&&s.x<462&&s.y>68&&s.y<265)
  }

  pickups(dt){
    if((this.treatTime-=dt)<=0){
      this.treatTime=12
      this.items=this.items.filter(i=>!i.cookie)
      this.items.push({x:rand(118,305),y:rand(144,224),cookie:true,air:.85})
    }
    this.items=this.items.filter(i=>{
      if(i.air>0){i.air-=dt;return true}
      const d=dist(this.player,i)
      if(d>this.reach)return true
      if(i.cookie){
        this.boost=7;this.hp=Math.min(this.maxHp,this.hp+1)
        this.sound('cookie');this.burst(this.player,gold,'TURBO BISCUIT!')
      }else{
        this.carried++;this.sound('paper');this.burst(i,gold,'+1 GIFT')
      }
      return false
    })
  }

  update(dt,keys){
    if(this.status!=='play')return
    dt=Math.min(.05,dt)
    if(this.time===0&&dt>0)this.onEvent('voice')
    this.time+=dt;this.age+=dt
    for(const k of ['dash','rush','boost','hit','reload'])this[k]=Math.max(0,this[k]-dt)
    this.effects=this.effects.filter(f=>{
      f.x+=dt*f.vx;f.y+=dt*f.vy;if(!f.text)f.vy+=dt*180
      return (f.t-=dt)>0
    })
    this.controls(dt,keys)
    this.actors(dt)
    this.projectiles(dt)
    this.pickups(dt)
    if(this.hp<=0)this.status='lost'
    else if(this.delivered>=this.goal&&!this.boss){
      if(this.house<3){this.enter(this.house+1);return}
      this.status='won'
    }
    if(this.status!=='play'){
      const {kills,house,level,delivered}=this
      this.onEvent(this.status,{kills,house,level,delivered})
    }else if(this.xp>=this.xpNext)this.upgrade()
  }

  draw(c){
    const p=this.player,t=this.time
    c.save()
    c.imageSmoothingEnabled=false
    drawRoom(c,this.house,t)
    animateRug(c,t,Math.max(0,1-(t-(this.rugTime??-5))*.65))
    for(const i of this.items){
      const air=Math.max(0,i.air||0)/.85
      const x=Math.round(i.x*(1-air)+90*air)
      const y=Math.round(i.y*(1-air)+86*air-52*Math.sin(Math.PI*air)+2*Math.sin(5*t))
      c.fillStyle=gold
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4+t
        c.fillRect(Math.round(i.x+14*Math.cos(a)),Math.round(i.y+6*Math.sin(a)),2,2)
      }
      if(i.cookie){
        cookie(c,x,y)
        label(c,'+ SPEED',x,y-19)
      }else gift(c,x,y)
    }
    for(const e of [...this.enemies,p].sort((a,b)=>a.y-b.y)){
      const x=Math.round(e.x),y=Math.round(e.y)
      c.save()
      if(e===p){
        if(this.hit&&Math.floor(t*14)%2)c.globalAlpha=.48
        actor(c,x,y,1.5,a=>santa(a,64,64,p.dx,p.dy,p.moving,t,this.weapon))
      }else{
        if(e.flash)c.globalAlpha=.58
        if(e.boss){
          c.translate(x,y);c.scale(1.6,1.6)
          elf(c,0,0,e.dx,true,t,false)
          c.fillStyle=gold
          c.fillRect(-6,-34,13,4)
          for(let j=-6;j<7;j+=5)c.fillRect(j,-37,3,4)
        }else {actor(c,x,y,1.25,a=>elf(a,64,64,e.dx,true,t,e.carrying))}
      }
      c.restore()
    }
    for(const s of this.shots){
      c.save()
      c.translate(Math.round(s.x),Math.round(s.y)-14)
      c.fillStyle=s.enemy?'#8e1234':'#3c68ca'
      c.fillRect(-4,-3,8,6);c.fillRect(-3,-4,6,8)
      c.fillStyle=s.enemy?'#ff592d':ice
      c.fillRect(-3,-3,6,5)
      c.fillStyle=s.enemy?gold:'#fff';c.fillRect(-2,-2,3,3)
      if(s.star){
        c.rotate(t*15);c.fillStyle=gold
        c.fillRect(-7,-1,14,3);c.fillRect(-1,-7,3,14)
      }
      c.restore()
    }
    for(const f of this.effects){
      if(f.text)label(c,f.text,f.x,f.y,f.color)
      else{
        c.fillStyle=f.color
        c.fillRect(Math.round(f.x),Math.round(f.y),2,2)
      }
    }
    if(this.carried){
      const near=dist(p,tree)<36
      label(c,near?'[E] DELIVER':'TO TREE!',tree.x,near?140:85+2*Math.sin(6*t),gold,true)
    }
    if(this.boost)label(c,'SPEED '+Math.ceil(this.boost),p.x,p.y-60,ice)
    if(this.subtitles&&t<7.88){
      const who=t<3.4?(this.enemies.find(e=>e.carrying)||{x:248,y:112}):p
      const text=t<1.8?'Quick! Hide the presents!':t<3.4?"He's coming down the chimney!":t<5.6?'Lovely idea.':'Who do you think put them there?'
      label(c,text,who.x,who.y-(who===p?71:49),'#fff4d9',true)
    }
    c.restore()
  }
}
