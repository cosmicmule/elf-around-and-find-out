const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:960,height:540}})
 await p.goto('http://127.0.0.1:47251/scroll.html')
 const url=await p.evaluate(async()=>{
  const {elf}=await import('./src/sprites.js')
  const canvas=document.createElement('canvas')
  canvas.width=900;canvas.height=300
  const c=canvas.getContext('2d')
  c.fillStyle='#231633';c.fillRect(0,0,900,300)
  for(let i=0;i<3;i++){
   c.fillStyle=['#194538','#632336','#392158'][i]
   c.fillRect(i*300+6,6,288,288)
   c.fillStyle='#ffe19a';c.font='bold 24px monospace';c.textAlign='center'
   c.fillText(['KEVIN','PIP','SQUEAKS'][i],150+i*300,272)
   c.save();c.translate(145+i*300,227);c.scale(5,5);elf(c,0,0,1,false,0,false,i);c.restore()
  }
  return canvas.toDataURL()
 })
 require('fs').writeFileSync('art/previews/elf-outfits.png',Buffer.from(url.split(',')[1],'base64'))
 await p.click('[data-go=start]',{timeout:3000})
 await p.waitForTimeout(600)
 await p.screenshot({path:'/tmp/elf-game.png'})
 }finally{await browser.close()}
})()
