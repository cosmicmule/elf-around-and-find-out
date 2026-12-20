// Plays speech faster without raising its pitch: short overlapping slices are laid closer together,
// each one nudged to where its wave lines up best with the slice before (WSOLA).
export const ELF_TEMPO=1.25
export function faster(ctx,buffer,rate=ELF_TEMPO){
 return assemble(ctx,buffer.sampleRate,stretch(channels(buffer),buffer.sampleRate,rate))
}
const channels=b=>Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i))
function assemble(ctx,sr,data){
 const out=ctx.createBuffer(data.length,data[0].length,sr)
 data.forEach((a,i)=>out.copyToChannel(a,i))
 return out
}
export function stretch(data,sr,rate){
 const length=data[0].length,hop=Math.round(sr*.015),win=hop*2,seek=Math.round(sr*.008)
 if(length<win*3||rate===1)return data
 const n=Math.floor((length/rate-win)/hop)+1,out=data.map(()=>new Float32Array(n*hop+hop))
 const first=data[0],starts=[0]
 for(let i=1;i<n;i++){
  // `want` carries straight on from the slice before. `aim` is where the faster clock says to be.
  const want=starts[i-1]+hop,aim=Math.round(i*hop*rate)
  let best=-Infinity,at=Math.min(aim,length-win)
  for(let s=Math.max(0,aim-seek),end=Math.min(length-win,aim+seek);s<=end;s+=3){
   let dot=0,power=1e-6
   for(let j=0;j<hop&&want+j<length;j+=4){const v=first[s+j];dot+=v*first[want+j];power+=v*v}
   const score=dot/Math.sqrt(power);if(score>best){best=score;at=s}
  }
  starts.push(at)
 }
 for(let ch=0;ch<data.length;ch++){
  const a=data[ch],b=out[ch]
  starts.forEach((s,i)=>{for(let j=0;j<win;j++){
   const fade=j<hop?i?.5-.5*Math.cos(Math.PI*j/hop):1:i<n-1?.5+.5*Math.cos(Math.PI*(j-hop)/hop):1
   b[i*hop+j]+=(a[s+j]??0)*fade
  }})
 }
 return out
}
// Serialize jobs so only one clip is copied at a time. Keep the source for other pitches.
let line=Promise.resolve(),worker
async function processClip(ctx,buffer,rate=ELF_TEMPO){
 if(rate===1)return buffer
 if(worker!==null&&typeof Worker!=='undefined'){
  try{
   worker??=new Worker(new URL('./tempo-worker.js',import.meta.url),{type:'module'})
   const data=await new Promise((resolve,reject)=>{
    worker.onmessage=e=>resolve(e.data)
    worker.onerror=worker.onmessageerror=reject
    worker.postMessage({data:channels(buffer),sr:buffer.sampleRate,rate})
   })
   return assemble(ctx,buffer.sampleRate,data)
  }catch{
   worker?.terminate();worker=null
  }
 }
 await new Promise(go=>globalThis.requestIdleCallback?requestIdleCallback(go,{timeout:40}):setTimeout(go,8))
 return faster(ctx,buffer,rate)
}
export const quicken=(ctx,buffer,rate)=>line=line.catch(()=>{}).then(()=>processClip(ctx,buffer,rate))
