// Small copies made by tools/shrink.cjs. Only the older game uses the spoken introduction, so that stays in assets/.
const base='./web/audio/'
const names={title:'midnight-loop.mp3',game:'rally-loop.mp3',snow:'snow.mp3',paper:'paper.mp3'}
export class Mixer{
 constructor(options){
 this.options=options;this.buffers={};this.loops={};this.last={}
 }
 init(){
 if(this.ctx||!window.AudioContext)return
 const c=this.ctx=new AudioContext()
 for(let group of ['music','effects','voices']){
 this[group]=c.createGain();this[group].connect(c.destination)
 }
 this.apply()
 for(let id of ['title','game','voice','delivery','blaster','snow','dash','cookie','level','theft','paper','boing','clank','thud','coin']){
 if(id==='voice'&&this.externalVoices)continue
 let file=id==='voice'?(this.voiceFile||'deep-brian.mp3'):'holiday/'+(names[id]||id+'.mp3')
 fetch((id==='voice'?'./assets/audio/':base)+file).then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)).then(b=>{
 this.buffers[id]=b
 if(id==='voice'&&this.pending&&this.current==='game')this.play('voice')
 if(id==='title'||id==='game'){
 let s=c.createBufferSource(),g=c.createGain()
 s.buffer=b;s.loop=true;s.connect(g);g.connect(this.music);g.gain.value=this.current===id?1:0;s.start()
 this.loops[id]={s,g}
 }
 }).catch(e=>console.warn(file,e))
 }
 }
 apply(){
 if(!this.ctx)return
 for(let k of ['music','effects','voices'])this[k].gain.setTargetAtTime(this.options[k]/100*(k==='music' && this.talking && this.options.voices ? .3 : 1),this.ctx.currentTime,.06)
 }
 theme(id){
 this.current=id
 for(let [k,{g}] of Object.entries(this.loops))g.gain.setTargetAtTime(id===k?1:0,this.ctx.currentTime,.18)
 }
 play(id){
 let c=this.ctx
 if(id==='voice')this.pending=!this.buffers.voice
 if(!this.buffers[id]||(id!=='voice'&&c.currentTime-this.last[id]<.05))return
 this.last[id]=c.currentTime
 let s=c.createBufferSource(),g=c.createGain()
 s.buffer=this.buffers[id]
 s.connect(g)
 g.connect(id==='voice'?this.voices:this.effects)
 g.gain.value=({blaster:.48,snow:.75,level:.7,dash:.5,boing:.4,clank:.35,thud:.8,coin:.6})[id]||1
 if(id==='voice'){
 // Keep silent playback for subtitle, mouth and scene timing.
 this.talking=true;this.apply();this.speech=s
 s.onended=()=>{if(this.speech===s){this.talking=false;this.apply()}}
 }
 s.start()
 }
}
