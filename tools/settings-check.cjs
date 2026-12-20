const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch()
 try{
  const p=await browser.newPage({viewport:{width:960,height:540}})
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  const go=id=>p.click('[data-go="'+id+'"]')
  const snap=async name=>{await p.waitForTimeout(450);await p.screenshot({path:'/tmp/sb-settings-'+name+'.png'})}
  await p.goto('http://127.0.0.1:47251/scroll.html')
  await snap('title')
  await go('settings');await snap('menu')
  await go('easy')
  await p.locator('[data-volume=voices]').fill('0')
  await p.reload()
  await go('settings')
  assert.equal(await p.getAttribute('[data-go=easy]','aria-pressed'),'true')
  assert.equal(await p.inputValue('[data-volume=voices]'),'0')
  await p.keyboard.press('Escape')
  await p.addStyleTag({content:'.banner{display:none}'})
  for(const [stage,hearts,cookies,next] of [['parlor',6,5,'hard'],['kitchen',3,2,'normal'],['chimney',4,3,'easy']]){
   await go('help');await go('practice');await go(stage);await snap(stage)
   assert.equal((await p.textContent('.health')).length,hearts)
   assert.equal(await p.textContent('.bar > div:nth-child(2) b'),String(cookies))
   await p.keyboard.press('Escape');await go('settings');await go(next)
   await go('return');await go('resume')
   await p.waitForTimeout(90)
   assert.equal((await p.textContent('.health')).length,hearts)
   await p.keyboard.press('Escape');await go('menu')
  }
  assert.deepEqual(errors,[])
  console.log('Difficulty, pause, persisted settings, all three practice stages passed.')
 }finally{await browser.close()}
})()
