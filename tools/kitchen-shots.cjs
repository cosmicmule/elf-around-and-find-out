// Screenshots of the kitchen. Usage: node tools/kitchen-shots.cjs <output folder>
const {chromium}=require('playwright')
;(async()=>{
 const dir=process.argv[2]||'/tmp',b=await chromium.launch()
 try{
 const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:2})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>console.log('ERROR',e.message));p.on('console',m=>console.log(m.text().slice(0,120)))
 await p.goto('http://127.0.0.1:47251/scroll.html')
 await p.evaluate(async()=>{const {Runner}=await import('./src/runner.js'),u=Runner.prototype.update
  Runner.prototype.update=function(d,k){window.run=this;if(!window.hold)u.call(this,d,k)}})
 const shot=n=>p.screenshot({path:dir+'/kitchen-'+n+'.png'})
 await shot('menu')
 await p.click('[data-go=help]');await p.click('[data-go=practice]')
 await p.click('[data-go=kitchen]');await p.waitForTimeout(900);await shot('1')
 // Freeze the action and look at every section.
 for(const [n,x,y] of [['2',720,244],['3',1180,187],['4',1660,244]]){
  await p.evaluate(([x,y])=>{window.hold=false;run.hp=5;run.hit=0;Object.assign(run.player,{x,y,vy:0})},[x,y])
  await p.waitForTimeout(650);await shot(n)
 }
 // Wrap one elf on the long iced counter and bowl over another.
 await p.evaluate(()=>{const r=run;r.hp=5;r.player.x=1030;r.player.y=187
  const on=r.enemies.filter(e=>e.voice===6||e.voice===2).slice(0,3)
  on.forEach((e,i)=>Object.assign(e,{x:1105+i*55,y:187,home:187,vy:0,hopx:0,stun:0,slip:0,left:1018,right:1332,hop:9,cool:9,carrying:false}))})
 await p.keyboard.down('ArrowRight');await p.waitForTimeout(560);await p.keyboard.up('ArrowRight');await p.waitForTimeout(120);await shot('strike')
 // Every fourth frame timing.
 console.log('frames per second',await p.evaluate(()=>new Promise(r=>{let n=0,s=performance.now();(function f(){n++;performance.now()-s<1500?requestAnimationFrame(f):r(Math.round(n/1.5))})()})))
 }finally{await b.close()}
})()
