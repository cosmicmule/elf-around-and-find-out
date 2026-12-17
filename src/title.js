import {animateRug} from './parlor.js'
import {drawRoom} from './room.js'
import {santa,elf,gift} from './sprites.js'
const letters={
 S:[31,16,16,31,1,1,31],E:[31,16,16,30,16,16,31],A:[14,27,17,31,17,17,17],
 O:[14,27,17,17,17,27,14],N:[17,25,25,21,19,19,17],"'":[3,3,2,0,0,0,0],
 B:[30,17,17,30,17,17,30],T:[31,4,4,4,4,4,4],I:[31,4,4,4,4,4,31],G:[15,16,16,23,17,17,15]}
function sign(c,text,top,s,colors){
 let w=(text.length*6-1-(text.includes("'")?3:0))*s+(text.length-1)*2
 for(let [pad,y,color] of [[4,5,'#190a22'],[4,0,'#190a22'],[2,1,'#ffb53b'],[1,2,'#84203a'],[0,0,null]]){
 let x=Math.round(240-w/2)
 for(let ch of text){
 let size=ch==="'"?2:5
 letters[ch].forEach((bits,i)=>{
 c.fillStyle=color||colors[i]
 for(let j=0;j<size;j++)if(bits&(1<<(size-1-j)))c.fillRect(x+j*s-pad,top+i*s+y-pad,s+pad*2,s+pad*2)
 })
 x+=(size+1)*s+2
 }
 }
}
export function title(c,t){
 drawRoom(c,1,t,true)
 animateRug(c,t)
 let wash=c.createLinearGradient(0,0,0,270)
 wash.addColorStop(0,'#170c28bb');wash.addColorStop(.6,'#210c2875');wash.addColorStop(1,'#13091c88')
 c.fillStyle=wash;c.fillRect(0,0,480,270)
 for(let i=0;i<100;i++){
 let x=(i*347+Math.round(7*Math.sin(t+i)))%480,y=Math.floor((i*71+t*(9+i%17))%270)
 c.fillStyle=i%3?'#ffeac398':'#fffde9';c.fillRect(x,y,1+i%2,1+i%2)
 }
 c.save();c.translate(0,Math.round(1.4*Math.sin(2*t)))
 sign(c,"SEASON'S",21,6,['#fff','#fffcea','#ffefb2','#ffea84','#ffd05c','#ffbf37','#ffab24'])
 sign(c,'BEATINGS',77,7,['#fff8ea','#ffbd83','#ff7460','#f74540','#ee302d','#d81f32','#b41637'])
 for(let i=0;i<4;i++){
 let x=[87,391,59,421][i],y=[40,40,96,96][i],r=Math.round(5+2*Math.sin(4*t+i))
 c.fillStyle='#ffdd74';c.fillRect(x-r,y-1,r*2+1,3);c.fillRect(x-1,y-r,3,r*2+1)
 c.fillStyle='#fff';c.fillRect(x-1,y-1,3,3)
 }
 c.restore()
 c.save();c.translate(78,222+Math.round(Math.sin(3*t)));c.scale(2,2);santa(c,0,0,1,0,false,t,'blaster');c.restore()
 c.save();c.translate(405,223+Math.round(Math.sin(6*t)*2));c.scale(2,2);elf(c,0,0,-1,true,t,true);c.restore()
 gift(c,365,230);gift(c,435,226)
}
