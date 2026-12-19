// Lantern ropes in the attic. They swing by the clock. Santa catches one in mid-air, rides it, and jumps off with its speed.
// Every lantern he grabs stays lit and lights that part of the attic.
import {stamp} from './pics.js'
import {paint} from './route.js'
const ink='#1d1022',HANDS=42
export const grip=(r,t)=>{
 const a=r.arc*Math.sin(t*r.rate+(r.offset||0)),w=r.arc*r.rate*Math.cos(t*r.rate+(r.offset||0))
 return {a,x:r.x+Math.sin(a)*r.len,y:r.y+Math.cos(a)*r.len,vx:Math.cos(a)*r.len*w,vy:-Math.sin(a)*r.len*w}
}
// Before the jump is read: a hanging Santa may always jump off, or drop with S.
export function letGo(g,pressed){
 const h=g.hang,p=g.player
 if(!h)return
 const jump=pressed('Space')||pressed('KeyW'),drop=pressed('KeyS')
 p.jumps=g.jumps
 if(!jump&&!drop&&!g.fight)return
 const q=grip(h,g.time);g.hang=null;g.lastRope={rope:h,until:g.time+.6};p.fling=q.vx*.6
 if(drop){p.jumps=g.jumps-1;p.vy=40}else g.event('boing')
}
// After Santa has moved.
export function swing(g,dt){
 const p=g.player,{ropes}=g.level
 if(!ropes)return
 if(p.ground)p.fling=0
 else if(p.fling)p.fling*=Math.exp(-dt*(Math.sign(p.vx)===-Math.sign(p.fling)?3:.5))
 if(!g.hang&&!p.ground&&!g.fight&&!g.rush)for(const r of ropes){
  if(g.lastRope?.rope===r&&g.time<g.lastRope.until)continue
  const q=grip(r,g.time)
  if(Math.abs(p.x-q.x)>21||Math.abs(p.y-HANDS-q.y)>25)continue
  g.hang=r;g.event('paper');if(!g.lanterns.has(r)){g.lanterns.add(r);g.event('lantern',r)}
  break
 }
 if(!g.hang)return
 const q=grip(g.hang,g.time),k=Math.min(1,dt*22)
 p.x+=(q.x-p.x)*k;p.y+=(q.y+HANDS-p.y)*k;p.vy=0;p.vx=0;p.fling=0;p.ground=false;p.on=null
}
// Cobweb curtains slow Santa down until a ribbon or a dash tears them.
export function webs(g){
 const p=g.player
 for(const w of g.webs){
  if(w.torn)continue
  const hit=g.shots.find(s=>Math.abs(s.x-w.x)<w.w/2+4&&s.y>w.y-w.h&&s.y<w.y),inside=Math.abs(p.x-w.x)<w.w/2+8&&p.y>w.y-w.h&&p.y<=w.y+2
  if(hit||inside&&g.rush){w.torn=g.time;if(hit)hit.age=9;g.event('paper');continue}
  if(inside){p.sticky=Math.max(p.sticky,.12);if(!w.told){w.told=true;g.event('hazard','Sticky! Ribbons cut cobwebs')}}
 }
}
export function drawRopes(c,g,cam=-1e9,W=2e9){
 const {rect,glow}=paint(c),t=g.time
 for(const w of g.webs||[]){
  if(w.x<cam-80||w.x>cam+W+80)continue
  const since=w.torn?t-w.torn:0;if(since>.6)continue
  c.save();c.globalAlpha=w.torn?1-since/.6:.85;c.strokeStyle='#e6e9ff';c.lineWidth=1.2
  const l=w.x-w.w/2,top=w.y-w.h,drop=since*60
  if(stamp(c,'web',w.torn?132:0,0,132,222,l,top+drop,w.w,w.h)){c.restore();continue}
  c.beginPath();for(let i=0;i<=5;i++){c.moveTo(w.x,top+drop);c.lineTo(l+w.w*i/5,w.y+drop)}
  for(let j=1;j<6;j++)for(let i=0;i<5;i++){const u=j/6,a=w.x+(l+w.w*i/5-w.x)*u,b=w.x+(l+w.w*(i+1)/5-w.x)*u,y=top+w.h*u+drop;c.moveTo(a,y);c.quadraticCurveTo((a+b)/2,y-6,b,y)}
  c.stroke();c.restore()
 }
 for(const r of g.level.ropes||[]){
  if(r.x<cam-200||r.x>cam+W+200)continue
  const q=grip(r,t),lit=g.lanterns?.has(r),n=Math.floor(r.len/9)
  rect(r.x-10,r.y-5,20,8,ink);rect(r.x-9,r.y-4,18,5,'#c98343')
  for(let i=0;i<n;i++){const u=i/n;rect(r.x+(q.x-r.x)*u-2,r.y+(q.y-r.y)*u-1,5,10,ink);rect(r.x+(q.x-r.x)*u-1,r.y+(q.y-r.y)*u-1,3,9,i%2?'#e2bd7a':'#b98a4a')}
  glow(q.x,q.y-20,lit?58+4*Math.sin(t*8+r.x):24,lit?'#ffc45a99':'#ffb04a55')
  c.save();c.translate(q.x,q.y);c.rotate(-q.a)
  if(stamp(c,'lantern',lit?66:0,0,66,120,-11,-37))c.restore()
  else{
  rect(-9,-34,18,24,ink);rect(-7,-32,14,20,lit?'#ffdf7a':'#5a4a5c');rect(-1,-32,2,20,ink);rect(-11,-37,22,5,ink);rect(-10,-36,20,3,'#c98a3c');rect(-11,-12,22,5,ink);rect(-10,-11,20,3,'#c98a3c')
  if(lit)rect(-3,-27,6,10,'#fff8d0')
  c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.arc(0,-1,7,0,7);c.stroke();c.strokeStyle='#ffd548';c.lineWidth=2.5;c.stroke();c.restore()
  }
  if(g.hang!==r&&Math.abs(g.player.x-r.x)<210&&!lit){const b=Math.round(Math.sin(t*6)*2);for(let i=0;i<6;i++)rect(q.x-i,q.y+20-i+b+6,i*2+1,1.4,'#ffe374')}
 }
}
