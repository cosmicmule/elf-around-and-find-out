const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch()
 try{
  const page=await browser.newPage()
  await page.goto('http://127.0.0.1:47251/scroll.html',{waitUntil:'networkidle'})
  const preview=await page.evaluate(async()=>{
   const {Intro,scenes}=await import('./src/intro.js')
   const {drawBagged,drawCave}=await import('./src/scenes.js')
   const {Passage}=await import('./src/passage.js')
   const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
   canvas.width=1920;canvas.height=1080;c.scale(3,3);c.imageSmoothingEnabled=false
   const sheet=document.createElement('canvas'),out=sheet.getContext('2d')
   sheet.width=800;sheet.height=450
   const snapshot=i=>out.drawImage(canvas,i%2*400,Math.floor(i/2)*225,400,225)
   const intro=new Intro(()=>{})
   for(let i=0;i<scenes.length;i++){
    intro.i=i;intro.t=1.4;intro.draw(c,{talk:false,words:''})
    if(scenes[i].id==='sleep')snapshot(0)
    if(scenes[i].id==='roof')snapshot(1)
   }
   drawCave(c,1,{promises:[],words:'',talk:false,done:false})
   drawBagged(c,2,{title:'NED IS IN THE SACK!',gifts:9,last:false});snapshot(2)
   for(const kind of ['stairs','hall'])new Passage(kind).draw(c)
   snapshot(3)
   return sheet.toDataURL().split(',')[1]
  })
  require('fs').writeFileSync('/tmp/elf-scenes.png',Buffer.from(preview,'base64'))
 }finally{await browser.close()}
})()
