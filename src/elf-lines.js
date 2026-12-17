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
// Chance to speak, then the quiet time in seconds before the same kind repeats.
const santaCues={
 bag:{ids:[0,1,2,3],chance:.6,rest:5},theft:{ids:[4],chance:.8,rest:14},hurt:{ids:[5],chance:.7,rest:14},
 swarm:{ids:[6],chance:.7,rest:22},delivery:{ids:[7],chance:1,rest:8},
 start:{ids:[8],chance:1,rest:0},win:{ids:[9],chance:1,rest:0}
}
const every=lines.map((_,i)=>i)
// The first three actors recorded every line. The girls each have their own six.
export const voices=[
 {folder:'',lines:every},
 {folder:'pip/',lines:every},
 {folder:'squeaks/',lines:every},
 {folder:'holly/',lines:[0,4,12,21,23,28],solo:true},
 {folder:'ivy/',lines:[3,7,16,19,24,27],solo:true},
 {folder:'noel/',lines:[2,5,10,22,26,29],solo:true}
]
export class Captures{
 constructor(mixer){
  this.mixer=mixer;this.buffers=voices.map(()=>[]);this.santaBuffers=[];this.rested={};this.pools={};this.previous={}
  this.reset()
 }
 reset(){
  this.waiting=[];this.pending=null;this.stop()
 }
 stop(){
  this.active=null;this.subtitle='';this.speaker=null
  this.mixer.speech?.stop()
 }
 load(){
  const c=this.mixer.ctx
  if(!c||this.loading)return
  this.loading=true
  this.remaining=voices.reduce((n,v)=>n+v.lines.length,santaLines.length)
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
 scoop(elf){
  if(this.speaker)this.stop()
  this.santa('bag',true)
  this.waiting.push({kind:'capture',e:null,voice:elf?.voice??0});this.next()
 }
 // Santa talks between the elves. Only bagging, swarms and level cues may queue.
 santa(cue,queue=false){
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
  if(kind==='taunt'&&(this.active||this.waiting.length)){this.waiting.push({kind,e});return}
  if(this.active||this.waiting.length)return
  this.pending={kind,e};this.next()
 }
 next(){
  if(this.remaining||this.active||(!this.waiting.length&&!this.pending))return
  const {santa,kind,e=null,voice=e?.voice??0}=this.waiting.length?this.waiting.shift():this.pending
  this.pending=null
  if(santa!==undefined){
   if(this.santaBuffers[santa])this.play(this.santaBuffers[santa],santaLines[santa],null)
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
 play(buffer,text,e){
  this.subtitle=text;this.speaker=e
  const m=this.mixer
  m.buffers.voice=buffer;m.play('voice')
  const clip=this.active=m.speech
  clip.addEventListener('ended',()=>{
   if(this.active!==clip)return
   this.active=null;this.subtitle='';this.speaker=null;this.next()
  })
 }
}
