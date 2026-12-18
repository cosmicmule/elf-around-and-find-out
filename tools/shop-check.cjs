const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:800,height:450}})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>console.error(e.message))
  await p.goto('http://127.0.0.1:47251/scroll.html')
  await p.evaluate(async()=>{
   const {Runner}=await import('./src/runner.js'),{Shop}=await import('./src/shop.js')
   for(const [name,C] of [['run',Runner],['shop',Shop]]){
    const update=C.prototype.update
    C.prototype.update=function(...args){window[name]=this;return update.apply(this,args)}
   }
  })
  await p.click('[data-go=practice]');await p.click('[data-go=parlor]')
  await p.waitForFunction(()=>window.run)
  assert.equal(await p.evaluate(()=>run.gear.candy),20)
  await p.evaluate(()=>{run.gear.candy+=10;Object.assign(run.player,run.level.shop);run.enemies=[]})
  await p.keyboard.press('KeyE',{delay:120})
  await p.waitForFunction(()=>window.shop)
  await p.keyboard.down('KeyD')
  await p.waitForFunction(()=>shop.x>164)
  await p.keyboard.up('KeyD')
  await p.screenshot({path:'/tmp/elf-shop.png'})
  await p.keyboard.press('KeyE',{delay:120})
  await p.waitForFunction(()=>run.gear.perks.has('fan'))
  await p.keyboard.press('Escape')
  await p.keyboard.down('ArrowRight')
  await p.waitForFunction(()=>run.shots.length>=3)
  assert.equal(await p.evaluate(()=>run.gear.candy),0)
  console.log('Shop entry, purchase, exit and three-way firing passed')
 }finally{await b.close()}
})()
