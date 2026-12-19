// Plays speech faster without raising its pitch: short overlapping slices are laid closer together,
// each one nudged to where its wave lines up best with the slice before (WSOLA).
export const ELF_TEMPO=1.25
export function faster(ctx,buffer,rate=ELF_TEMPO){
 const sr=buffer.sampleRate,hop=Math.round(sr*.015),win=hop*2,seek=Math.round(sr*.008),length=buffer.length
 if(length<win*3||rate===1)return buffer
 const n=Math.floor((length/rate-win)/hop)+1,out=ctx.createBuffer(buffer.numberOfChannels,n*hop+hop,sr)
 const first=buffer.getChannelData(0),starts=[0]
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
 for(let ch=0;ch<buffer.numberOfChannels;ch++){
  const a=buffer.getChannelData(ch),b=out.getChannelData(ch)
  starts.forEach((s,i)=>{for(let j=0;j<win;j++){
   const fade=j<hop?i?.5-.5*Math.cos(Math.PI*j/hop):1:i<n-1?.5+.5*Math.cos(Math.PI*(j-hop)/hop):1
   b[i*hop+j]+=(a[s+j]??0)*fade
  }})
 }
 return out
}
// One clip at a time with a breath between them. All of them in one go froze a slow computer for seconds.
let line=Promise.resolve()
const breath=()=>new Promise(go=>globalThis.requestIdleCallback?requestIdleCallback(go,{timeout:40}):setTimeout(go,8))
export const quicken=(ctx,buffer,rate)=>line=line.catch(()=>{}).then(breath).then(()=>faster(ctx,buffer,rate))
