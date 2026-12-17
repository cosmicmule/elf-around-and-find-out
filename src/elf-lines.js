export const lines=[
 "I'm not a present!",
 "I want my lawyer!",
 "That tickles!",
 "Does this come in green?",
 "Kevin! Get the scissors!",
 "Ooh! I look fabulous!",
 "It smells like socks in here!",
 "I was on my lunch break!",
 "Wait! Is that my bike?",
 "This is why we unionized!",
 "All I want is dental insurance!",
 "I want my mommy!",
 "I'm going to tell Mrs. Claus!",
 "Hey! You stole my bow gun!",
 "Don't shake me! I'm fragile!",
 "I get carsick in bags!",
 "Who packed the tuna sandwich?",
 "Come and get me, fatty!",
 "You call that a dash?",
 "Hey, Santa! Your sleigh's getting towed!",
 "Nice belt! Is it load-bearing?",
 "Can't catch me, chimney cheeks!",
 "Last one to Santa's a fruitcake!",
 "Hold still! I watched a tutorial!",
 "Which end do I pull?",
 "Stop squirming! That's my beard!",
 "Stand back! I'm a gift wrapper!",
 "Surround him! Both sides!",
 "Get him! He's full of cookies!",
 "Go for the ankles!",
 "Everybody pile on!"
]
const groups={capture:[0,17],taunt:[17,23],rescue:[23,27],swarm:[27,31]}
export const santaLines=[
 "I got you, you little bad, bad elf!",
 "Into the sack, you naughty little pickle!",
 "Nighty night, jingle britches!",
 "Tell the North Pole jail I said hello!",
 "Hey! Get back here with that present!",
 "Ow! Right in the cookies!",
 "Oh, candy canes. Here they all come!",
 "Special delivery! Merry Christmas!",
 "All right, you little troublemakers. Santa's home!",
 "Ho ho ho! Christmas is saved!"
]
// Kevin's own lines. The first 18 match his chants in level.rallies and the last five wait for the finale.
export const kevinLines=[
 "What do we want?","When do we want it?","Santa works one night a year!","We work the other 364!",
 "Show him, Ned! Crack that nut!","Four days or no presents!",
 "Who drinks all the cocoa?","What do we get?","One marshmallow each is an insult!","Unlimited cocoa, or no Christmas!",
 "Chef! Show him the special!","No cocoa, no cookies!",
 "Who speaks for the elves?","And what does he say?","We want our own union rep!","Keep climbing, my friends!",
 "He is nearly at the roof!","Sooty! You are up next!",
 "So, big man. You finally found the guy with the megaphone.","Ten demands, Santa! I laminated them!",
 "Dental insurance! And no more short jokes!","You can't bag an idea! Wait. Is that a bag?","Fine! But I'm keeping the sunglasses!"
]
// Clip lengths in seconds, so the chant waits for each line to finish.
export const kevinTimes=[1.11,1.04,2.31,2.93,2.09,2.38,1.67,0.97,2.31,2.73,1.74,2.52,1.61,1.25,1.88,1.68,1.95,1.96,4.28,2.44,3.2,3.91,2.73]
export const kevinLine=text=>kevinLines.findIndex(l=>l.toUpperCase()===text)
// Chance to speak, then the quiet time in seconds before the same kind repeats.
const santaCues={
 bag:{ids:[0,1,2,3],chance:.6,rest:16},theft:{ids:[4],chance:.6,rest:28},hurt:{ids:[5],chance:.5,rest:28},
 swarm:{ids:[6],chance:.5,rest:45},delivery:{ids:[7],chance:1,rest:8},
 start:{ids:[8],chance:1,rest:0},win:{ids:[9],chance:1,rest:0}
}
const passing=cue=>santaCues[cue].rest>0
const every=lines.map((_,i)=>i)
// The first three actors recorded every line. The girls each have their own six.
export const voices=[
 {folder:'',lines:every},
 {folder:'pip/',lines:every},
 {folder:'squeaks/',lines:every},
 {folder:'holly/',lines:[0,4,12,21,23,28],solo:true},
 {folder:'ivy/',lines:[3,7,16,19,24,27],solo:true},
 {folder:'noel/',lines:[2,5,10,22,26,29],solo:true},
 {folder:'barry/',lines:every}
]
export class Captures{
 constructor(mixer){
  this.mixer=mixer;this.buffers=voices.map(()=>[]);this.santaBuffers=[];this.kevinBuffers=[];this.caveBuffers=[];this.rested={};this.pools={};this.previous={}
  this.reset()
 }
 // Kevin has the floor while he chants. Between chants the elves speak rarely.
 quiet(){return !this.chatty&&!!this.hush?.()}
 free(kind,gap){
  if(this.chatty)return true
  const now=this.mixer.ctx?.currentTime??0
  if(this.quiet()||this.active||this.waiting.length||now<(this.nextWord??-1))return false
  this.nextWord=now+gap;return true
 }
 reset(){
  this.waiting=[];this.pending=null;this.stop()
 }
 stop(){
  this.active=null;this.subtitle='';this.speaker=null;this.santaTalks=false
  this.mixer.speech?.stop()
 }
 load(){
  const c=this.mixer.ctx
  if(!c||this.loading)return
  this.loading=true
  this.remaining=voices.reduce((n,v)=>n+v.lines.length,santaLines.length+kevinLines.length+11)
  const extra=(name,list,count)=>{for(let i=0;i<count;i++)(async()=>{
   try{
    const res=await fetch('./assets/audio/'+name+i+'.mp3')
    list[i]=await c.decodeAudioData(await res.arrayBuffer())
   }catch(err){console.warn('Could not load',name+i,err)}
   this.remaining--;this.next()
  })()}
  extra('kevin/',this.kevinBuffers,kevinLines.length);extra('santa/cave-',this.caveBuffers,11)
  santaLines.forEach(async(_,i)=>{
   try{
    const res=await fetch('./assets/audio/santa/'+i+'.mp3')
    this.santaBuffers[i]=await c.decodeAudioData(await res.arrayBuffer())
   }catch(err){console.warn('Could not load Santa line',i,err)}
   this.remaining--;this.next()
  })
  voices.forEach(({folder,lines:ids},voice)=>ids.forEach(async i=>{
   try{
    const file=i>10?'elf-'+String(i-11).padStart(2,'0')+'.mp3':i===10?'dental.mp3':'capture'+i+'.mp3'
    const res=await fetch('./assets/audio/'+folder+file)
    this.buffers[voice][i]=await c.decodeAudioData(await res.arrayBuffer())
   }catch(err){console.warn('Could not load elf line',i,err)}
   this.remaining--;this.next()
  }))
 }
 // Kevin's chant draws its own caption. It never talks over a bagging or Santa.
 kevin(i,who){
  if(this.remaining||this.active||this.waiting.length||!this.kevinBuffers[i])return
  this.play(this.kevinBuffers[i],'',who)
 }
 // Santa gives in, one promise at a time. Returns false when the clip is missing.
 cave(i,done){
  this.reset()
  if(this.remaining||!this.caveBuffers[i])return false
  this.play(this.caveBuffers[i],'',null,true)
  const clip=this.active
  clip.addEventListener('ended',()=>done())
  return true
 }
 scoop(elf){
  if(this.quiet())return
  if(this.speaker)this.stop()
  this.santa('bag',true)
  if(!this.free('capture',9))return
  this.waiting.push({kind:'capture',e:null,voice:elf?.voice??0});this.next()
 }
 // Santa talks between the elves. Only bagging, swarms and level cues may queue.
 santa(cue,queue=false){
  if(passing(cue)&&this.quiet())return
  const {ids,chance,rest}=santaCues[cue],now=this.mixer.ctx?.currentTime??0
  if(now<(this.rested[cue]??-1)||Math.random()>=chance)return
  if(!queue&&(this.active||this.waiting.length))return
  if(cue==='bag'&&this.waiting.length)return
  this.rested[cue]=now+rest
  const pool=ids.filter(i=>ids.length===1||i!==this.lastBag),i=pool[Math.floor(Math.random()*pool.length)]
  if(cue==='bag')this.lastBag=i
  this.waiting.push({santa:i});this.next()
 }
 say(kind,e){
  if(!this.free(kind,15))return
  if(kind==='taunt'&&(this.active||this.waiting.length)){this.waiting.push({kind,e});return}
  if(this.active||this.waiting.length)return
  this.pending={kind,e};this.next()
 }
 next(){
  if(this.remaining||this.active||(!this.waiting.length&&!this.pending))return
  const {santa,kind,e=null,voice=e?.voice??0}=this.waiting.length?this.waiting.shift():this.pending
  this.pending=null
  if(santa!==undefined){
   if(this.santaBuffers[santa])this.play(this.santaBuffers[santa],santaLines[santa],null,true)
   else this.next()
   return
  }
  if(e?.stun){this.next();return}
  const {solo}=voices[voice],key=solo?kind+voice:kind,source=this.buffers[solo?voice:0]
  const pool=this.pools[key]??=[]
  if(!pool.length){
   const [first,end]=groups[kind]
   for(let i=first;i<end;i++)if(source[i])pool.push(i)
   for(let i=pool.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[pool[i],pool[j]]=[pool[j],pool[i]]
   }
   if(pool.length>1&&pool.at(-1)===this.previous[key])pool.unshift(pool.pop())
  }
  if(!pool.length){this.next();return}
  const i=this.previous[key]=pool.pop()
  this.play(this.buffers[voice][i]??source[i],lines[i],e)
 }
 play(buffer,text,e,santa=false){
  this.santaTalks=santa
  this.subtitle=text;this.speaker=e
  const m=this.mixer
  m.buffers.voice=buffer;m.play('voice')
  const clip=this.active=m.speech
  clip.addEventListener('ended',()=>{
   if(this.active!==clip)return
   this.active=null;this.subtitle='';this.speaker=null;this.santaTalks=false;this.next()
  })
 }
}
