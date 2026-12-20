const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch()
 try{
 const p=await b.newPage()
 await p.goto('http://127.0.0.1:47251/scroll.html')
 await p.click('[data-go=help]');await p.click('[data-go=practice]')
 await p.click('[data-go=parlor]',{timeout:3000})
 console.log(await p.evaluate(async()=>{
 const {Captures,lines,voices,santaLines}=await import('./src/elf-lines.js')
 const {Mixer}=await import('./src/audio.js')
 const m=new Mixer({music:0,voices:1,effects:0})
 m.externalVoices=true;m.init()
 const a=new Captures(m);a.chatty=true;a.load()
 const speak=a.santa.bind(a);a.santa=()=>{}
 while(a.remaining)await new Promise(r=>setTimeout(r,20))
 const total=a.buffers.flat().filter(Boolean).length
 if(total!==142)throw Error('clips '+total)
 for(let voice=0;voice<7;voice++){
 const girl=voice>2&&voice<6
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
 a.reset()
 // Santa's ten lines, and his bagging line played before the elf's complaint.
 if(a.santaBuffers.filter(Boolean).length!==10)throw Error('santa clips')
 const random=Math.random;Math.random=()=>.1
 const heard=new Set()
 for(const cue of ['bag','bag','bag','bag','bag','bag','theft','hurt','swarm','delivery','start','win']){
  a.rested={};a.reset();Math.random=cue==='bag'?()=>random()*.59:()=>.1;speak(cue)
  const id=santaLines.indexOf(a.subtitle)
  if(id<0||a.active.buffer!==a.santaBuffers[id])throw Error('santa '+cue)
  heard.add(id)
 }
 a.reset();a.rested={};Math.random=()=>.1;a.santa=speak;a.scoop({voice:5})
 if(!a.santaBuffers.includes(a.active.buffer))throw Error('santa first')
 a.active.stop();await new Promise(r=>setTimeout(r,120))
 if(!a.buffers[5].includes(a.active?.buffer))throw Error('then the elf')
 Math.random=random;a.reset()
 // Kevin's chants and Santa's promises: every clip plays as itself, Kevin waits his turn, and a promise reports its end.
 const {kevinTimes,kevinLine}=await import('./src/elf-lines.js'),{parlor,kitchen,chimney}=await import('./src/levels.js')
 for(const level of [parlor,kitchen,chimney])for(const r of level.rallies)for(const say of r.say)if(say[0]!=='+'){
  const i=kevinLine(say);if(i<0)continue; // Written for one room and not recorded yet.
  a.kevin(i,{voice:0})
  if(i<0||!a.active||a.active.buffer!==a.kevinBuffers[i]||Math.abs(a.active.buffer.duration-kevinTimes[i])>.1)throw Error('kevin '+say)
  a.kevin(0,{voice:0});if(a.active.buffer!==a.kevinBuffers[i])throw Error('kevin interrupted himself')
  a.reset()
 }
 if(a.kevinBuffers.filter(Boolean).length!==23||a.caveBuffers.filter(Boolean).length!==11)throw Error('story clips')
 let ended=false
 if(!a.cave(3,()=>ended=true)||a.active.buffer!==a.caveBuffers[3])throw Error('cave')
 a.active.stop();await new Promise(r=>setTimeout(r,120));if(!ended)throw Error('cave end')
 a.reset()
 // In play nobody talks over Kevin, and one elf line buys a long silence.
 a.chatty=false;a.rested={};let chanting=true;a.hush=()=>chanting
 a.kevin(0,{voice:0});const kevin=a.active;a.scoop({voice:1});a.say('taunt',{voice:1});a.santa=speak;a.santa('hurt');a.santa('bag',true)
 if(a.active!==kevin||a.waiting.length||a.pending)throw Error('talked over Kevin')
 a.reset();chanting=false;a.santa=()=>{};a.nextWord=-1;let said=0
 for(let i=0;i<50;i++){a.say('taunt',{voice:1});if(a.active)said++;a.stop()}
 if(said!==1)throw Error('too chatty '+said)
 a.reset()
 return 'Santa, Kevin and the caving-in lines passed. Seven voices, mixed queue and missing clips passed. All 142 clips decoded, triggered and matched their subtitle IDs'
 }))
 }finally{await b.close()}
})()
