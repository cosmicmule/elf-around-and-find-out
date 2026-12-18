export const floor=244
export function surfaceBelow(level,x,y){
 let found=null
 for(const l of level.platforms)
  if(!l.crumble&&!l.down&&x>=l.x-4&&x<=l.x+l.w+4&&l.y>=y-1&&(!found||l.y<found.y))found=l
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
