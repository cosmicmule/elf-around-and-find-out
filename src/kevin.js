// Kevin runs the rebellion. He pops out of a round hatch, leads a chant about
// the room's demand and ducks back in. Santa cannot reach him before the finale.
import {elf,flap} from './sprites.js'
import {kevinLine,kevinTimes} from './elf-lines.js'
import {spoken,canSay} from './speech.js'
// Each line lasts as long as its clip, or long enough to read if it is not recorded.
const span=say=>say[0]==='+'?Math.max(1.6,(spoken(say,'crew')?.seconds??1.5)+.3):Math.max(1.7,(kevinTimes[kevinLine(say)]??spoken(say,'kevin')?.seconds??1.1+say.length*.045)+.3)
function lineAt(say,t){let i=0;while(i<say.length&&t>=span(say[i]))t-=span(say[i++]);return i}
const total=say=>say.reduce((n,s)=>n+span(s),0)
export const beat=r=>r.spot.say[lineAt(r.spot.say,r.t)]
// Elves the player can see who are free to talk. Kevin only speaks to an audience (Manny).
// Flat rooms fit on the screen from floor to ceiling. Tall ones scroll with Santa.
const seen=(g,q)=>Math.abs(q.x-g.player.x)<(g.level.ride?235:285)&&(!g.level.tall||Math.abs(q.y-g.player.y)<145)
const audience=(g,say)=>g.enemies.filter(e=>!e.stun&&!e.help&&seen(g,e)&&(!say||canSay(say,e.voice)))
export function rallies(g,dt){
 const p=g.player,r=g.rally
 if(!r){
  const spot=g.level.rallies?.find(s=>!g.rallied.has(s)&&!s.boss===!g.fight&&(s.boss?g.fight.state!=='enter':Math.abs(s.x-p.x)<205&&Math.abs(s.y-p.y)<(g.level.tall?155:270)&&s.say.every(l=>l[0]!=='+'||audience(g,l).length)))
  if(!spot||g.quiet&&!g.quiet())return
  g.rallied.add(spot);g.rally={spot,t:0,line:-1,who:{voice:0,x:spot.x,y:spot.y+45}}
  return
 }
 r.t+=dt
 const line=lineAt(r.spot.say,r.t)
 if(line===r.line)return
 r.line=line
 const say=r.spot.say[line]
 if(!say){if(r.t>total(r.spot.say)+.4)g.rally=null;else r.line=line-1;return}
 if(say[0]!=='+'){if(line===0)g.event('megaphone');g.event('chant',{i:kevinLine(say),say,who:r.who});return}
 // One elf answers, with a hop. The nearest goes first, and somebody else takes the next line.
 const far=e=>Math.hypot(e.x-p.x,(e.y-p.y)*1.8) // The view is wider than it is tall.
 const near=audience(g,say).sort((a,b)=>far(a)-far(b)),before=r.crowd
 const e=r.crowd=near.find(q=>q!==before&&q.voice!==before?.voice)||near.find(q=>q!==before)||near[0]
 if(!e){r.t=total(r.spot.say);return} // Everybody is tied up, so Kevin gives up and ducks back in.
 if(!e.carrying&&!e.slip&&!e.hopx&&!e.squat&&!e.vy&&e.y===e.home)e.vy=-95
 g.event('answer',{say,who:e})
}
// Shut hatches are part of the wall. An open one goes over everything, dark rooms included (Manny, 2026-12-20).
export function drawKevin(c,g,t,front=false){
 for(const s of g.level.rallies||[]){
  if(front!==(g.rally?.spot===s))continue
  const r=g.rally?.spot===s?g.rally:null,end=total(s.say)
  const open=r?Math.max(0,Math.min(1,r.t*5,(end+.4-r.t)*4)):0
  c.save();c.translate(s.x,s.y+(s.balloon?Math.sin(t*1.6)*4:0))
  // A small hatch fits the dial of a clock. Kevin himself hardly shrinks, so he leans out of it.
  const big=s.size?1.36:1;if(s.size)c.scale(s.size,s.size)
  if(s.balloon){ // In the sky his hatch hangs under a striped balloon.
   for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff4d2':'#e8324a';c.beginPath();c.moveTo(0,-22);c.ellipse(0,-58,36,40,0,Math.PI*2*i/8,Math.PI*2*(i+1)/8);c.fill()}
   c.strokeStyle='#24152a';c.lineWidth=2;c.beginPath();c.ellipse(0,-58,36,40,0,0,7);c.stroke()
  }
  const disc=(q,color)=>{c.fillStyle=color;c.beginPath();c.arc(0,0,q,0,7);c.fill()}
  disc(25,'#24152a');disc(23.5,'#c98a3c');disc(20.5,'#24152a');disc(19,'#4a2138')
  for(let j=0;j<8;j++){
   const x=Math.cos(j*Math.PI/4)*22,y=Math.sin(j*Math.PI/4)*22
   c.fillStyle='#60321d';c.fillRect(x-1,y-1,2,2)
   c.fillStyle='#ffe8a3';c.fillRect(x-1,y-1,1.5,1)
  }
  c.save();c.beginPath();c.rect(-40,-60,80,60);c.arc(0,0,19,0,Math.PI);c.clip()
  if(open){
   c.fillStyle='#8e3a3f';for(let i=-2;i<3;i++)c.fillRect(i*8-1,-17,3,36)
   c.save();c.translate(-3,(s.size?25:19)+(1-open)*38+Math.round(Math.sin(t*9)));c.scale(1.12*big,1.12*big)
   elf(c,0,0,g.player.x<s.x?-1:1,false,t,false,0,flap(beat(r)&&beat(r)[0]!=='+'));c.restore()
  }
  c.restore()
  if(open<1){ // Shutters slide shut from both sides.
   c.save();c.beginPath();c.arc(0,0,19,0,7);c.clip()
   for(const q of [-1,1]){
    c.fillStyle='#7d3b2c';c.fillRect(q<0?-20-open*20:open*20,-20,20,40)
    const x=q<0?-19-open*20:1+open*20
    for(let y=-19;y<18;y+=7){
     c.fillStyle='#45212a';c.fillRect(x,y,18,1)
     c.fillStyle='#c37343';c.fillRect(x,y+1,18,1)
     c.fillStyle='#a85c3b';c.fillRect(x,y+2,18,2)
     c.fillStyle='#612b22';c.fillRect(x+5,y+4,7,1)
    }
    c.fillStyle='#361926';c.fillRect(x+(q<0?13:2),-3,4,7)
    c.fillStyle='#ffca62';c.fillRect(x+(q<0?14:3),-2,2,5)
   }
   c.restore()
  }
  if(open>.6){
   const q=g.player.x<s.x?-1:1,talk=beat(r)&&beat(r)[0]!=='+'
   c.scale(q*big,big);if(s.size)c.translate(0,-5);c.fillStyle='#24152a';c.fillRect(11,-9,8,9)
   c.beginPath();c.moveTo(17,-9);c.lineTo(36,-18);c.lineTo(36,9);c.lineTo(17,0);c.fill()
   c.fillStyle='#fff4e6';c.fillRect(12,-8,6,7)
   c.fillStyle='#dc1930';c.beginPath();c.moveTo(18,-8);c.lineTo(32,-15);c.lineTo(32,6);c.lineTo(18,-1);c.fill()
   c.fillStyle='#ffe374';c.fillRect(32,-16,3,23)
   if(talk){c.strokeStyle='#ffe374';c.lineWidth=2;for(let i=0;i<3;i++){const f=(t*2+i/3)%1;c.globalAlpha=1-f;c.beginPath();c.arc(34,-4,6+f*22,-.6,.6);c.stroke()}}
  }
  c.restore()
 }
}
