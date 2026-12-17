const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage()
 await p.goto('http://127.0.0.1:47251/scroll.html')
 await p.click('[data-go=start]',{timeout:3000})
 console.log(await p.evaluate(async()=>{
 const {Captures,lines}=await import('./src/elf-lines.js')
 const {Mixer}=await import('./src/audio.js')
 const m=new Mixer({music:0,voices:1,effects:0})
 m.externalVoices=true;m.init()
 const a=new Captures(m);a.load()
 while(a.remaining)await new Promise(r=>setTimeout(r,20))
 for(let voice=0;voice<3;voice++){
 const seen=new Set()
 for(const [kind,count] of [['capture',17],['taunt',6],['rescue',4],['swarm',4]]){
  for(let i=0;i<count;i++){
   if(kind==='capture')a.scoop({voice})
   else a.say(kind,{voice})
   if(!a.active||a.active.buffer!==a.buffers[voice][lines.indexOf(a.subtitle)])throw Error('subtitle')
   if(a.active.playbackRate.value!==1||Math.abs(a.active.buffer.duration-a.buffers[0][lines.indexOf(a.subtitle)].duration)>.12)throw Error('wrong voice')
   seen.add(a.subtitle)
   a.stop()
  }
 }
 if(seen.size!==31)throw Error('shuffle '+seen.size)
 }
 a.scoop({voice:1});a.scoop({voice:2});a.active.stop()
 await new Promise(r=>setTimeout(r,100))
 if(!a.buffers[2].includes(a.active.buffer))throw Error('queue')
 return 'Three voices and queue passed. All 93 clips decoded, triggered and matched their subtitle IDs'
 }))
 }finally{await b.close()}
})()
