// The race up the grand staircase. Crumble's cocoa vat has boiled over, and the cocoa climbs the stairs behind Santa.
import {floor} from './surfaces.js'
import {hurt} from './hazards.js'
import {paint} from './route.js'
import {pic,stamp,tile} from './pics.js'
const ink='#1d1022'
export const startFlood=level=>level.flood?{y:floor+110,rest:0,seen:null}:null
export function flood(g,dt){
 const f=g.flood,p=g.player,top=g.level.arena.y+120
 if(g.fight||g.cleared){f.y=Math.max(f.y,top);return}
 // It waits until Santa starts climbing, and each lamp post holds it back for a while.
 if(!f.on){if(p.y<floor-50||g.time>9){f.on=true;g.event('flood')}else return}
 if(f.seen!==g.check){if(f.seen&&g.check.y<f.seen.y)f.rest=7;f.seen=g.check}
 if(f.rest>0)f.rest-=dt
 else{
  const gap=f.y-p.y
  // Never far behind, so it always feels close. Never quick enough to be unfair.
  f.y-=g.level.flood.speed*(g.mode.flow??1)*(gap>330?5:gap>230?1.7:1)*dt
 }
 f.y=Math.max(top,f.y)
 if(p.y>f.y+5){
  hurt(g,'Hot cocoa! Run!')
  p.vy=-330;p.ground=false;p.flight=null;p.jumps=g.jumps-1;f.y=Math.max(f.y,p.y)+34;f.rest=Math.max(f.rest,1.5);g.event('boing')
 }
 // Elves bob away in it. A stolen gift floats back up.
 g.enemies=g.enemies.filter(e=>{
  if(e.y<f.y+12)return true
  if(e.carrying)g.items.push({x:e.x,y:f.y-4,base:f.y-3,vy:-60})
  return false
 })
 for(const i of g.items)if(i.base>f.y-3){i.base=f.y-3;i.y=Math.min(i.y,i.base)}
}
export function drawFlood(c,g,camY){
 const f=g.flood,t=g.time
 if(!f||f.y>camY+372)return
 const {rect,glow}=paint(c),y=Math.round(f.y)
 if(pic('cocoa')){
  const bob=Math.round(Math.sin(t*2.6)*6)/3
  rect(-80,y+20+bob,640,400,'#642524');tile(c,'cocoa',640,96,-80,560,y-6+bob,t*11)
 }else for(let x=-80;x<560;x+=8){
  const h=Math.round(Math.sin(t*2.6+x*.05)*3+Math.sin(t*4+x*.13)*1.5)
  rect(x,y+h,8,400,'#5a2c1ce6');rect(x,y+h,8,5,'#a5603a');rect(x,y+h,8,2,'#e8b98a')
 }
 for(let i=0;i<11;i++){
  // Marshmallows, the real ones the elves keep asking for.
  const x=-70+((i*61+t*(i%2?9:-7))%630+630)%630,b=y+Math.sin(t*2.6+x*.05)*3-3
  c.save();c.translate(x,b);c.rotate(Math.sin(t*1.7+i)*.25);if(!stamp(c,'marshmallows',i%4*32,0,32,32,-8,-9,16,16)){rect(-7,-7,14,12,ink);rect(-6,-6,12,10,'#fff6ec');rect(-6,1,12,3,'#e8cdb8')}c.restore()
 }
 for(let i=0;i<9;i++){const u=(t*.45+i*.37)%1,x=-60+i*71;c.globalAlpha=(1-u)*.4;rect(x+Math.sin(t*2+i)*6,y-12-u*46,5,12,'#fff');c.globalAlpha=1}
 glow(240,y+6,260,'#ff9a4a2e')
}
