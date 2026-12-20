import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch()
try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
 p.setDefaultTimeout(7500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:47253/scroll.html')
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:'/tmp/touch-'+name+'.png'})}
 await p.waitForSelector('.landing .primary')
 await shot('home')
 await p.tap('[data-go=story]')
 await shot('choice')
 await p.tap('[data-method=pad]')
 await p.tap('.padHead button:visible')
 await p.tap('.inputChoice .padHead button')
 await p.evaluate(async()=>{
  const {Runner}=await import('./src/runner.js'),old=Runner.prototype.update
  Runner.prototype.update=function(d,k){window.run=this;window.k=[...k];this.hit=2;old.call(this,d,k)}
 })
 await p.tap('[data-go=help]');await p.tap('[data-go=practice]')
 await p.tap('[data-method=touch]');await p.tap('[data-go=parlor]')
 await p.waitForFunction(()=>window.run)
 await shot('play')
 const cdp=await p.context().newCDPSession(p)
 const point=async(id,n,offset=0)=>{
  const {x,y,width,height}=await p.locator('[data-id="'+id+'"]').boundingBox()
  return {id:n,x:x+width*(.5+offset),y:y+height/2}
 }
 const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 const move=await point('move',1,.32),fire=await point('fire',2,-.35)
 await send('touchStart',[move,fire])
 await p.waitForFunction(()=>k.includes('KeyD')&&k.includes('ArrowLeft'))
 await send('touchEnd',[])
 await p.waitForFunction(()=>!k.length)
 await p.evaluate(()=>{Object.assign(run.player,run.level.shop);run.enemies=[]})
 await p.tap('[data-id=KeyE]');await p.tap('[data-id=leave]')
 await p.tap('[data-go=pause]');await p.tap('[data-go=controller]')
 await p.tap('[data-method=touch]');await p.tap('[data-go=resume]')
 for(const [width,height] of [[390,844],[1024,768],[667,375]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(200)
  await shot(width)
  assert(await p.evaluate(()=>[...document.querySelectorAll('.thumbs button')].every(el=>{
   const r=el.getBoundingClientRect()
   return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('button')===el
  })))
 }
 await p.tap('[data-go=pause]');await p.tap('[data-go=controller]');await p.tap('[data-method=pad]')
 await p.evaluate(()=>Object.defineProperty(navigator,'getGamepads',{value:()=>[{connected:true,mapping:'standard',index:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))}]}))
 await p.waitForSelector('.padPanel.linked')
 await p.tap('.linked .padHead button');await p.tap('[data-go=resume]')
 await p.waitForSelector('.thumbs',{state:'hidden'})
 await p.tap('[data-go=pause]');await p.tap('[data-go=controller]');await p.tap('[data-method=touch]')
 await p.tap('[data-go=resume]');await p.waitForSelector('.thumbs:visible')
 for(const [width,height] of [[844,390],[1024,768],[390,844]]){
  await p.setViewportSize({width,height})
  await p.reload();await p.tap('[data-go=story]')
  await p.waitForSelector('.skipIntro span')
  await p.waitForTimeout(450)
  await shot('intro-'+width)
  if(width===1024)await p.touchscreen.tap(width/2,height/2)
  else await p.tap('.skipIntro span')
  await p.waitForSelector('[data-go=pause]')
  assert.equal(await p.locator('.skipIntro').count(),0)
  assert(await p.isVisible('.thumbs'))
 }
 assert.deepEqual(errors,[])
 console.log('Touch selection, pairing fallback, simultaneous movement and aim, shop, pause and viewport checks passed')
}finally{await b.close()}
