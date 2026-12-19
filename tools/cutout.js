// Finds the thing in the middle of a picture: two sets of colours, one for the thing and one for the wall, and the
// cheapest line between them (the idea known as GrabCut). Runs in a browser page for tools/cut-moves.cjs.
// d is RGBA, sure is 1 for certainly the thing, 2 for certainly wall and 0 for unknown. Returns 1 where the thing is.
window.cutout=(d,w,h,sure,{rounds=5,K=5,gamma=40}={})=>{
 const N=w*h,on=new Uint8Array(N);for(let q=0;q<N;q++)on[q]=sure[q]===2?0:1
 const P=q=>[d[q*4],d[q*4+1],d[q*4+2]],D=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
 const model=(want,old)=>{
  const ids=[];for(let q=0;q<N;q++)if(on[q]===want)ids.push(q)
  let m=old||[];if(!old){m.push(P(ids[0]));while(m.length<K){let far=-1,at=0;for(let i=0;i<ids.length;i+=3){const p=P(ids[i]);let e=1e9;for(const c of m)e=Math.min(e,D(p,c));if(e>far){far=e;at=ids[i]}}m.push(P(at))}}
  else m=old.map(c=>c.m)
  let out;for(let r=0;r<6;r++){out=m.map(()=>({n:0,s:[0,0,0],v:0}));for(const q of ids){const p=P(q);let b=0,e=1e9;m.forEach((c,i)=>{const f=D(p,c);if(f<e){e=f;b=i}});const o=out[b];o.n++;o.v+=e;for(let k=0;k<3;k++)o.s[k]+=p[k]}m=out.map((o,i)=>o.n?o.s.map(v=>v/o.n):m[i])}
  return out.map((o,i)=>({m:m[i],w:Math.max(1e-4,o.n/ids.length),v:Math.max(60,o.v/Math.max(1,o.n)/3)}))
 }
 const cost=(M,p)=>{let s=0;for(const c of M)s+=c.w*Math.pow(c.v,-1.5)*Math.exp(-D(p,c.m)/2/c.v);return -Math.log(s+1e-12)}
 const dirs=[[1,0],[0,1],[1,1],[-1,1]];let sum=0,n=0;for(let y=0;y<h-1;y++)for(let x=1;x<w-1;x++)for(const [i,j] of dirs){sum+=D(P(y*w+x),P((y+j)*w+x+i));n++}
 const beta=n/2/sum
 let F,B
 for(let r=0;r<rounds;r++){
  F=model(1,F);B=model(0,B)
  // Maximum flow (Dinic) over the pixels. Nodes N and N+1 are the thing and the wall.
  const head=new Int32Array(N+2).fill(-1),next=[],to=[],cap=[],add=(a,b,c,e)=>{next.push(head[a]);to.push(b);cap.push(c);head[a]=to.length-1;next.push(head[b]);to.push(a);cap.push(e);head[b]=to.length-1}
  for(let q=0;q<N;q++){const p=P(q);if(sure[q]===1)add(N,q,1e6,0);else if(sure[q]===2)add(q,N+1,1e6,0);else{const a=cost(B,p),b=cost(F,p),l=Math.min(a,b);add(N,q,a-l,0);add(q,N+1,b-l,0)}}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const [i,j] of dirs){const u=x+i,v=y+j;if(u<0||u>=w||v>=h)continue;const c=gamma*Math.exp(-beta*D(P(y*w+x),P(v*w+u)))/Math.hypot(i,j);add(y*w+x,v*w+u,c,c)}
  const level=new Int32Array(N+2),it=new Int32Array(N+2),Q=new Int32Array(N+2)
  const bfs=()=>{level.fill(-1);level[N]=0;let a=0,b=0;Q[b++]=N;while(a<b){const q=Q[a++];for(let e=head[q];e>=0;e=next[e])if(cap[e]>1e-6&&level[to[e]]<0){level[to[e]]=level[q]+1;Q[b++]=to[e]}}return level[N+1]>=0}
  for(let g=0;g<400&&bfs();g++){it.set(head)
   for(;;){const path=[];let q=N;while(q!==N+1){let e=it[q];while(e>=0&&!(cap[e]>1e-6&&level[to[e]]===level[q]+1))e=next[e];it[q]=e
     if(e<0){if(q===N)break;level[q]=-2;const b=path.pop();q=to[b^1];continue}path.push(e);q=to[e]}
    if(q===N)break;let f=1e9;for(const e of path)f=Math.min(f,cap[e]);for(const e of path){cap[e]-=f;cap[e^1]+=f}}}
  for(let q=0;q<N;q++)on[q]=level[q]>=0?1:0
 }
 return on
}
