// Draws every level from end to end, with its obstacles. Usage: node tools/level-map.cjs <output folder>
const {chromium}=require('playwright'),fs=require('fs'),D=process.argv[2]||'/tmp'
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage();p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.goto('http://127.0.0.1:47251/scroll.html');await p.waitForTimeout(1500)
 const r=await p.evaluate(async()=>{
  const [a,k,h,l,{Runner},o,ch,s,hz]=await Promise.all(['route','kitchen','chimney','levels','runner','obstacles','checks','shop','hazards'].map(n=>import('./src/'+n+'.js'))),out={}
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
  for(const id of ['parlor','kitchen','chimney']){
   const level=l[id],g=new Runner(()=>{},level),tall=level.tall,long=tall?270-level.top:level.width+640,rows=tall?1:Math.ceil(long/1920),v=canvas(tall?640:1920,tall?long:rows*366),c=v.getContext('2d')
   g.time=2.1;for(const q of g.lifts)q.y=q.low
   for(let u=0;u<long;u+=tall?360:640){
    const t=canvas(640,360),q=t.getContext('2d'),y=tall?Math.min(level.top+u,-90):-90,x=tall?-80:u
    q.translate(-x,-y)
    tall?h.drawChimney(q,y,2):id==='kitchen'?k.drawKitchen(q,x,2):a.drawRoute(q,x,2)
    if(tall)h.drawClimb(q,g);if(level.jobs)k.drawProps(q,g)
    o.drawObstacles(q,g,x,640);s.drawDoor(q,g);ch.drawSigns(q,g);ch.drawChecks(q,g,2);hz.drawHazards(q,g)
    c.drawImage(t,tall?0:u%1920,tall?y-level.top:(u/1920|0)*366)
   }
   out[id]=v.toDataURL()
  }
  return out})
 for(const n in r)fs.writeFileSync(D+'/map-'+n+'.png',Buffer.from(r[n].split(',')[1],'base64'))
 }finally{await b.close()}
})()
