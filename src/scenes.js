// Short scenes played on stage instead of pop-up panels: Santa caving in, and a room well won.
import {caption,figure,workshop,roofTop,write,megaphone,parkedSleigh} from './intro.js'
import {santa,elf,gift,flap} from './sprites.js'
import {W,H} from './view.js'
const crew=[[2,54],[3,128],[6,196],[1,452],[5,524],[4,594]]
// `promises` grows as Santa gives in to each demand.
export function drawCave(c,t,{promises,words,talk,done,why}){
 workshop(c,t)
 crew.forEach(([v,x],i)=>figure(c,x,300-Math.abs(Math.sin(t*6+i))*14,1.7,()=>elf(c,0,0,x<320?1:-1,false,t+i,false,v,flap(!talk))))
 c.fillStyle='#1d1022';c.fillRect(356,240,86,62);c.fillStyle='#c98343';c.fillRect(358,242,82,10);c.fillStyle='#8d5130';c.fillRect(362,252,9,48);c.fillRect(427,252,9,48)
 figure(c,400,242,2,()=>{elf(c,0,0,-1,false,t,false,0,flap(done));c.scale(-1,1);megaphone(c,done,t)})
 figure(c,286,306,2.2,()=>santa(c,0,0,1,talk?-.2:.5,false,t,'blaster',flap(talk)))
 if(why){c.fillStyle='#1d1022';c.fillRect(186,44,268,42);c.fillStyle='#ffcf61';c.fillRect(188,46,264,38);c.fillStyle='#7a1626';c.fillRect(190,48,260,34);write(c,why,W/2,72,20,'#ffdc7f')}
 // Ticked demands on the list behind them.
 c.fillStyle='#1d1022';c.fillRect(120,88,400,16+promises.length*19);c.fillStyle='#f7ebc8';c.fillRect(122,90,396,12+promises.length*19)
 promises.forEach((s,i)=>{c.font='bold 11px Fredoka,sans-serif';c.textAlign='left';c.fillStyle='#17804a';c.fillText('✓',130,107+i*19);c.fillStyle='#7a2532';c.fillText(s,146,107+i*19)})
 if(words)caption(c,'SANTA: '+words,336)
 else if(done)caption(c,'The elves win this year. Press any key to try again.',336)
}
export function drawBagged(c,t,{title,gifts,last,line}){
 roofTop(c,t);parkedSleigh(c,t,296)
 figure(c,236,296,2.2,()=>santa(c,0,0,1,0,false,t,'blaster',flap(t<2.6)))
 for(let i=0;i<gifts;i++)gift(c,286+i%5*20,298-Math.floor(i/5)*17)
 // Kevin always has the last word from the chimney.
 const up=Math.min(1,Math.max(0,(t-1)*3))
 c.save();c.beginPath();c.rect(0,0,W,194);c.clip();figure(c,520,238-up*44,2,()=>{elf(c,0,0,-1,false,t,false,0,flap(t>1.4));c.scale(-1,1);megaphone(c,t>1.4,t)});c.restore()
 c.fillStyle='#1d1022';c.fillRect(130,34,380,60);c.fillStyle='#ffcf61';c.fillRect(132,36,376,56);c.fillStyle='#2a1a38';c.fillRect(134,38,372,52)
 write(c,title,W/2,60,title.length>31?16:20,'#ffdc7f');write(c,gifts+(gifts===1?' gift':' gifts')+' still safe in the sack',W/2,82,13)
 if(line&&t>.6){const w=line.length*6.7+18;c.fillStyle='#24152a';c.fillRect(230-w/2,156,w,24);c.fillStyle='#fff4d2';c.fillRect(232-w/2,158,w-4,20);c.font='bold 11px Fredoka,sans-serif';c.textAlign='center';c.fillStyle='#4a2138';c.fillText(line,230,172)}
 caption(c,last?'More rooms are being built. Kevin is not finished with you!':'Press any key to go on.',340)
}
