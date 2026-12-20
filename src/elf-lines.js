import {quicken,ELF_TEMPO} from './tempo.js'
import {spoken,settle,line,linesOf,pitches} from './speech.js'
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
// Clip lengths in seconds as they are played, so the chant waits for each line to finish.
export const kevinTimes=[1.11,1.04,2.31,2.93,2.09,2.38,1.67,0.97,2.31,2.73,1.74,2.52,1.61,1.25,1.88,1.68,1.95,1.96,4.28,2.44,3.2,3.91,2.73].map(s=>s/ELF_TEMPO)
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
  this.mixer=mixer;this.buffers=voices.map(()=>[]);this.santaBuffers=[];this.kevinBuffers=[];this.caveBuffers=[];this.clips=new Map();this.parts=['intro','cellar'];this.rested={};this.pools={};this.previous={};this.words=null;this.unsaid={}
  this.reset()
 }
 // Called when a room starts, with what people say there.
 enter(words,part){this.part=part;settle(part);this.words=words&&{...words,bag:words.santa.bag}
  for(const kind in words?.more)this.words[kind]=[...words[kind],...words.more[kind]]
  this.unsaid={}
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
 // The recordings of these rooms (or 'intro') are fetched, and those of every other room are let go.
 fetch(parts){
  parts=this.parts=[...new Set([...parts,'yells','gloats'])];const c=this.mixer.ctx
  if(!c||!this.loading)return
  for(const id of this.clips.keys())if(!parts.includes(id.split('/')[0]))this.clips.delete(id)
  for(const l of parts.flatMap(linesOf))if(!this.clips.has(l.id)){
   this.clips.set(l.id,null)
   ;(async()=>{
    try{
     const raw=await c.decodeAudioData(await (await fetch('./web/audio/lines/'+l.id+'.mp3')).arrayBuffer())
     // One take serves all four boys: each gets a copy that keeps the same speed once it plays at his pitch.
     let clip=raw
     if(l.who==='solo'){
      clip={0:raw}
      for(const v in l.girls)clip[v]=await c.decodeAudioData(await (await fetch('./web/audio/lines/'+l.id.split('/')[0]+'/'+l.girls[v]+'.mp3')).arrayBuffer())
     }
     if(l.who==='elf'){clip={};for(const v in pitches)clip[v]=await quicken(c,raw,l.tempo/pitches[v])}
     else if(l.tempo!==1)clip=await quicken(c,raw,l.tempo)
     if(this.clips.has(l.id))this.clips.set(l.id,clip)
    }catch(err){this.clips.delete(l.id);console.warn('Could not load',l.id,err)}
   })()
  }
 }
 has(text){const l=spoken(text);return !!l&&!!this.clips.get(l.id)}
 // Plays a recorded line. Returns false when it has no voice yet.
 speak(text,who=null,{santa=false,words,voice=0,kind='',l=spoken(text,kind)}={}){
  let clip=l&&this.clips.get(l.id)
  if(!clip)return false
  let rate=1
  if(l.who==='elf'){if(!clip[voice])voice=0;rate=pitches[voice];clip=clip[voice]}
  // Answers are sped up like a tape, so the boys differ a little in pace as well as pitch.
  if(l.who==='solo'){rate=clip[voice]?1:(pitches[voice]??1)**.6;clip=clip[voice]||clip[0]}
  this.play(clip,words??l.text,who,santa);this.active.playbackRate.value=rate
  return true
 }
 // One line of the story, whatever else is being said.
 tell(id,words){
  this.reset();const l=line(id);this.teller=l.who
  if(!this.speak(l.text,null,{santa:l.who==='santa',words,l}))this.show(words??l.text,null,l.who==='santa')
 }
 // A tied elf's yell. It only sounds when nobody else is talking, is never cut off, and the next line waits for it.
 // Returns false when there is nothing to hear, so that no silent bubble shows.
 yell(e){
  const l=spoken(e.panic),clips=l&&this.clips.get(l.id),c=this.mixer.ctx
  if(!c)return true
  if(!clips||this.cry||this.active||this.quiet())return false
  const s=this.cry=c.createBufferSource(),own=clips[e.voice]
  s.buffer=own||clips[0];s.playbackRate.value=own?1:(pitches[e.voice]??1)**.6
  s.connect(this.mixer.voices);s.onended=()=>{if(this.cry===s){this.cry=null;this.next()}};s.start()
  return true
 }
 // Runs once the line being said is over. Anything still waiting is dropped.
 after(then){
  this.waiting=[];this.pending=null
  if(this.active?.addEventListener)this.active.addEventListener('ended',()=>setTimeout(then,20));else if(this.active)this.active.then=then;else then()
 }
 // Kevin's new chants and the crew's answers. The chant draws its own caption.
 chant(say,who){if(!this.active&&!this.cry&&!this.waiting.length)this.speak(say,who,{words:'',voice:who?.voice??0,kind:say[0]==='+'?'crew':'kevin'})}
 // A boss only talks when nobody else does.
 defy(text,who){
  if(this.active||this.cry||this.waiting.length)return false
  if(!this.speak(text,who,{voice:who?.voice??0}))this.show(text.replace(/\[.*?\]\s*/g,''),who)
  return true
 }
 heckle(text,who,words){return !this.active&&!this.cry&&!this.waiting.length&&this.speak(text,who,{words,kind:'boss'})}
 load(){
  const c=this.mixer.ctx
  if(!c||this.loading)return
  this.loading=true;this.fetch(this.parts)
  this.remaining=voices.reduce((n,v)=>n+v.lines.length,santaLines.length+kevinLines.length+11)
  const extra=(name,list,count)=>{for(let i=0;i<count;i++)(async()=>{
   try{
    const res=await fetch('./web/audio/'+name+i+'.mp3')
    const clip=await c.decodeAudioData(await res.arrayBuffer());list[i]=list===this.kevinBuffers?await quicken(c,clip):clip
   }catch(err){console.warn('Could not load',name+i,err)}
   this.remaining--;this.next()
  })()}
  extra('kevin/',this.kevinBuffers,kevinLines.length);extra('santa/cave-',this.caveBuffers,11)
  santaLines.forEach(async(_,i)=>{
   try{
    const res=await fetch('./web/audio/santa/'+i+'.mp3')
    this.santaBuffers[i]=await c.decodeAudioData(await res.arrayBuffer())
   }catch(err){console.warn('Could not load Santa line',i,err)}
   this.remaining--;this.next()
  })
  voices.forEach(({folder,lines:ids},voice)=>ids.forEach(async i=>{
   try{
    const file=i>10?'elf-'+String(i-11).padStart(2,'0')+'.mp3':i===10?'dental.mp3':'capture'+i+'.mp3'
    const res=await fetch('./web/audio/'+folder+file)
    this.buffers[voice][i]=await quicken(c,await c.decodeAudioData(await res.arrayBuffer()))
   }catch(err){console.warn('Could not load elf line',i,err)}
   this.remaining--;this.next()
  }))
 }
 // Kevin's chant draws its own caption. It never talks over a bagging or Santa.
 kevin(i,who){
  if(this.remaining||this.active||this.cry||this.waiting.length||!this.kevinBuffers[i])return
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
  // Nobody is cut off. Whoever is talking finishes first, and a long queue gets no longer.
  if(this.waiting.length>1&&!this.chatty)return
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
  const text=cue==='bag'&&this.room('bag',0)
  this.waiting.push(text?{text,santa:true}:{santa:i});this.next()
 }
 say(kind,e){
  if(!this.free(kind,15))return
  if(kind==='taunt'&&(this.active||this.waiting.length)){this.waiting.push({kind,e});return}
  if(this.active||this.waiting.length)return
  this.pending={kind,e};this.next()
 }
 next(){
  if(this.remaining||this.active||this.cry||(!this.waiting.length&&!this.pending))return
  const {santa,text,kind,e=null,voice=e?.voice??0}=this.waiting.length?this.waiting.shift():this.pending
  this.pending=null
  if(text){if(!this.speak(text,null,{santa:true}))this.next();return}
  if(santa!==undefined){
   if(this.santaBuffers[santa])this.play(this.santaBuffers[santa],santaLines[santa],null,true)
   else this.next()
   return
  }
  if(e?.stun){this.next();return}
  const words=this.room(kind,voice)
  if(words&&this.speak(words,e,{voice}))return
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
 // A line written for this room (src/level-lines.js), if it has a voice: half the time in the cellar, four times in five elsewhere (Manny, 2026-12-19).
 // Swarms stay at half, because the general line “Surround him!” calls in more elves. Santa’s bagging lines stay at half too. Holly, Ivy and Noel have one line each in a room, so they mix it half and half with their general ones.
 room(kind,voice){
  const girl=voices[voice].solo
  if(girl){const own=this.words?.girls?.[voices[voice].folder.slice(0,-1)]?.[kind];return own&&this.has(own)&&Math.random()<.5?own:null}
  const list=this.words?.[kind]?.filter(s=>this.has(s))
  // Among the sleeping children Santa only bags in a whisper.
  if(!list?.length||!(kind==='bag'&&this.part==='bedroom')&&Math.random()<(this.part==='cellar'||kind==='bag'||kind==='swarm'?.5:.2))return null
  const left=this.unsaid[kind]?.length?this.unsaid[kind]:this.unsaid[kind]=[...list]
  return left.splice(Math.floor(Math.random()*left.length),1)[0]
 }
 show(text,e,santa=false){
  this.santaTalks=santa;this.subtitle=text;this.speaker=e
  const turn=this.active={}
  setTimeout(()=>this.finish(turn),1300+text.length*45)
 }
 finish(turn){
  if(this.active!==turn)return
  this.active=null;this.subtitle='';this.speaker=null;this.santaTalks=false;this.next();turn.then?.()
 }
 // Santa's one remark about the room, after anything already waiting. Pass 'start' or 'win'. Says whether he has one with a voice.
 remark(when){
  const text=this.words?.santa[when]
  if(!text||!spoken(text))return false
  this.waiting.push({text,santa:true});this.next();return true
 }
 play(buffer,text,e,santa=false){
  this.santaTalks=santa
  this.subtitle=text;this.speaker=e
  if(text===lines[groups.swarm[0]])this.surround?.(e) // The order itself calls them in.
  const m=this.mixer
  m.buffers.voice=buffer;m.play('voice')
  const clip=this.active=m.speech
  clip.addEventListener('ended',()=>this.finish(clip))
 }
}
