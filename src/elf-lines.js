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
  this.mixer=mixer;this.buffers=voices.map(()=>[]);this.pools={};this.previous={}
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
  this.remaining=voices.reduce((n,v)=>n+v.lines.length,0)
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
  this.waiting.push(elf?.voice??0);this.next()
 }
 say(kind,e){
  if(this.active||this.waiting.length)return
  this.pending={kind,e};this.next()
 }
 next(){
  if(this.remaining||this.active||(!this.waiting.length&&!this.pending))return
  const {kind,e,voice=e?.voice??0}=this.waiting.length?{kind:'capture',e:null,voice:this.waiting.shift()}:this.pending
  this.pending=null
  if(e?.stun)return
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
  this.subtitle=lines[i];this.speaker=e
  const m=this.mixer
  m.buffers.voice=this.buffers[voice][i]??source[i];m.play('voice')
  const clip=this.active=m.speech
  clip.addEventListener('ended',()=>{
   if(this.active!==clip)return
   this.active=null;this.subtitle='';this.speaker=null;this.next()
  })
 }
}
