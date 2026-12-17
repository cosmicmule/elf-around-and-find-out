const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch()
try{
const p=await b.newPage({viewport:{width:960,height:540}})
p.on('pageerror',e=>console.log(e.message));p.on('console',e=>console.log(e.text().slice(0,120)))
await p.goto('http://127.0.0.1:47251')
const snap=async n=>{await p.waitForTimeout(300);await p.screenshot({path:'/tmp/sb-'+n+'.png'})}
await snap('title')
await p.click('[data-id=shop]',{timeout:3000});await snap('shop')
await p.click('[data-id=start]');await snap('play')
await p.keyboard.down('ArrowRight');await p.keyboard.down('KeyD');await p.waitForTimeout(1100);await p.keyboard.up('KeyD');await snap('move')
await p.keyboard.press('Escape');await snap('pause')
}finally{await b.close()}
})()
