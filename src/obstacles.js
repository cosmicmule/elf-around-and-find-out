// Things in Santa's way. Most are pure functions of the clock, so they always
// keep the same beat and players can learn it. Positions are world units.
import {paint} from './route.js'
import {CEILING} from './view.js'
import {floor} from './surfaces.js'
import {plank} from './cellar.js'
import {noise} from './sleep.js'
import {car,racer} from './basement.js'
import {pic,stamp,blocks,tile} from './pics.js'
const ink='#1d1022'
const cycle=(o,t)=>{const s=(t+(o.offset||0))/o.period,n=Math.floor(s);return {n,age:(s-n)*o.period}}
// A giant ornament on a chain.
export function bob(o,t){const a=o.arc*Math.sin(t*o.rate+(o.offset||0));return {x:o.x+Math.sin(a)*o.len,y:o.y+Math.cos(a)*o.len}}
// Balls leave a hatch at `from` and roll to `to`.
export function rollerX(o,t){
 const {age}=cycle(o,t),x=o.from+Math.sign(o.to-o.from)*(age-.7)*o.speed
 return age<.7||(x-o.to)*(o.to-o.from)>0?null:x
}
// Toy cannons puff up for .6 seconds, then fire one shot along their shelf.
export function shotAt(o,t){
 const {n,age}=cycle(o,t),x=o.x+o.dir*(20+(age-.6)*175)
 return {n,warn:age<.6,x:age<.6||Math.abs(x-o.x)>o.range?null:x,y:o.y-15}
}
// A mallet hangs, shakes, slams down, rests and rises again. 0 is up, 1 is down.
export function slam(o,t){
 const {age}=cycle(o,t),rest=o.period-1.9
 if(age<rest)return {k:0}
 const q=age-rest
 return q<.55?{k:0,warn:true}:q<.67?{k:(q-.55)/.12,hot:true}:q<1.1?{k:1,hot:q<.8}:{k:Math.max(0,1-(q-1.1)/.8)}
}
const HIGH=118
export const malletY=(o,t)=>floor-HIGH*(1-slam(o,t).k)
// Crumbling shelves drop .55 seconds after Santa lands and return three seconds later.
export function gone(g,l){
 const t=g.crumbs.get(l)
 if(t===undefined)return false
 if(g.time-t>3.5){g.crumbs.delete(l);return false}
 return g.time-t>.55
}
// Runaway ornaments bounce down the stairs, flight after flight. `from` is the top flight and `n` how many they roll down.
export function tumble(o,level,t){
 const {n,age}=cycle(o,t),s=(age-.8)*o.speed
 if(s<0)return {n,warn:true,...spot(level.runs[o.from],0),x0:0}
 const i=Math.floor(s/260)
 if(i>=o.n)return {n,x:null}
 const u=s%260,at=spot(level.runs[o.from-i],u)
 return {n,x:at.x,y:at.y-13-Math.abs(Math.sin(u*Math.PI/65))*9,roll:s/13*Math.sign(level.runs[o.from-i].x1-level.runs[o.from-i].x2)}
}
// `u` pixels down from the top of a whole flight.
function spot(f,u){const k=u/260;return {x:f.x2+(f.x1-f.x2)*k,y:f.y2+(f.y1-f.y2)*k}}
// A burst tap pours for `on` seconds, after dripping as a warning.
export function pour(o,t){const {age}=cycle(o,t);return {on:age>o.period-o.on,warn:age>o.period-o.on-.7}}
// A wind-up spider drops on its thread, hangs about and climbs back. 0 is up, 1 is down.
export function dangle(o,t){
 const {age}=cycle(o,t),rest=o.period-2.1,q=age-rest
 return q<0?{k:0}:q<.6?{k:0,warn:true}:q<.9?{k:(q-.6)/.3}:q<1.5?{k:1}:{k:Math.max(0,1-(q-1.5)/.6)}
}
export const spiderY=(o,t)=>-20+250*dangle(o,t).k
export const spillAt=(level,x)=>level.spills?.find(s=>x>s.x&&x<s.x+s.w)
export function setUp(g){
 g.crumbs=new Map()
 for(const l of g.level.platforms)if(l.brittle){l.wear=0;l.down=0}
 g.traps=(g.level.traps||[]).map(o=>({...o,y:o.y??floor}))
}
export function obstacles(g,dt,hurt){
 const p=g.player,t=g.time
 if(g.fight||g.cleared)return
 // Hot spills throw Santa back into the air.
 if(p.ground&&p.y===floor&&!g.rush){
  const s=spillAt(g.level,p.x)
  if(s){hurt(g,({pond:'Brrr! Ice water!',glue:'Sticky mittens!',suds:'Detergent! My boots!',choc:'Hot chocolate!',lava:'The rug is LAVA!',fluff:'Itchy! Itchy fluff!'})[s.skin]||'Hot cocoa!');p.vy=-255;p.ground=false;p.jumps=g.jumps;g.event('boing')}
 }
 // A gift never sinks. It floats to the nearest edge.
 for(const i of g.items)if(i.base===floor){const s=spillAt(g.level,i.x);if(s)i.x=i.x<s.x+s.w/2?s.x-12:s.x+s.w+12}
 const body=(x,y,w,h)=>Math.abs(p.x-x)<w+9&&p.y>y-h&&p.y-42<y+h
 for(const o of g.traps){
  if(o.kind==='swing'){
   const b=bob(o,t)
   if(body(b.x,b.y,11,11))hurt(g,'Clonked by an ornament!')
  }else if(o.kind==='roller'){
   const x=rollerX(o,t)
   if(x!==null&&Math.abs(p.x-x)<19&&p.y>o.y-20&&p.y<=o.y+2)hurt(g,o.skin==='soap'?'Slippery soap!':o.skin==='dough'?'Doughball!':o.skin==='weight'?'Dumbbelled!':'Bowled over!')
  }else if(o.kind==='tumble'){
   const s=tumble(o,g.level,t)
   if(s.warn||s.x===null||o.broken===s.n)continue
   const ribbon=g.shots.find(b=>Math.hypot(b.x-s.x,b.y-s.y)<17),touch=Math.abs(p.x-s.x)<19&&s.y>p.y-40&&s.y<p.y+6
   if(!ribbon&&!touch)continue
   o.broken=s.n;g.pops.push({x:s.x,y:s.y,tint:o.from%4,start:t})
   if(ribbon){ribbon.age=9;g.event('paper')}else hurt(g,'Bowled down the stairs!')
  }else if(o.kind==='cannon'){
   const s=shotAt(o,t)
   if(s.x===null||o.broken===s.n){if(s.warn&&!o.told&&Math.abs(p.x-o.x)<230){o.told=true}continue}
   if(o.told){o.told=false;g.event('blaster')}
   const ribbon=g.shots.find(b=>Math.hypot(b.x-s.x,b.y-s.y)<14),touch=body(s.x,s.y,5,5)
   if(!ribbon&&!touch)continue
   o.broken=s.n;g.pops.push({x:s.x,y:s.y,tint:2,start:t})
   if(ribbon){ribbon.age=9;g.event('paper')}else hurt(g,o.skin==='toast'?'Toasted!':o.skin==='sock'?'Socked!':o.skin==='car'?'Beep beep! Run over!':'Corked!')
  }else if(o.kind==='mallet'){
   const s=slam(o,t),y=malletY(o,t)
   if(s.hot&&!o.thud&&s.k===1){o.thud=true;if(Math.abs(p.x-o.x)<260)g.event('thud')}
   if(!s.k)o.thud=false
   if(s.hot&&Math.abs(p.x-o.x)<31&&p.y-40<y&&p.y>y-30)hurt(g,'Flat as a gingerbread man!')
  }else if(o.kind==='spider'){
   if(o.tied>0){o.tied-=dt;continue}
   const y=spiderY(o,t);if(y<0)continue
   const ribbon=g.shots.find(b=>Math.hypot(b.x-o.x,b.y-y+8)<17)
   if(ribbon){ribbon.age=9;o.tied=5;g.pops.push({x:o.x,y:y-8,tint:3,start:t});g.event('paper')}
   else if(body(o.x,y-8,9,8))hurt(g,'Eek! Eight legs!')
  }else if(o.kind==='tap'){
   if(pour(o,t).on&&Math.abs(p.x-o.x)<20&&!g.ride?.fetch)hurt(g,'Scalding! Cold tap! COLD TAP!')
  }else if(o.kind==='rail'){
   if(Math.abs(p.x-o.x)<14&&p.y>204&&!g.ride?.fetch)hurt(g,'Clotheslined!')
  }else if(o.kind==='squeak'){
   // A squeaky toy does not hurt. It just tells the whole house.
   const on=p.ground&&p.y===o.y&&Math.abs(p.x-o.x)<13
   if(on&&!o.on){o.at=t;g.event('squeak');noise(g,'squeak')}
   o.on=on
  }else if(o.kind==='jack'){
   o.wait=Math.max(0,(o.wait||0)-dt)
   if(o.tied>0){o.tied-=dt;continue}
   const ribbon=g.shots.find(b=>Math.abs(b.x-o.x)<16&&b.y>o.y-(o.pop>0?62:26)&&b.y<o.y+2)
   if(ribbon){ribbon.age=9;o.tied=5;o.pop=o.shake=0;g.event('paper');continue}
   if(o.pop>0){
    o.pop-=dt;if(o.pop<=0)o.wait=1.1
    if(Math.abs(p.x-o.x)<22&&p.y>o.y-60&&p.y<=o.y+2)hurt(g,'Surprise!')
   }else if(o.shake>0){o.shake-=dt;if(o.shake<=0){o.pop=.85;g.event('boing')}}
   else if(!o.wait&&Math.abs(p.x-o.x)<74&&Math.abs(p.y-o.y)<90)o.shake=Math.max(.42,.5/(g.mode?.wits??1))
  }
 }
}
function ball(c,x,y,r,k,trim){
 for(const [q,col] of [[r+2,ink],[r,k]]){c.fillStyle=col;c.beginPath();c.arc(x,y,q,0,7);c.fill()}
 c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.fillStyle=trim;c.fillRect(x-r,y-3,r*2,5);c.fillStyle='#00000030';c.fillRect(x-r,y+r*.45,r*2,r);c.restore()
 c.fillStyle='#ffffffcc';c.fillRect(x-r*.5,y-r*.65,r*.45,2);c.fillRect(x-r*.65,y-r*.45,2,r*.4)
}
const liquids={
 cocoa:['#5a2c1c','#8a4a2a','#c98a5a'],choc:['#3a1a14','#6a3320','#a5603a'],pond:['#1c4a86','#3f86c8','#bfe9ff'],glue:['#a83a78','#e87ab4','#ffd9ea'],suds:['#2f7fb0','#8fd4f0','#ffffff'],lava:['#a3222a','#f0602c','#ffd548'],fluff:['#8f3a63','#e887b0','#ffd0e2']
}
function drawSpill(c,s,t,{rect,glow}){
 const [deep,top,lit]=liquids[s.skin]||liquids.cocoa
 rect(s.x-3,243,s.w+6,27,ink);rect(s.x,246,s.w,24,deep);rect(s.x,246,s.w,8,top)
 for(let u=0;u<s.w;u+=8){const y=244+Math.round(Math.sin(t*3+u*.21)*1.6);rect(s.x+u,y,Math.min(8,s.w-u),4,top);rect(s.x+u,y,Math.min(8,s.w-u),1,lit)}
 const rug=s.skin==='lava'&&pic('lava')
 if(rug){c.save();c.beginPath();c.rect(s.x,244,s.w,26);c.clip();for(let u=0;u<s.w;u+=320/3)stamp(c,'lava',0,0,320,78,s.x+u,244);c.restore()}
 const foam=s.skin==='suds'&&tile(c,'suds',960,78,s.x,s.x+s.w,240+Math.sin(t*2)*.7)
 const loft=s.skin==='fluff'&&tile(c,'fluff',320,78,s.x,s.x+s.w,243)
 for(const x of [s.x-4,s.x+s.w]){rect(x-1,242,6,28,ink);rect(x,243,4,27,'#e2a354')}
 for(let i=0;i<s.w/34;i++){
  const x=s.x+12+(i*34+Math.sin(t*.8+i)*6),y=246+Math.sin(t*2.2+i*2)*1.5
  if(s.skin==='fluff'){if(loft)continue;for(const [dx,q,k] of [[-9,7,'#f2a0c2'],[4,9,'#ffd0e2'],[13,6,'#f2a0c2']]){c.fillStyle=k;c.beginPath();c.arc(x+dx,y+5,q,0,7);c.fill()}continue}
  if(s.skin==='lava'){const q=(t*.7+i*.37)%1;ball(c,x,y+3-q*5,2+q*4,'#ffb03a','#ffe98a')}
  else if(s.skin==='pond'){rect(x-8,y-1,17,5,ink);rect(x-7,y-1,15,3,'#f4fbff')}
  else if(s.skin==='suds'){if(!foam)for(const [dx,q,n] of [[-8,0,5],[1,-3,6],[10,0,4]])ball(c,x+dx,y+3+q+Math.sin(t*2+i+dx),n,'#eafaff','#fff');const u=(t*.4+i*.37)%1;c.globalAlpha=1-u;ball(c,x+6+Math.sin(t*2+i)*5,y-6-u*34,3,'#bfe9ff','#fff');c.globalAlpha=1}
  else if(s.skin==='glue'){const q=(t*.9+i*.37)%1;ball(c,x,y+2-q*4,2+q*3,'#ffc4e0','#ffd9ea')}
  else{rect(x-5,y-5,10,9,ink);rect(x-4,y-4,8,7,'#fff6ec');rect(x-4,y+1,8,2,'#e8cdb8')}
  if(s.skin!=='pond'&&s.skin!=='suds'&&s.skin!=='glue'&&s.skin!=='lava'){const f=(t*.55+i*.41)%1;c.globalAlpha=(1-f)*.5;rect(x+9+Math.sin(t*3+i)*3,y-8-f*26,3,8,'#fff');c.globalAlpha=1}
 }
 glow(s.x+s.w/2,250,s.w*.45,s.skin==='pond'||s.skin==='suds'?'#86d0ff33':s.skin==='glue'?'#ff9ad033':'#ff9a4a33')
}
export function drawObstacles(c,g,cam=-Infinity,width=Infinity){
 const p=paint(c),{rect,glow}=p,t=g.time,{level}=g
 const box=(x,y,w,h,k,lit)=>{rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,k);if(lit)rect(x,y,w,2,lit)}
 const seen=(x,pad=80)=>level.tall||x>cam-pad&&x<cam+width+pad
 for(const s of level.spills||[])if(seen(s.x+s.w/2,s.w))drawSpill(c,s,t,p)
 // Wafer shelves crack, fall and grow back.
 for(const l of level.platforms){
  if(!l.crumble||!seen(l.x,l.w+80))continue
  const since=g.crumbs.get(l),age=since===undefined?0:t-since,fall=Math.max(0,age-.55),back=age>2.9
  c.save();c.globalAlpha=back?(age-2.9)/.6:Math.max(0,1-fall*1.6)
  const shake=age&&!fall?Math.round(Math.sin(t*70)*1.5):0
  // The cellar has its own cracked planks. They drop as one piece.
  if(level.dark&&plank(c,{...l,y:l.y+(back?0:Math.round(fall*fall*300))},1,shake)){c.restore();continue}
  for(let u=0;u<l.w;u+=16){const w=Math.min(15,l.w-u),y=l.y+(back?0:fall*fall*300+fall*(u*7%30));box(l.x+u+shake,y,w,9,'#d99a55','#ffe0a0');rect(l.x+u+3+shake,y+4,3,2,'#a0643a');rect(l.x+u+9+shake,y+5,3,2,'#a0643a')}
  if(!age){rect(l.x+l.w*.35,l.y+1,1,7,ink);rect(l.x+l.w*.35+1,l.y+4,3,1,ink);rect(l.x+l.w*.7,l.y+2,1,6,ink)}
  c.restore()
 }
 // Trays on ropes glide between shelves.
 if(!level.tall)for(const l of g.lifts.filter(l=>!l.tub)){
  if(!seen(l.x,120))continue
  for(const u of [l.x+6,l.x+l.w-8]){rect(u-1,CEILING,4,l.y-CEILING,ink);rect(u,CEILING,2,l.y-CEILING,'#d9a861')}
  box(l.x,l.y,l.w,8,'#c9ccdd','#ffffff');rect(l.x+4,l.y+8,l.w-8,3,ink);for(let u=6;u<l.w-5;u+=12)rect(l.x+u,l.y+3,5,2,'#8f94b4')
 }
 for(const d of level.tall||g.fight?[]:level.drops||[])if(seen(d.x))drawDrop(c,d,t,level,g,rect,box)
 for(const o of g.fight?[]:g.traps){
  if(o.kind==='swing'){
   if(!seen(o.x,200))continue
   const b=bob(o,t),n=Math.floor(o.len/9)
   for(let i=0;i<n;i++){const u=i/n;rect(o.x+(b.x-o.x)*u-2,o.y+(b.y-o.y)*u-1,5,6,ink);rect(o.x+(b.x-o.x)*u-1,o.y+(b.y-o.y)*u,3,4,i%2?'#ffd35b':'#c98a34')}
   rect(o.x-9,o.y-3,18,7,ink);rect(o.x-8,o.y-2,16,5,'#c98343');rect(b.x-5,b.y-19,10,7,ink);rect(b.x-4,b.y-18,8,5,'#ffdc6d');ball(c,b.x,b.y,14,['#e8324a','#2f9a6a','#57a0c8'][o.len%3|0],'#ffe08a')
  }else if(o.kind==='roller'){
   const dir=Math.sign(o.to-o.from),x=rollerX(o,t),{age}=cycle(o,t)
   if(o.skin==='soap'){if(x!==null&&seen(x)){c.save();c.translate(x,o.y-8+Math.sin(t*9)*2);if(!stamp(c,'soap',0,0,90,48,-15,-8)){box(-15,-8,30,15,'#ff8fb6','#ffd9e6');rect(-8,-3,16,5,'#ffc0d6')}c.restore();for(let i=0;i<4;i++)ball(c,x-dir*(20+i*9),o.y+2-i%2*5,3,'#eafaff','#fff')}continue}
   if(seen(o.from)&&o.skin==='weight'){
    // A rack of weights rattles before one rolls off.
    const q=age<.7?Math.round(Math.sin(t*55)):0;c.save();c.translate(o.from-dir*4+q,o.y);if(!stamp(c,'weights',age<.7?126:0,0,126,138,-21,-44)){box(-19,-40,4,40,'#8f94b4','#dfe4f4');box(15,-40,4,40,'#8f94b4','#dfe4f4');for(const y of [-34,-19]){box(-19,y+10,38,3,'#5d6280');for(let i=0;i<3;i++)ball(c,-11+i*11,y+4,5,['#e8324a','#57a0c8','#2f9a6a'][i],'#fff6ec')}rect(-13,-44,26,3,age<.7?'#ff4a56':'#4a2420')}c.restore()}
   else if(seen(o.from)){const h=o.from-dir*4,shake=age<.7?Math.round(Math.sin(t*55)):0;c.save();c.translate(h+shake,o.y);rect(-21,-42,42,42,ink);rect(-19,-40,38,40,'#8d5130');c.fillStyle=ink;c.beginPath();c.arc(0,-17,16,0,7);c.fill();rect(-19,-40,38,3,'#ffd27a');rect(-13,-36,26,3,age<.7?'#ff4a56':'#4a2420');c.restore()}
   if(x!==null&&seen(x)){c.save();c.translate(x,o.y-13);c.rotate(dir*(age-.7)*o.speed/13);if(o.skin==='weight'&&stamp(c,'weight',0,0,78,78,-13,-13));else if(o.skin==='weight'){ball(c,0,0,12,'#3a3f58','#6a7090');ball(c,0,0,7,'#e8324a','#ff9a9a');rect(-2,-2,4,4,'#dfe4f4');for(const [a,b] of [[-1,-11],[-1,8],[-11,-1],[8,-1]])rect(a,b,3,3,'#dfe4f4')}else o.skin==='dough'?ball(c,0,0,12,'#e8c898','#f6e0b8'):ball(c,0,0,12,['#e8324a','#2c5f86','#ffb31a','#6a3b86'][cycle(o,t).n&3],'#fff6ec');c.restore()}
  }else if(o.kind==='tumble'){
   const s=tumble(o,level,t),f=level.runs[o.from],k=['#e8324a','#2f9a6a','#57a0c8','#ffb31a'][(s.n+o.from)&3],side=f.x2<240?-1:1
   // A toy chute at the top rattles before it lets one go.
   c.save();c.translate(f.x2+side*52+(s.warn?Math.round(Math.sin(t*55)):0),f.y2);if(stamp(c,'chute',s.warn?96:0,0,96,96,-16,-64)){if(s.warn)rect(-2,-74,4,7,'#ffe374')}else{box(-15,-60,30,26,'#8d5130','#ffd27a');c.fillStyle=ink;c.beginPath();c.arc(0,-46,10,0,7);c.fill();rect(-10,-58,20,3,s.warn?'#ff4a56':'#4a2420')}c.restore()
   if(!s.warn&&s.x!==null&&o.broken!==s.n){c.save();c.translate(s.x,s.y);c.rotate(s.roll);ball(c,0,0,11,k,'#fff6ec');rect(-3,-15,6,5,'#ffdc6d');c.restore()}
  }else if(o.kind==='cannon'){
   if(!seen(o.x,o.range+60))continue
   const s=shotAt(o,t),puff=s.warn?1+Math.sin(t*40)*.06:1
   c.save();c.translate(o.x,o.y);c.scale(o.dir*puff,puff)
   if(o.skin==='sock'&&stamp(c,'dryer',(s.warn?1:s.x!==null&&Math.abs(s.x-o.x)<110?2:0)*108,0,108,108,-16,-34));
   else if(o.skin==='sock'){box(-16,-32,32,32,'#eef3ff','#fff');rect(-16,-27,32,2,'#b9c6e4');rect(-12,-30,4,2,'#57a0c8');rect(8,-30,4,2,s.warn?'#ff4a56':'#2f9a6a');ball(c,2,-12,10,'#8f94b4','#dfe4f4');ball(c,2,-12,7,'#24304f','#3f5a8f');const a=t*(s.warn?16:6);rect(Math.cos(a)*4,-14+Math.sin(a)*4,4,4,'#e8324a');rect(-Math.cos(a)*4,-14-Math.sin(a)*4,4,4,'#8fd46a')}
   else if(o.skin==='car'){
    // A stunt ramp with a little starting light.
    const n=(s.n+(s.warn?0:1))%3
    if(stamp(c,'ramp',s.warn?138:0,0,138,99,-20,-32)){if(s.x===null||s.warn){c.save();c.translate(0,-9);c.rotate(-.36);racer(c,rect,0,0,[1,0,2][n],ink);c.restore()}}
    else{for(let i=0;i<8;i++)rect(-18+i*5,-4-i*1.3,6,5+i*1.3,ink);for(let i=0;i<8;i++)rect(-17+i*5,-3-i*1.3,5,3,i%2?'#ffd548':'#e8324a');box(-18,-31,7,15,'#24202f');rect(-17,-29,5,5,s.warn?'#ff4a56':'#4a1a24');rect(-17,-22,5,4,s.warn?'#4a5a3a':'#48e9a1');rect(-16,-16,3,14,'#8f94b4')
    if(s.x===null||s.warn)car(rect,-2,-6,['#3f7fd8','#e8324a','#ffb31a'][n])}}
   else if(o.skin==='toast'){box(-14,-25,28,22,'#c9ccdd','#fff');rect(-11,-3,6,3,ink);rect(5,-3,6,3,ink);rect(-8,-19,16,9,s.warn?'#ff8a2e':'#5a5470');rect(12,-19,6,9,ink)}
   else{c.save();c.translate(2,-15);c.rotate(-.04);box(-14,-7,30,14,'#b5273c','#ff8a8a');box(14,-9,5,18,'#ffce66','#fff3c0');rect(-9,-7,3,14,'#ffce66');c.restore();ball(c,-5,-6,6,'#8d5130','#c98343')}
   if(s.warn)rect(21,-18,4,6,'#ffe374');c.restore()
   if(s.x!==null&&o.broken!==s.n){if(o.skin==='car'){c.save();c.translate(s.x,s.y);c.scale(1.2,1.2);racer(c,rect,0,4,[1,0,2][s.n%3],['#3f7fd8','#e8324a','#ffb31a'][s.n%3],o.dir);c.restore();rect(s.x-o.dir*18,s.y-3,7,1,'#fff');rect(s.x-o.dir*22,s.y+2,8,1,'#fff')}else if(o.skin==='sock'){const k=['#e8324a','#2f9a6a','#57a0c8'][s.n%3|0];c.save();c.translate(s.x,s.y);c.rotate(Math.sin(t*14)*.5);if(stamp(c,'socks',(s.n%4+4)%4*48,0,48,48,-8,-8)){c.restore();continue}box(-4,-8,8,10,k);box(-4,2,13,6,k);rect(-4,-8,8,3,'#fff6ec');rect(-4,-2,8,2,'#fff6ec');rect(6,2,3,6,'#fff6ec');c.restore()}else if(o.skin==='toast'){box(s.x-7,s.y-7,14,13,'#e0a05a','#8d5130');rect(s.x-4,s.y-3,8,6,'#f6d49a')}else{box(s.x-6,s.y-5,12,10,'#dca063','#ffe2ac');rect(s.x-o.dir*14-2,s.y-3,7,1,'#fff');rect(s.x-o.dir*17-2,s.y+2,8,1,'#fff')}}
  }else if(o.kind==='mallet'){
   if(!seen(o.x))continue
   const s=slam(o,t),y=malletY(o,t),x=o.x+(s.warn?Math.round(Math.sin(t*60)*1.5):0)
   const painted=o.skin==='iron'&&pic('iron'),pole=y-(painted?36:30)-CEILING
   rect(x-5,CEILING,10,pole,ink);rect(x-4,CEILING,8,pole,'#c98343');rect(x-3,CEILING,2,pole,'#ffd27a')
   if(o.skin==='cutter'){box(x-24,y-30,48,26,'#c9ccdd','#ffffff');for(let u=-24;u<24;u+=8){rect(x+u,y-5,8,5,ink);rect(x+u+2,y-5,4,4,'#eef3ff')}rect(x-16,y-22,32,8,'#8f94b4')}
   else if(o.skin==='iron'){
    // A giant steam iron.
    if(painted)stamp(c,'iron',0,0,180,120,x-30,y-38)
    else{box(x-20,y-34,40,6,'#24304f','#57a0c8');box(x-20,y-30,6,10,'#24304f');box(x+10,y-30,6,10,'#24304f');box(x-26,y-21,50,14,'#e8324a','#ff9a9a');box(x-29,y-8,58,8,'#c9ccdd','#fff');ball(c,x+2,y-14,4,'#fff4d2','#fff')}if(s.warn||s.hot)for(let i=0;i<4;i++){const u=(t*2+i*.25)%1;c.globalAlpha=1-u;ball(c,x-24+i*16,y+3-u*12,4+u*4,'#fff','#fff');c.globalAlpha=1}}
   else{box(x-26,y-31,52,30,'#b5273c','#ff9a8a');box(x-29,y-34,8,36,'#ffce66','#fff3c0');box(x+21,y-34,8,36,'#ffce66','#fff3c0');rect(x-12,y-22,24,12,'#fff6ec');rect(x-3,y-21,6,10,'#2f9a6a')}
   if(s.warn){rect(o.x-28,242,56,2,'#ff4a56');rect(o.x-2,y+6,4,7,'#ffe374');rect(o.x-2,y+15,4,3,'#ffe374')}
   if(s.k===1&&s.hot)for(const q of [-1,1])for(let i=0;i<3;i++)rect(o.x+q*(32+i*8),238-i*4,5,4,'#ffffffaa')
  }else if(o.kind==='spider'){
   if(!seen(o.x))continue
   const s=dangle(o,t),tied=o.tied>0,y=tied?-20:spiderY(o,t)+(s.warn?Math.round(Math.sin(t*50)*2):0)
   rect(o.x-1,CEILING,2,y-18-CEILING,'#e6e9ff')
   if(!stamp(c,'spider',Math.floor(t*7+o.x)%4*96,0,96,84,o.x-16,y-27)){
   c.strokeStyle=ink;c.lineWidth=3;for(const q of [-1,1])for(let i=0;i<4;i++){const w=Math.sin(t*9+i)*2;c.beginPath();c.moveTo(o.x+q*6,y-10);c.lineTo(o.x+q*(15+i),y-19+i*6+w);c.lineTo(o.x+q*(18+i*.5),y-11+i*6+w);c.stroke()}
   ball(c,o.x,y-9,10,'#6a3b86','#8a56ac');for(const q of [-4,4]){rect(o.x+q-3,y-14,6,7,'#fff');rect(o.x+q-1,y-11,3,3,ink)}rect(o.x-3,y-5,6,2,'#ffd0e2');rect(o.x-7,y-21,14,4,'#e8324a');rect(o.x-3,y-26,6,6,'#e8324a')
   }
   if(s.warn){rect(o.x-2,y+6,4,7,'#ffe374');rect(o.x-2,y+15,4,3,'#ffe374');rect(o.x-14,242,28,2,'#ff4a56')}
  }else if(o.kind==='tap'){
   if(!seen(o.x))continue
   const s=pour(o,t),x=o.x
   if(s.on){for(let y=-52;y<244;y+=10){const w=13+Math.sin(t*20+y)*2;rect(x-w-1,y,w*2+2,10,'#2f8fc4');rect(x-w+1,y,w*2-2,10,'#8fe0ff');rect(x-6+Math.sin(t*16+y)*3,y,4,10,'#fff')}for(let i=0;i<7;i++)ball(c,x-21+i*7,240-Math.abs(Math.sin(t*9+i))*8,4,'#fff','#eafaff')}
   else if(s.warn)for(let i=0;i<3;i++)rect(x-2,-44+(t*260+i*90)%270,4,9,'#8fe0ff')
   const q=s.warn&&!s.on?Math.round(Math.sin(t*55)):0
   if(!stamp(c,'tap',0,0,160,130,x-9.5+q,-90)){box(x-9+q,-90,18,26,'#e0a43a','#ffe8a0');box(x-15+q,-66,30,14,'#e0a43a','#ffe8a0');box(x-24+q,-82,10,6,'#e8324a');box(x+14+q,-82,10,6,'#57a0c8')}
  }else if(o.kind==='rail'){
   if(!seen(o.x))continue
   // A towel rail sticks up out of the water.
   if(!stamp(c,'rail',0,0,90,160,o.x-15,196)){rect(o.x-5,200,10,50,ink);rect(o.x-3,202,6,48,'#e0a43a');rect(o.x-2,202,2,48,'#ffe8a0');box(o.x-13,197,26,7,'#e0a43a','#ffe8a0');box(o.x-9,205,18,24,'#e8324a','#ff9a9a');rect(o.x-9,219,18,3,'#fff6ec')}
   rect(o.x-2,176+Math.round(Math.sin(t*6)*2),4,8,'#ffe374');rect(o.x-2,188+Math.round(Math.sin(t*6)*2),4,3,'#ffe374')
  }else if(o.kind==='squeak'){
   if(!seen(o.x))continue
   const since=o.at===undefined?9:t-o.at,k=o.on?.5:1
   c.save();c.translate(o.x,o.y);c.scale(1+(1-k)*.5,k)
   if(pic('squeaky')){c.scale(1/(1+(1-k)*.5),1/k);stamp(c,'squeaky',o.on?72:0,0,72,96,-12,-32)}
   else{ball(c,0,-8,8,'#ffcf33','#ffe98a');ball(c,7,-19,6,'#ffcf33','#ffe98a');rect(12,-20,7,4,ink);rect(12,-19,6,2,'#ff8a2e');rect(8,-22,2,2,ink)}
   c.restore()
   if(since<.6){c.globalAlpha=1-since/.6;for(const q of [-1,1])for(let i=1;i<4;i++)rect(o.x+q*(12+i*6+since*20),o.y-14-i*3,3,6+i*3,'#fff3a0');c.globalAlpha=1}
   else{const w=Math.round(Math.sin(t*5)*1.5);rect(o.x-2,o.y-41+w,4,7,'#ffe374');rect(o.x-2,o.y-32+w,4,3,'#ffe374')}
  }else if(o.kind==='jack'){
   if(!seen(o.x))continue
   const shake=o.shake>0?Math.round(Math.sin(t*60)*2):0,up=o.pop>0?Math.min(1,(.85-o.pop)*12,o.pop*8):0
   c.save();c.translate(o.x+shake,o.y)
   if(level.rooms&&pic('box'))stamp(c,'box',(up?up<.7?2:3:shake?1:0)*32,0,32,64,-16,-64,32,64)
   else{
   if(up){const h=up*34;for(let i=0;i<6;i++){rect(-6+(i%2)*2,-22-h*i/6,11,5,ink);rect(-5+(i%2)*2,-21-h*i/6,9,3,i%2?'#ffd35b':'#e8324a')}ball(c,0,-28-h,9,'#ffd9b8','#ffd9b8');rect(-5,-31-h,3,3,ink);rect(3,-31-h,3,3,ink);rect(-5,-25-h,11,3,'#b5273c');rect(-2,-29-h,4,3,'#ff4a56');for(const q of [-1,1]){rect(q*8-3,-40-h,7,8,ink);rect(q*8-2,-39-h,5,6,q<0?'#2f9a6a':'#6a3b86');rect(q*10-1,-43-h,3,3,'#ffd35b')}}
   box(-13,-22,26,22,'#2c5f86','#8fd0ff');for(const [a,b] of [[-13,-22],[9,-22],[-13,-4],[9,-4]])rect(a,b,4,4,'#ffce66');rect(-4,-16,8,10,'#ffce66');rect(-2,-14,4,6,'#b5273c')
   if(up){c.save();c.translate(12,-22);c.rotate(.9);box(0,-3,24,4,'#57a0c8');c.restore()}else box(-14,-26,28,4,'#57a0c8','#bfe9ff')
   }
   box(14,-13,5,3,'#ffce66');if(o.tied>0){rect(-14,-14,28,4,'#ff4f7b');rect(-2,-27,4,27,'#ff4f7b');box(-8,-32,6,6,'#ff4f7b','#ffc0d0');box(2,-32,6,6,'#ff4f7b','#ffc0d0')}
   if(o.shake>0){rect(-2,-42,4,8,'#ffe374');rect(-2,-32,4,3,'#ffe374')}
   c.restore()
  }
 }
}
import {dropAt} from './hazards.js'
function drawDrop(c,d,t,level,g,rect,box){
 const s=dropAt(level,d,t),look=(x,y)=>{
  c.save();c.translate(x,y);if(s.y!==null)c.rotate(Math.sin(t*9+d.x)*.35)
  if(d.skin==='book'){box(-12,-17,24,16,['#a8283c','#2f7a4c','#6a3b86'][d.x%3|0],'#ffe598');rect(-9,-5,20,3,'#fff4d2')}
  else if(d.skin==='frame'&&stamp(c,'frame',0,0,72,60,-15,-26,30,25)||d.skin==='roll'&&stamp(c,'roll',0,0,66,66,-11,-21));
  else if(d.skin==='frame'){box(-15,-27,30,26,'#a8642f','#ffd27a');rect(-10,-22,20,16,'#3f86c8');rect(-10,-11,20,5,'#eef3ff');rect(-2,-19,6,8,'#ffe08a')}
  else if(d.skin==='brick'&&stamp(c,'brick',(Math.floor((t+(d.offset||0))/d.period)%3)*84,0,84,72,-14,-22));
  else if(d.skin==='brick'){const k=['#e8324a','#ffb31a','#3f7fd8'][Math.floor((t+(d.offset||0))/d.period)%3];for(let i=0;i<3;i++)box(-11+i*8,-21,5,4,k,'#ffffff88');box(-13,-17,26,15,k,'#ffffff88');rect(-13,-5,26,3,'#00000033')}
  else if(d.skin==='roll'){box(-11,-18,22,17,'#fff','#fff');rect(-11,-8,22,1,'#b9c6e4');box(-4,-13,8,7,'#c98343');rect(10,-4,5,20,'#eef3ff')}
  else if(d.skin==='icicle'){for(let i=0;i<22;i+=2){const w=12*(1-i/22);rect(-w/2-1,-23+i,w+2,2,ink);rect(-w/2,-23+i,w,2,i%4?'#bfe9ff':'#fff')}}
  else{c.fillStyle=ink;c.beginPath();c.ellipse(0,-9,15,7,0,0,7);c.fill();c.fillStyle='#eef3ff';c.beginPath();c.ellipse(0,-9,13,5,0,0,7);c.fill();c.fillStyle='#57a0c8';c.beginPath();c.ellipse(0,-9,7,2.5,0,0,7);c.fill()}
  c.restore()
 }
 if(s.y===null){look(d.x+(s.warn?Math.round(Math.sin(t*55)*2):0),d.y);if(s.warn){rect(d.x-2,d.y+4,4,7,'#ffe374');rect(d.x-2,d.y+13,4,3,'#ffe374')}}
 else if(d.broken!==s.cycle)look(d.x,s.y)
}

// Boss-arena shelves: standing wears them down, then they break and grow back.
export const SHELF={wear:2.4,heal:.2,back:6}
export function brittle(g,dt){
 const p=g.player,b=g.fight,wits=g.mode.wits??1
 for(const l of g.level.platforms){
  if(!l.brittle)continue
  if(!b){l.wear=0;l.down=0;continue}
  if(l.down){
   // Icing on the way? Crumble's flood brings the shelves back so there is always somewhere to stand.
   if(g.time-l.down>SHELF.back||b.flood<0){l.down=0;l.wear=0;g.event('boing')}
   continue
  }
  const on=p.ground&&p.y===l.y&&p.x>=l.x-4&&p.x<=l.x+l.w+4
  if(on&&!b.flood&&!b.tied)l.wear+=dt*wits
  else l.wear=Math.max(0,l.wear-dt*SHELF.heal)
  if(l.wear>=SHELF.wear){l.down=g.time;l.wear=0;g.event('clank');if(on){p.ground=false}}
 }
}
export function drawShelves(c,g){
 const {rect}=paint(c),t=g.time
 for(const l of g.level.platforms){
  if(!l.brittle)continue
  const since=l.down?t-l.down:0,grow=l.down&&since>SHELF.back-.6
  if(l.down&&!grow){
   // Pieces tumble for a moment after the break.
   if(since<.8&&!(g.level.dark&&plank(c,{...l,y:Math.round(l.y+since*since*420)},5)))for(let u=0;u<l.w;u+=14){const f=since,y=l.y+f*f*420+f*(u*7%40),x=l.x+u+(u-l.w/2)*f*.6;rect(x-1,y-1,15,9,ink);rect(x,y,13,7,'#b9773e')}
   // A faint outline shows where it will come back.
   c.save();c.globalAlpha=.25+.1*Math.sin(t*6);rect(l.x+3,l.y+4,l.w-6,2,'#ffe0a0');c.restore()
   continue
  }
  c.save()
  if(grow)c.globalAlpha=Math.min(1,(since-(SHELF.back-.6))/.6)
  const k=(l.wear||0)/SHELF.wear,shake=k>.75?Math.round(Math.sin(t*60)*1.5):0,x=l.x+shake
  if(g.level.dark&&plank(c,l,k>.7?4:k>.3?3:2,shake)){c.restore();continue}
  if(!(g.level.rooms&&blocks(c,x,l.y,l.w))){
   rect(x+3,l.y,l.w-6,12,ink);rect(x+5,l.y+2,l.w-10,8,'#b9773e');rect(x+5,l.y+2,l.w-10,2,'#f0b866');rect(x+5,l.y+9,l.w-10,1,'#7a4424')
   for(let u=x+12;u<x+l.w-10;u+=22)rect(u,l.y+5,2,2,'#7a4424')
  }
  // Cracks spread as the shelf wears out.
  const n=Math.floor(k*6)
  for(let i=0;i<n;i++){const cx=x+10+((i*37)%(l.w-20));rect(cx,l.y+2,1,4,ink);rect(cx+1,l.y+5,1,4,ink);rect(cx-2,l.y+6,2,1,ink)}
  if(k>.75)for(let i=0;i<3;i++)rect(x+8+((t*40+i*29)%(l.w-16)),l.y+11+((t*30+i*7)%8),2,2,'#d9a56b')
  c.restore()
 }
}
