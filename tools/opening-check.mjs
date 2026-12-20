import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
try{
 const p=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,deviceScaleFactor:2})
 const workers=[],errors=[]
 p.on('worker',w=>workers.push(w.url()))
 p.on('pageerror',e=>{throw e})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const session=await p.context().newCDPSession(p)
 await session.send('Emulation.setCPUThrottlingRate',{rate:4})
 await p.goto(process.env.GAME_URL||'http://127.0.0.1:47251/scroll.html')
 for(const id of (process.argv[2]||'cellar,workshop,parlor,kitchen,stairs,bathroom,bedroom,attic,chimney,rooftop').split(',')){
 await p.waitForSelector('.landing .primary')
 if(!await p.locator('[data-go=practice]').count())await p.click('[data-go=help]')
 await p.click('[data-go=practice]')
 if(await p.locator('[data-method=touch]').isVisible())await p.click('[data-method=touch]')
 await p.click('[data-go='+id+']')
 await p.waitForSelector('.bar')
 console.log(id,await p.evaluate(()=>new Promise(resolve=>{
  const frames=[],tasks=[]
  const observer=new PerformanceObserver(list=>tasks.push(...list.getEntries().map(e=>Math.round(e.duration))))
  observer.observe({type:'longtask'})
  let start=performance.now(),last=start
  requestAnimationFrame(function frame(){
   const now=performance.now()
   frames.push(Math.round(now-last));last=now
   if(now-start<5000)return requestAnimationFrame(frame)
   observer.disconnect()
   frames.sort((a,b)=>a-b)
   resolve({frames:frames.length,p95:frames[Math.floor(frames.length*.95)],worst:frames.at(-1),longTasks:tasks.length})
  })
 })))
 if(id==='bathroom')assert.ok(await p.evaluate(async()=>(await import('./src/bathroom.js')).bathPrepared()))
 await p.keyboard.press('Escape');await p.click('[data-go=menu]')
 }
 assert.ok(workers.some(url=>url.endsWith('/tempo-worker.js')))
 await p.evaluate(async()=>{
  const {quicken,faster}=await import('./src/tempo.js')
  const ctx=new OfflineAudioContext(2,12000,44100),raw=ctx.createBuffer(2,12000,44100)
  for(const ch of [0,1])raw.getChannelData(ch).forEach((_,i,a)=>a[i]=Math.sin(i/(10+ch)))
  const expected=faster(ctx,raw),actual=await quicken(ctx,raw)
  for(const ch of [0,1]){
   const a=actual.getChannelData(ch),b=expected.getChannelData(ch)
   if(a.length!==b.length||a.some((v,i)=>v!==b[i]))throw Error('Worker audio mismatch')
  }
 })
 assert.deepEqual(errors,[])
}finally{await browser.close()}
