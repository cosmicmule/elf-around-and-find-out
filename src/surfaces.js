export const floor=244
export function surfaceBelow(level,x,y){
 let found=null
 for(const l of level.platforms)
  if(x>=l.x-4&&x<=l.x+l.w+4&&l.y>=y-1&&(!found||l.y<found.y))found=l
 return found||{x:0,y:floor,w:level.width,ground:true}
}
// Warm air blows for 2.9 seconds, then rests.
export function blowing(d,t){return (t+d.offset)%4.4<2.9}
export function icy(level,x,y){
 if(y===floor)return !!level.ice?.some(([a,b])=>x>=a&&x<=b)
 return level.platforms.some(l=>l.ice&&l.y===y&&x>=l.x-4&&x<=l.x+l.w+4)
}
