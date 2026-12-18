export const floor=244
// A flight of stairs is one sloping surface from (x1,y1) to (x2,y2). `l` and `r` say which part of it is still there.
// It runs on a few pixels past its ends so nobody trips where it meets a landing.
export const onFlight=(f,x)=>x>=f.l&&x<=f.r
export const stairY=(f,x)=>f.y1+(f.y2-f.y1)*Math.max(0,Math.min(1,(x-f.x1)/(f.x2-f.x1)))
export function surfaceBelow(level,x,y){
 let found=null
 for(const l of level.platforms)
  if(!l.crumble&&!l.down&&x>=l.x-4&&x<=l.x+l.w+4&&l.y>=y-1&&(!found||l.y<found.y))found=l
 for(const f of level.flights||[])if(onFlight(f,x)){const h=stairY(f,x);if(h>=y-1&&(!found||h<found.y))found={x:f.l,y:h,w:f.r-f.l,flight:f}}
 return found||{x:0,y:floor,w:level.width,ground:true}
}
// The walls around a place. In the workshop every 640-wide room is closed off.
export function walls(level,x){
 const edge=level.inset||18
 if(!level.rooms||x>=level.width)return [edge,level.width-edge]
 const l=Math.floor(x/640)*640
 return [l+30,l+610]
}
// How far an elf on the floor may wander before a wall or a spill stops it.
export function roam(level,x,reach=165){
 const [l,r]=walls(level,x)
 let left=Math.max(l,x-reach),right=Math.min(r,x+reach)
 for(const s of level.spills||[]){if(s.x+s.w/2<x)left=Math.max(left,s.x+s.w+12);else right=Math.min(right,s.x-12)}
 return [Math.min(left,right),Math.max(left,right)]
}
// Warm air blows for 2.9 seconds, then rests.
export function blowing(d,t){return (t+d.offset)%4.4<2.9}
export function icy(level,x,y){
 if(y===floor)return !!level.ice?.some(([a,b])=>x>=a&&x<=b)
 return level.platforms.some(l=>l.ice&&l.y===y&&x>=l.x-4&&x<=l.x+l.w+4)
}
