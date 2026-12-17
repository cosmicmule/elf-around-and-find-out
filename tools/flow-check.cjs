const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch()
 try {
 const page=await b.newPage({viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 page.setDefaultTimeout(3500)
 await page.addInitScript(()=>{
   window.started=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){window.started.push(this.buffer.duration);return start.apply(this,args)}
 })
 await page.goto('http://127.0.0.1:47251/')
 const click=id=>page.click('[data-id="'+id+'"]')
 await click('start')
 await page.waitForFunction(()=>window.started.some(d=>d>7&&d<8)&&window.started.length>=3)
 console.log('Audio playback durations',await page.evaluate(()=>started))
 // Isolated browser state for progression and late game UI tests.
 await page.evaluate(async()=>{
  const {Game}=await import('/src/game.js')
  const update=Game.prototype.update
  Game.prototype.update=function(...args){window.run=this;update.apply(this,args)}
 })
 await page.waitForFunction(()=>window.run)
 await page.evaluate(()=>{run.carried=5;run.player.x=405;run.player.y=112})
 await page.keyboard.down('KeyE')
 await page.waitForFunction(()=>run.house===2)
 await page.keyboard.up('KeyE')
 await page.evaluate(()=>run.xp=run.xpNext)
 await page.waitForSelector('[data-id=pick-0]')
 await page.screenshot({path:'/tmp/sb-cards.png'})
 await click('pick-0')
 await page.evaluate(()=>{run.enter(3);run.time=10;run.treatTime=0})
 await page.waitForTimeout(650)
 await page.screenshot({path:'/tmp/sb-boss.png'})
 await page.evaluate(()=>run.hp=0)
 await click('shop')
 await click('buy-fire')
 await click('arm-shotgun')
 await page.reload()
 assert((await page.textContent('#ui')).includes('Gingerbread shotgun'))
 await click('start')
 await page.keyboard.press('Escape')
 await click('audio')
 await page.click('[data-opt=subtitles]')
 await click('back')
 await click('resume')
 assert.deepEqual(errors,[])
 console.log('Delivery, upgrade, loss, unlock, persistence, pause and settings passed')
 }finally{await b.close()}
})()
