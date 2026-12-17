import {Game} from './game.js'
import {Mixer} from './audio.js'
import {title} from './title.js'
const c=document.querySelector('canvas').getContext('2d'),ui=document.querySelector('#ui')
c.scale(3,3);c.imageSmoothingEnabled=false
const storage='seasons.beatings.1'
let data={speed:0,fire:0,health:0,stars:0,weapon:'blaster',shotgun:false,star:false,music:34,effects:62,voices:94,subtitles:true,best:0}
let saving=true
try{Object.assign(data,JSON.parse(localStorage.getItem(storage)||'{}'))}catch{saving=false}
function save(){try{localStorage.setItem(storage,JSON.stringify(data))}catch{saving=false}}
const mixer=new Mixer(data),keys=new Set()
let game,scene,back='home',last=performance.now(),hud='',earned=0
const weapons={blaster:'Snowball blaster',shotgun:'Gingerbread shotgun',star:'Christmas star'}
const skills={speed:['Jingle Jog','Movement speed',8],fire:['Trigger Happy','Firing speed',8],health:['Extra Cookies','Max hearts',1]}
function button(text,id,style='',disabled=false){
 return '<button data-id="'+id+'" class="'+style+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
}
function show(name,content){
 keys.clear();scene=name;hud=''
 ui.className=name==='home'?'':name==='play'?'hud':'dim'
 ui.innerHTML=content
}
function panel(name,heading,body){
 show(name,'<section class="panel"><h1>'+heading+'</h1>'+body+'</section>')
}
function home(){
 game=null;mixer.speech?.stop();mixer.theme('title')
 show('home',(mixer.ctx?'':button('♫ Play theme','listen','listen'))+'<div class="home">'+button('▶ Start run','start','primary')+
 '<div class="row">'+button('Workshop','shop')+button('How to play','help')+button('Audio','audio')+'</div></div>'+
 '<div class="foot small">'+(saving?'★ '+data.stars+' stars &nbsp; · &nbsp; '+weapons[data.weapon]+' &nbsp; · &nbsp; Enter to start':'Storage unavailable · progress lasts this session')+'</div>')
}
function help(){
 panel('help','Save Christmas!',[
 ['W A S D','Move Santa'],['← ↑ ↓ →','Hold to fire • combine arrows to aim diagonally'],['Space','Dash past elves'],['Walk over gifts','Collect presents dropped by elves'],['E near the tree','Deliver your haul'],['Esc','Pause or resume']
 ].map(([key,v])=>'<div class="rule"><b>'+key+'</b><span>'+v+'</span></div>').join('')+
 '<p class="small">Catch the family’s cookies for a boost. Clear three houses and defeat Barry.</p>'+button('Back','back'))
}
function settings(){
 panel('audio','Sound & speech',['music','effects','voices'].map(k=>'<label>'+k.toUpperCase()+'<input aria-label="'+k+'" type="range" min="0" max="100" value="'+data[k]+'" data-opt="'+k+'"></label>').join('')+
 '<label>SUBTITLES<input type="checkbox" data-opt="subtitles" '+(data.subtitles?'checked':'')+'></label>'+button('Back','back'))
}
function shop(){
 let cards=Object.entries(skills).map(([k,[name,desc,inc]])=>{
 let lv=data[k],cost=lv+1
 return button('<b>'+name+'</b><small>'+desc+' +'+lv*inc+(inc===1?'':'%')+'<br>'+('●'.repeat(lv)+'○'.repeat(5-lv))+'</small>'+(lv===5?'Max':'Upgrade · '+cost+' ★'),'buy-'+k,'card skill',lv>=5||data.stars<cost)
 }).join('')
 let arms=Object.entries(weapons).map(([k,name])=>{
 let cost=k==='star'?6:3,open=k==='blaster'||data[k]
 return button(name+'<br><small>'+(data.weapon===k?'✓ Equipped':open?'Equip':'Unlock · '+cost+' ★')+'</small>','arm-'+k,data.weapon===k?'selected':'',!open&&cost>data.stars)
 }).join('')
 panel('shop','Santa’s workshop · '+data.stars+' ★','<p class="small">Permanent skills • Earn one star for each present delivered.</p><div class="row">'+cards+'</div><h2>Starting weapon</h2><div class="row small">'+arms+'</div><div class="row menuSpace">'+button('Back','home')+button('Start run','start','primary')+'</div>')
}
function pause(){
 showPause()
 mixer.ctx?.suspend()
}
function showPause(){
 panel('pause','Delivery paused','<div class="row">'+button('Resume','resume','primary')+button('Controls','help')+button('Audio','audio')+'</div><p class="small">Your '+earned+' delivery stars are saved. Leaving ends this run.</p>'+button('End run','home'))
}
function play(){
 mixer.ctx?.resume()
 show('play','<div class="bar"></div><div class="boss" hidden></div><div class="hint"></div>')
 updateHud()
}
function updateHud(){
 const g=game
 let sig=[g.hp,g.house,g.xp,g.level,g.delivered,g.carried,g.dash>0,g.boss?.hp].join()
 if(sig===hud)return
 hud=sig
 ui.querySelector('.bar').innerHTML='<div class="vitals"><span class="health">'+'♥'.repeat(Math.max(0,Math.ceil(g.hp)))+'</span> <small>LV '+g.level+'</small><progress value="'+g.xp+'" max="'+g.xpNext+'"></progress></div><div>HOUSE <b>'+g.house+'/3</b></div><div>BAG <b>'+g.carried+'</b></div><div><b>'+g.delivered+'/'+g.goal+'</b> DELIVERED</div>'+button('Ⅱ','pause')
 let boss=ui.querySelector('.boss')
 boss.hidden=!(g.boss?.hp>0)
 if(!boss.hidden)boss.innerHTML='BARRY <progress value="'+g.boss.hp+'" max="'+g.boss.maxHp+'"></progress>'
 ui.querySelector('.hint').innerHTML='<b>WASD</b> Move &nbsp; <b>↑←↓→</b> Fire &nbsp; <b>Space</b> '+(g.dash>0?'…':'Dash')+' &nbsp; '+(g.carried?'<b>E</b> Deliver at the tree':g.delivered>=g.goal?'Defeat Barry!':'Pick up dropped gifts')
}
function event(type,v){
 if(type==='sound')mixer.play(v)
 if(type==='voice')mixer.play('voice')
 if(type==='upgrade')panel('upgrade','Choose an upgrade','<p>Level '+game.level+' • This run only</p><div class="row">'+v.map((card,i)=>button('<span>'+card.icon+'</span><b>'+(i+1)+' · '+card.name+'</b><small>'+card.desc+'</small>','pick-'+i,'card')).join('')+'</div>')
 if(type==='won'||type==='lost'){
 queueMicrotask(()=>finish(type,v))
 }
}
function finish(type,v){
 mixer.theme('title')
 data.best=Math.max(data.best,earned);save()
 panel(type,type==='won'?'Christmas saved!':'Out of cookies!','<p>House '+v.house+' · '+v.kills+' elves stopped · Level '+v.level+'</p><p class="gold">★ '+earned+' earned &nbsp; · &nbsp; Best '+data.best+'</p><div class="row">'+button('Play again','start','primary')+button('Workshop','shop')+button('Title','home')+'</div>')
}
function start(){
 earned=0;game=new Game({skills:{speed:data.speed,fire:data.fire,health:data.health},weapon:data.weapon,onEvent:event})
 game.subtitles=data.subtitles;mixer.theme('game');play()
}
function ejectListen(){ui.querySelector('.listen')?.remove()}
function action(id){
 if(id==='listen'){mixer.theme('title');ejectListen()}
 if(id==='home'){mixer.ctx?.resume();home()}
 if(id==='start')start()
 if(id==='pause')pause()
 if(id==='resume')play()
 if(id==='shop'){game=null;shop()}
 if(id==='audio'||id==='help'){back=scene;id==='audio'?settings():help()}
 if(id==='back')back==='pause'?showPause():home()
 if(id.startsWith('buy-')){
 let k=id.slice(4),cost=data[k]+1
 if(cost<=5&&cost<=data.stars){data.stars-=cost;data[k]++;save();mixer.play('cookie');shop()}
 }
 if(id.startsWith('arm-')){
 let k=id.slice(4),cost=k==='star'?6:3
 if(k!=='blaster'&&!data[k]){if(data.stars<cost)return;data.stars-=cost;data[k]=true}
 data.weapon=k;save();mixer.play('delivery');shop()
 }
 if(id.startsWith('pick-')&&scene==='upgrade'){game.choose(+id.slice(5));if(game.status==='play')play()}
}
ui.onclick=e=>{let b=e.target.closest('button');if(b)action(b.dataset.id)}
ui.oninput=e=>{
 let k=e.target.dataset.opt
 data[k]=k==='subtitles'?e.target.checked:+e.target.value
 if(game)game.subtitles=data.subtitles
 mixer.apply();save()
}
function activate(){mixer.init();if(scene!=='pause'&&scene!=='help'&&scene!=='audio')mixer.ctx?.resume()}
window.addEventListener('pointerdown',activate)
window.onkeydown=e=>{
 activate()
 if(e.code==='Escape'&&!e.repeat){
 if(scene==='play')pause()
 else if(scene==='pause')play()
 else if(['help','audio'].includes(scene))action('back')
 else if(scene==='shop')home()
 return
 }
 if(scene==='play'){
 if(['Space','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyE'].includes(e.code)){e.preventDefault();keys.add(e.code)}
 }else if(!e.repeat&&scene==='home'&&e.code==='Enter'&&e.target.tagName!=='BUTTON')start()
 else if(scene==='upgrade'&&/^Digit[123]$/.test(e.code)&&!e.repeat)action('pick-'+(Number(e.code.slice(5))-1))
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();if(scene==='play')pause()}
function tick(now){
 let dt=Math.min(.05,(now-last)/1000);last=now
 if(scene==='play'){
 let prev=game.delivered,house=game.house,goal=game.goal
 game.update(dt,keys)
 let gain=(house!==game.house?goal:game.delivered)-prev
 if(gain>0){earned+=gain;data.stars+=gain;save()}
 if(scene==='play'&&game.status==='play')updateHud()
 }
 c.save()
 if(game)game.draw(c);else title(c,now/1000)
 c.restore();requestAnimationFrame(tick)
}
home();requestAnimationFrame(tick)
