const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 p.setDefaultTimeout(3000)
 p.on('pageerror',e=>console.log(e.message));p.on('console',m=>console.log(m.text().slice(0,80)))
 await p.goto('http://127.0.0.1:47251/scroll.html')
 const shot=name=>p.screenshot({path:'/tmp/scroll-'+name+'.png'})
 await shot('intro')
 await p.click('[data-go=parlor]')
 await p.waitForTimeout(2950)
 await shot('aim')
 await p.waitForTimeout(680)
 await shot('bauble')
 await p.waitForTimeout(950)
 console.log(await p.textContent('#ui'))
 }finally{await b.close()}
})()
