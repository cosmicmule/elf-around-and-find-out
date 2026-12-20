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
  await p.click('[data-go=help]');await p.click('[data-go=practice]');await p.click('[data-go=parlor]')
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
  // A present Kevin took can be bought back, once in each room.
  await p.evaluate(()=>{run.shots=[];run.enemies=[];run.gear.candy=200;run.carried=7;run.lost=2;Object.assign(run.player,run.level.shop);window.shop=null})
  await p.keyboard.up('ArrowRight');await p.keyboard.press('KeyE',{delay:120});await p.waitForFunction(()=>window.shop)
  await p.evaluate(()=>{shop.x=525});await p.waitForTimeout(200);await p.screenshot({path:'/tmp/elf-present.png'})
  await p.keyboard.press('KeyE',{delay:120});await p.waitForFunction(()=>run.carried===8)
  assert.deepEqual(await p.evaluate(()=>[run.lost,run.gear.candy,shop.items[6],run.missing(),run.gear.perks.has('gift')]),[1,50,null,1,false])
  await p.keyboard.press('Escape');await p.waitForTimeout(200);await p.evaluate(()=>{Object.assign(run.player,run.level.shop);window.shop=null})
  await p.keyboard.press('KeyE',{delay:120});await p.waitForFunction(()=>window.shop);assert.equal(await p.evaluate(()=>shop.items[6]),null)
  console.log('Shop entry, purchase, exit and three-way firing passed')
 }finally{await b.close()}
})()
