const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch()
 try{
 const p=await browser.newPage({viewport:{width:960,height:540}})
 await p.goto('http://127.0.0.1:47251/scroll.html')
 const url=await p.evaluate(async()=>{
  const {elf}=await import('./src/sprites.js')
  const canvas=document.createElement('canvas')
  canvas.width=900;canvas.height=900
  const c=canvas.getContext('2d')
  c.fillStyle='#231633';c.fillRect(0,0,900,900)
  for(let i=0;i<7;i++){
   const x=i%3*300,y=Math.floor(i/3)*300
   c.fillStyle=['#194538','#632336','#392158','#4a1c2c','#153f4a','#5a3a1c','#20304f'][i]
   c.fillRect(x+6,y+6,288,288)
   c.fillStyle='#ffe19a';c.font='bold 24px monospace';c.textAlign='center'
   c.fillText(['KEVIN','PIP','SQUEAKS','HOLLY','IVY','NOEL','BARRY'][i],150+x,y+272)
   c.save();c.translate(145+x,y+227);c.scale(5,5);elf(c,0,0,1,false,0,false,i);c.restore()
  }
  return canvas.toDataURL()
 })
 require('fs').writeFileSync('art/previews/elf-outfits.png',Buffer.from(url.split(',')[1],'base64'))
 await p.click('[data-go=help]');await p.click('[data-go=practice]')
 await p.click('[data-go=parlor]',{timeout:3000})
 await p.waitForTimeout(600)
 await p.screenshot({path:'/tmp/elf-game.png'})
 }finally{await browser.close()}
})()
