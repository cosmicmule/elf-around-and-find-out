// Satin ramps run from the underside of a fold to the highlight on its edge.
const ramps = [
 ['#620f38','#bb1241','#ff304c','#ff9b80'],
 ['#833615','#e47a12','#ffc532','#fff6a7'],
 ['#073c3e','#007c56','#17cd78','#a3ffbd'],
 ['#45125e','#8225b9','#c552fb','#fac1ff'],
 ['#85144d','#dc237b','#ff61ae','#ffd0d9']
]
const names = {cranberry:0,red:0,gold:1,yellow:1,emerald:2,green:2,violet:3,purple:3,rose:4,pink:4}
function satin(color) {
 if (typeof color==='number') return ramps[color%ramps.length] || ramps[0]
 if (/^#[0-9a-f]{6}$/i.test(color)) {
  const tint=(scale,lift)=>'rgb('+color.slice(1).match(/../g).map(s=>Math.round(parseInt(s,16)*scale+lift)).join(',')+')'
  return [tint(.35,6),tint(.68,0),color,tint(.42,145)]
 }
 return ramps[names[color]||0]
}
const trim='#ffe48b',outline='#35152a', white='#fffbe1'
function glint(c,x,y,r,color=trim){
 if(r<.45)return
 x=Math.round(x);y=Math.round(y);r=Math.round(r)
 c.fillStyle=color;c.fillRect(x-r,y,2*r+1,1);c.fillRect(x,y-r,1,2*r+1)
 c.fillStyle=white;c.fillRect(x,y,1,1)
}
function bow(c,x,y,scale,p,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
 for(let side=0;side<2;side++){
  if(side)c.scale(-1,1)
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(4,6,9,7)
  c.lineTo(5,8);c.lineTo(5,11);c.lineTo(0,2);c.closePath()
  c.lineWidth=1.8;c.strokeStyle=outline;c.stroke();c.fillStyle=p[2];c.fill()
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(5,-9,12,-9,10,0)
  c.bezierCurveTo(9,5,3,2,0,1);c.closePath()
  c.stroke();c.fillStyle=p[2];c.fill()
  c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(11,-5,9,0);c.quadraticCurveTo(8,3,1,0)
  c.fillStyle=p[0];c.fill()
  c.beginPath();c.moveTo(4,-3);c.quadraticCurveTo(8,-8,10,-4)
  c.strokeStyle=p[3];c.lineWidth=1.6;c.stroke()
  c.fillStyle=white;c.fillRect(7,-6,1.4,1.4)
 }
 c.fillStyle=outline;c.fillRect(-3,-3,6,6)
 c.fillStyle='#dd7620';c.fillRect(-2,-2,4,4);c.fillStyle=trim;c.fillRect(-2,-2,3,3)
 c.restore()
}
export function drawRibbon(c,shot,t){
 const {x,y,vx,vy,trail=[],color}=shot,p=satin(color)
 const distance=a=>Math.hypot(a.x-x,a.y-y)
 const reverse=trail.length>1 && distance(trail[0])<distance(trail[trail.length-1])
 const path=[{x,y,d:0}]
 let d=0
 for(let i=0;i<trail.length && d<75;i++){
  const pt=trail[reverse?i:trail.length-i-1],prev=path[path.length-1]
  const len=Math.hypot(pt.x-prev.x,pt.y-prev.y)
  if(len<.2)continue
  d+=len;path.push({x:pt.x,y:pt.y,d})
 }
 const a=Math.atan2(vy||0,vx||1)
 if(!d){d=9;path.push({x:x-d*Math.cos(a),y:y-d*Math.sin(a),d})}
 const length=Math.min(75,d),phase=t*13
 c.save();c.lineJoin='round'
 const points=[]
 let j=1
 for(let i=0;i<=Math.ceil(length/1.6);i++){
  const s=Math.min(i*1.6,length)
  while(j<path.length-1 && path[j].d<s)j++
  const u=path[j-1],v=path[j],l=v.d-u.d,dx=(v.x-u.x)/l,dy=(v.y-u.y)/l
  const w=.18*s-phase, bend=Math.sin(w)*Math.min(s*.42,5),fold=Math.cos(w+.8)
  const half=(.6+2*Math.abs(fold))*Math.min(1,(length-s+2)/9)
  const px=u.x+dx*(s-u.d)-dy*bend,py=u.y+dy*(s-u.d)+dx*bend
  points.push({x:px-dy*half,y:py+dx*half,b:px+dy*half,e:py-dx*half,fold})
 }
 c.beginPath()
 for(const q of points)c.lineTo(q.x,q.y)
 for(let i=points.length-1;i>=0;i--)c.lineTo(points[i].b,points[i].e)
 c.closePath();c.strokeStyle=outline;c.lineWidth=1.6;c.stroke();c.fillStyle=p[1];c.fill()
 for(let i=1;i<points.length;i++){
  const u=points[i-1],v=points[i]
  c.beginPath();c.moveTo(u.x,u.y);c.lineTo(v.x,v.y);c.lineTo(v.b,v.e);c.lineTo(u.b,u.e);c.closePath()
  c.fillStyle=p[v.fold<-.6?0:v.fold<.1?1:v.fold>.91?3:2];c.fill()
  c.beginPath();c.moveTo(u.x,u.y);c.lineTo(v.x,v.y);c.lineWidth=.85;c.strokeStyle=trim;c.stroke()
  if(i%11===7)glint(c,v.x,v.y+Math.sin(i)*6,1.5*Math.cos(i+t*8))
 }
 bow(c,x,y,.64,p,a+.21*Math.sin(t*17))
 c.restore()
}
export function drawWrap(c,x,y,color,t){
 const p=satin(color)
 c.save();c.translate(Math.round(x),Math.round(y))
 for(const side of [-1,1]){
  c.beginPath();c.moveTo(-13,-13-side*4);c.quadraticCurveTo(-1,-8,13,-13+side*4)
  for(const [width,shade] of [[7,outline],[5,trim],[4,p[1]],[2.6,p[2]]]){
   c.strokeStyle=shade;c.lineWidth=width;c.stroke()
  }
 }
 bow(c,2,-12+Math.sin(t*6)*.6,.87,p,.13*Math.sin(t*5))
 glint(c,13,-21,1+Math.sin(t*8))
 glint(c,-14,-8,1-Math.sin(t*8))
 c.restore()
}
export function drawScoop(c,x,y,progress,color){
 const p=satin(color),k=Math.min(1,Math.max(0,progress))
 c.save()
 for(let i=0;i<19;i++){
  const a=i*2.4+k*5,r=(9+i%6*3)*(1-k*k)+k*3
  const px=x+r*Math.cos(a),py=y-11-k*24+Math.sin(a)*r*.67
  const intensity=Math.sin(k*Math.PI)**.5
  c.globalAlpha=intensity
  glint(c,px,py,(1.5+1.3*Math.sin(i+k*10))*intensity,i%3?trim:p[3])
 }
 c.restore()
}
