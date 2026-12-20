import {stretch} from './tempo.js'
self.onmessage=({data:{data,sr,rate}})=>{
 const out=stretch(data,sr,rate)
 self.postMessage(out,out.map(a=>a.buffer))
}
