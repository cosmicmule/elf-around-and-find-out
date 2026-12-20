// Screenshots of the climb. Usage: node tools/chimney-shots.cjs <output folder>
const {chromium}=require('playwright')
;(async()=>{
 const dir=process.argv[2]||'/tmp',b=await chromium.launch()
 try{
 const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:2})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>console.log('ERROR',e.message));p.on('console',m=>console.log(m.text().slice(0,120)))
 await p.goto('http://127.0.0.1:47251/scroll.html')
 await p.evaluate(async()=>{const {Runner}=await import('./src/runner.js'),u=Runner.prototype.update
  Runner.prototype.update=function(d,k){window.run=this;u.call(this,d,k)}})
 const shot=n=>p.screenshot({path:dir+'/climb-'+n+'.png'})
 await shot('menu')
 await p.click('[data-go=help]');await p.click('[data-go=practice]')
 await p.click('[data-go=chimney]');await p.waitForTimeout(900);await shot('1')
 for(const [n,x,y] of [['2',240,4],['3',100,-128],['4',200,-392],['5',240,-1066],['6',200,-1192]]){
  await p.evaluate(([x,y])=>{run.hp=5;run.hit=1;Object.assign(run.player,{x,y,vy:0})},[x,y])
  await p.waitForTimeout(1000);await shot(n)
 }
 // The other levels scroll right and then back left.
 for(const id of ['parlor','kitchen']){
  await p.reload();await p.evaluate(async()=>{const {Runner}=await import('./src/runner.js'),u=Runner.prototype.update
   Runner.prototype.update=function(d,k){window.run=this;this.hp=5;this.enemies=[];this.toys=[];u.call(this,d,k)}
   const t=CanvasRenderingContext2D.prototype.translate;CanvasRenderingContext2D.prototype.translate=function(x,y){if(x<=0&&y===90&&!window.seen)window.camera=-x;window.seen=true;t.call(this,x,y)}
   const f=()=>{window.seen=false;requestAnimationFrame(f)};f()})
  await p.click('[data-go=help]');await p.click('[data-go=practice]')
  await p.click('[data-go='+id+']')
  const at=()=>p.evaluate(()=>Math.round(run.player.x))
  await p.waitForTimeout(300);const a=await at();await p.keyboard.down('KeyD');await p.waitForTimeout(3500);await p.keyboard.up('KeyD');const right=[await at(),await p.evaluate(()=>Math.round(camera))]
  await p.keyboard.down('KeyA');await p.waitForTimeout(2500);await p.keyboard.up('KeyA')
  console.log(id,'start',a,'right [santa, camera]',right,'back left',[await at(),await p.evaluate(()=>Math.round(camera))])
 }
 }finally{await b.close()}
})()
