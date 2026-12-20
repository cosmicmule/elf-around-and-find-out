// Some elves carry a peppermint shield (Manny, 2026-12-19: the elves need a defence against ribbons).
// Ribbons bounce off the front. It breaks after a few, and it does nothing from behind, from above or against Mrs. Claus's weapons.
const id=g=>g.gear.mode==='easy'?'easy':g.gear.mode==='hard'?'hard':'normal'
const SHARE={easy:.1,normal:.18,hard:.25},HOLD={easy:2,normal:3,hard:4}
// Handed out evenly. Throwers and jumpers need their hands free. The first level has half as many.
export function arm(g){
 if(g.level.ride||g.level.fly)return
 const able=g.enemies.filter(e=>!e.weapon&&e.voice!==1&&e.voice!==2&&!e.flight)
 const want=Math.round(g.enemies.length*SHARE[id(g)]*(g.level.id==='cellar'?.5:1))
 for(let i=0;i<Math.min(want,able.length);i++){const e=able[Math.floor((i+.5)*able.length/want)]||able[i];e.shield=e.sturdy=HOLD[id(g)]}
}
// It is only up while the elf has nothing else to do.
export const raised=e=>e.shield>0&&!e.stun&&!(e.daze>0)&&!e.carrying&&!e.help&&!e.hopx&&!e.vy&&!e.wind&&!e.slip&&!e.rushAt
export function blocks(g,e,s){
 if(!raised(e)||s.vx*e.dx>=0||Math.abs(s.vy)>Math.abs(s.vx)*1.2)return false
 e.shield--;e.knock=g.time
 s.spent=true;s.vx*=-.45;s.vy=-110;s.age=Math.max(s.age,.95)
 g.event(e.shield?'block':'shattered',e)
 return true
}
// Comes at Santa behind the shield. It turns round slowly, so a jump over its head leaves the back open.
export function guard(g,e,dt){
 const p=g.player,d=p.x-e.x
 if(!raised(e)||Math.abs(d)>210||Math.abs(p.y-e.y)>70||e.rev>0||e.charge>0)return false
 if(d*e.dx<0){
  e.turn=(e.turn??0)+dt
  if(e.turn>.75/(g.mode.wits??1)){e.turn=0;e.dx*=-1}
  return true
 }
 e.turn=0
 if(g.time-(e.knock??-9)>.35)e.x=Math.max(Math.min(e.x,e.left),Math.min(Math.max(e.x,e.right),e.x+e.dx*dt*e.speed*.8))
 return true
}
export function drawShield(c,e,t){
 if(!raised(e))return
 const hit=Math.max(0,1-(t-(e.knock??-9))*5),q=10.5
 c.save();c.translate(Math.round(e.x+e.dx*(14-hit*4)),Math.round(e.y-15));c.scale(.72,1)
 c.fillStyle='#24152a';c.beginPath();c.arc(0,0,q+2,0,7);c.fill()
 for(let i=0;i<10;i++){c.fillStyle=hit>.5?'#fff':i%2?'#fff6ec':'#e8324a';c.beginPath();c.moveTo(0,0);c.arc(0,0,q,i*Math.PI/5+.2,(i+1)*Math.PI/5+.2);c.fill()}
 c.fillStyle='#24152a';c.beginPath();c.arc(0,0,3.6,0,7);c.fill();c.fillStyle='#ffca62';c.beginPath();c.arc(0,0,2.6,0,7);c.fill()
 // A crack for every ribbon it has stopped.
 c.strokeStyle='#24152a';c.lineWidth=1.4
 for(let i=0;i<e.sturdy-e.shield;i++){const a=i*2.3+.7;c.beginPath();c.moveTo(Math.cos(a)*q,Math.sin(a)*q);c.lineTo(Math.cos(a+.5)*q*.55,Math.sin(a+.5)*q*.55);c.lineTo(Math.cos(a-.1)*q*.25,Math.sin(a-.1)*q*.25);c.stroke()}
 c.restore()
}
