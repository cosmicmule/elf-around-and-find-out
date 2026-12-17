const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage()
 await p.goto('http://127.0.0.1:47251/scroll.html')
 await p.click('[data-go=start]',{timeout:3000})
 console.log(await p.evaluate(async()=>{
 const {Captures,lines,voices}=await import('./src/elf-lines.js')
 const {Mixer}=await import('./src/audio.js')
 const m=new Mixer({music:0,voices:1,effects:0})
 m.externalVoices=true;m.init()
 const a=new Captures(m);a.load()
 while(a.remaining)await new Promise(r=>setTimeout(r,20))
 const total=a.buffers.flat().filter(Boolean).length
 if(total!==111)throw Error('clips '+total)
 for(let voice=0;voice<6;voice++){
 const girl=voice>2
 const seen=new Set()
 for(const [kind,count] of girl?[['capture',3],['taunt',1],['rescue',1],['swarm',1]]:[['capture',17],['taunt',6],['rescue',4],['swarm',4]]){
  for(let i=0;i<count;i++){
   if(kind==='capture')a.scoop({voice})
   else a.say(kind,{voice})
   if(!a.active||a.active.buffer!==a.buffers[voice][lines.indexOf(a.subtitle)])throw Error('subtitle')
   if(girl&&!voices[voice].lines.includes(lines.indexOf(a.subtitle)))throw Error('line not recorded')
   if(a.active.playbackRate.value!==1||!girl&&Math.abs(a.active.buffer.duration-a.buffers[0][lines.indexOf(a.subtitle)].duration)>.12)throw Error('wrong voice')
   seen.add(a.subtitle)
   a.stop()
  }
 }
 if(seen.size!==(girl?6:31))throw Error('shuffle '+seen.size)
 }
 a.scoop({voice:1});a.scoop({voice:2});a.active.stop()
 await new Promise(r=>setTimeout(r,100))
 if(!a.buffers[2].includes(a.active.buffer))throw Error('queue')
 a.stop()
 for(const voice of [3,0,5,2,4]){a.scoop({voice})}
 // Each new scoop interrupts nothing here, because capture clips have no speaker.
 for(const voice of [3,0,5,2,4]){
  if(!a.buffers[voice].includes(a.active?.buffer))throw Error('mixed queue '+voice)
  a.active.stop();await new Promise(r=>setTimeout(r,100))
 }
 // A girl with no clips stays silent and must not block the queue.
 a.buffers[3]=[];a.pools={}
 a.say('taunt',{voice:3})
 if(a.active)throw Error('fallback voice')
 a.scoop({voice:3});a.scoop({voice:4})
 if(!a.buffers[4].includes(a.active?.buffer))throw Error('blocked queue')
 a.stop()
 return 'Six voices, mixed queue and missing clips passed. All 111 clips decoded, triggered and matched their subtitle IDs'
 }))
 }finally{await b.close()}
})()
