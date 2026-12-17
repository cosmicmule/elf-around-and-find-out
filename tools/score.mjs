import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../assets/audio/holiday/',import.meta.url)))
const R=44100,S=Math.sin,E=Math.exp,T=2*Math.PI
let a,n,seed=11
function start(seconds){n=Math.round(seconds*R);a=new Float32Array(n*2)}
function play(time,len,vol,pan,fn){
 let k=Math.round(time*R),last=0
 for(let i=0;i<len*R;i++){
 let t=i/R,r=(seed=seed*16807%2147483647)/1073741824-1
 let v=vol*fn(t,r-last,r)*Math.min(1,t*700,(len-t)*40);last=r
 let j=2*((k+i)%n); a[j]+=v*(1-pan);a[j+1]+=v*(1+pan)
 }}
function save(name,peak=.78){
 let max=.001;for(let x of a)max=Math.max(max,Math.abs(x))
 for(let i=0;i<a.length;i++)a[i]=peak*Math.tanh(1.4*a[i]/max)
 execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','pcm_s16le',name+'.wav'],{input:a})
}
function note(at,m,len,v,p,type='bell'){
 let w=T*440*2**((m-69)/12)
 play(at,len,v,p,t=>{
 let x=t*w
 if(type==='bass')return E(-3*t)*(S(x)+.36*S(2*x)+.17*S(3*x))
 if(type==='keys')return E(-4*t)*S(x+.75*E(-7*t)*S(2*x))
 if(type==='reed')return E(-2*t)*(S(x+.08*S(32*t))+.32*S(3*x)+.14*S(5*x))
 return E(-3.6*t)*(S(x)+.35*S(2.01*x)+.3*E(-9*t)*S(4.18*x))
 })
}
const chords=[[36,55,59,64,69],[33,55,61,64,70],[38,53,57,60,64],[31,53,59,62,69],[40,55,59,62,67],[33,55,61,64,69],[38,53,57,60,64],[31,53,59,62,68],[41,57,60,64,67],[41,56,60,62,65],[40,55,59,62,67],[33,55,61,64,70],[38,53,57,60,64],[31,53,59,62,69],[36,55,57,60,64],[31,53,59,62,68]]
const tune=[
[76,79,84,0,83,79,76,0],[73,76,81,0,82,0,81,76],[77,81,84,0,88,86,84,81],[79,0,0,74,77,0,71,74],
[76,79,83,0,86,0,83,79],[81,0,76,73,70,0,73,76],[77,0,81,84,88,0,86,84],[83,0,0,79,80,0,79,0],
[81,84,88,0,91,0,88,84],[80,84,86,0,89,0,86,84],[79,83,86,0,88,86,83,79],[76,0,73,0,70,0,69,0],
[74,77,81,0,84,81,77,74],[71,74,79,0,83,0,86,0],[84,0,79,76,72,0,0,0],[0,0,0,71,74,77,80,83]]
for(let fast of [false,true]){
 let b=fast?.4:.625;start(64*b)
 chords.forEach(([root,...c],bar)=>{
 for(let i=0;i<8;i++){
 let off=i%2,t=(bar*4+(i>>1)+off*(fast?.5:.62))*b,m=tune[bar][i]
 if(m){
 note(t,m,fast?.23:.95,.145,-.1,fast?'reed':'bell')
 note(t+b*.75,m,.5,.032,.45)
 if(fast||bar>=8)note(t,m-12,.32,.066,.24,'keys')
 }
 if(!off||fast)note(t,root+(fast?[0,12,7,12,0,12,7,10]:[0,0,7,0,12,0,7])[i],b*(fast?.46:.88),.185,0,'bass')
 if([1,4,7].includes(i))c.forEach((x,j)=>note(t+j*.006,x,b*.48,.049,.32,'keys'))
 if(i%4===0||fast&&i===5)play(t,.25,fast?.34:.16,0,x=>E(-17*x)*S(320*x+28*(1-E(-55*x))))
 if(i%4===2)play(t,.18,fast?.11:.046,-.26,(x,h,r)=>E(-24*x)*(r+.5*S(1150*x)))
 play(t,.13,off?.022:.013,i%4<2?.5:-.5,(x,h)=>E(-34*x)*(h+S(24500*x)+.65*S(29300*x)))
 }
 })
 save(fast?'sack-attack':'chimney-swing')
}
for(let [name,notes] of Object.entries({delivery:[72,76,79,84,91],cookie:[79,83,86],level:[72,76,79,83,84,88,91,96],theft:[83,82,77,68]})){
 start(notes.length*.076+.65);notes.forEach((m,i)=>note(i*.076,m,.62,.4,0,name==='theft'?'reed':'bell'));save(name,.52)
}
start(.25);play(0,.23,.5,0,(t,h)=>E(-22*t)*(S(800*t+52*(1-E(-60*t)))+.25*h));save('blaster',.45)
start(.35);play(0,.34,.4,0,(t,h,r)=>Math.sin(9*t)*(h*.2+r)*E(-7*t));save('dash',.34)
