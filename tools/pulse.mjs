import {execFileSync} from 'node:child_process'
let raw=execFileSync('ffmpeg',['-v','error','-i',process.argv[2],'-ac','1','-ar','16000','-f','f32le','-'],{maxBuffer:8000000})
let x=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4),a=[],last=0
for(let i=1;i+80<x.length;i+=80){
 let v=0
 for(let j=i;j<i+80;j++)v+=(x[j]-x[j-1])**2
 v=Math.log(.001+v);a.push(Math.max(0,v-last));last=v
}
let score=d=>a.slice(d).reduce((s,v,i)=>s+v*a[i],0)/(a.length-d)
for(let [l,h] of [[60,95],[125,185],[265,365],[2200,2850],[4300,5550]]){
 let z=[];for(let d=l;d<h;d++)z.push([d,score(d)])
 console.log(z.sort((a,b)=>b[1]-a[1]).slice(0,4))
}
console.log('length',x.length/16000)
