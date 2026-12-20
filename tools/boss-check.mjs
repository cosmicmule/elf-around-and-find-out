// Fights each boss with simple players and checks gates, revives, shops and Kevin's chants.
import {Runner} from '../src/runner.js'
import {parlor,kitchen,chimney,cellar,workshop,stairs,bathroom,bedroom,attic,rooftop} from '../src/levels.js'
import {open} from '../src/boss.js'
import {Shop,stock} from '../src/shop.js'
import assert from 'node:assert/strict'
const step=(g,n,...k)=>{while(n--)g.update(1/60,new Set(k))}
function arena(level,log=[],gear){
 const g=new Runner((id,e)=>log.push([id,e]),level,gear)
 g.enemies=[];g.toys=[];
 Object.assign(g.player,level.tall?{x:150,y:level.arena.y}:{x:level.arena.x+40,y:244})
 step(g,2);assert.ok(g.fight,'fight starts');return g
}
// Nimble sees trouble coming. Clumsy reacts late and keeps firing.
function fight(level,clumsy,gear){
 const g=arena(level,[],gear),a=level.arena;let held=new Set(),next=0,time=0
 while(g.status==='play'&&time<150){
  if(time>=next){
   next=time+(clumsy?.12+Math.random()*.25:.03+Math.random()*.06);held=new Set()
   const b=g.fight,p=g.player,d=b.x-p.x,side=Math.sign(d)||1
   if(b.tied){held.add(d>0?'KeyD':'KeyA');if(Math.abs(d)<40){held.clear();held.add(p.ground&&p.y<b.y-50?'KeyS':'KeyE')}}
   else if(b.flood&&!(p.ground&&p.y<a.y-20)){
    // Icing is coming: get up on the nearest shelf.
    const shelf=level.platforms.filter(l=>!l.down&&l.y<a.y&&l.y>a.y-110&&l.x+l.w>a.x&&l.x<a.x+a.w).sort((l,m)=>Math.abs(l.x+l.w/2-p.x)-Math.abs(m.x+m.w/2-p.x))[0]
    if(shelf){const mid=shelf.x+shelf.w/2;if(Math.abs(mid-p.x)>shelf.w/2-12)held.add(mid>p.x?'KeyD':'KeyA');if(Math.abs(mid-p.x)<shelf.w/2+30&&(p.ground||p.vy>-30&&p.jumps))held.add('Space')}
   }
   else{
    const reach=clumsy?42:62
    const low=g.bolts.some(o=>Math.abs(o.x-p.x)<reach&&(o.x-p.x)*o.vx<0&&o.y>p.y-40)||['slide','dive','burrow','spin'].includes(b.state)&&Math.abs(d)<(clumsy?85:115)&&b.y>p.y-60||b.pair?.some(q=>q.d>60&&b.state!=='dizzy'&&Math.abs(q.x-p.x)<(clumsy?70:95)&&q.y>p.y-60)
    if(low&&p.ground)held.add('Space')
    if(low&&!p.ground&&p.vy>-40&&p.jumps)held.add('Space')
    const away=b.state==='slide'?0:120
    const jet=b.spouts?.find(s=>Math.abs(s.x-p.x)<(clumsy?18:34)&&s.t<1.5)
    if(jet){held.delete('Space');held.add(jet.x>p.x&&p.x>a.x+50||p.x>a.x+a.w-50?'KeyA':'KeyD')}else
    if(Math.abs(d)<away)held.add(p.x<a.x+60?'KeyD':p.x>a.x+a.w-60?'KeyA':d>0?'KeyA':'KeyD')
    else if(Math.abs(d)>210)held.add(d>0?'KeyD':'KeyA')
    if(open(b)||b.shield>0||clumsy){
     const up=b.y-b.h/2-(p.y-19)
     if(Math.abs(d)>Math.abs(up)*.45)held.add(d>0?'ArrowRight':'ArrowLeft')
     if(Math.abs(up)>Math.abs(d)*.45)held.add(up<0?'ArrowUp':'ArrowDown')
    }
   }
  }
  g.update(1/60,held);time+=1/60
 }
 return {status:g.status,hp:g.hp,time,left:g.fight.max-g.fight.wrapped}
}
for(const level of [cellar,workshop,parlor,kitchen,stairs,bathroom,bedroom,attic,chimney,rooftop]){
 { // Armour holds during the entrance.
  const g=arena(level);const b=g.fight
  g.shots.push({x:b.x,y:b.y-20,vx:0,vy:0,color:0,trail:[],age:0});step(g,1);assert.equal(b.wrapped,0)
 }
 { // Losing restarts the fight at the gate with every gift kept.
  const g=arena(level);g.fight.wrapped=5;g.hp=0;g.status='lost';g.revive()
  assert.equal(g.status,'play');assert.equal(g.hp,g.max);assert.equal(g.fight.wrapped,0);assert.equal(g.carried,9)
  assert.ok(g.player.x>=level.arena.x-5&&g.player.y===level.arena.y)
 }
 { // E near the tied boss wins and pays out.
  const g=arena(level);g.fight.tied=true;g.fight.x=g.player.x+20;g.fight.y=level.arena.y;step(g,2,'KeyE')
  assert.equal(g.status,'won');assert.equal(g.gear.candy,10)
 }
 for(const clumsy of [false,true]){
  const runs=Array.from({length:40},()=>fight(level,clumsy)),won=runs.filter(r=>r.status==='won'),mean=k=>(runs.reduce((n,r)=>n+r[k],0)/runs.length).toFixed(1)
  console.log(level.boss,clumsy?'clumsy':'nimble','won',won.length,'of 40, hearts',mean('hp'),'seconds',mean('time'),'wraps left',mean('left'))
 }
}
for(const level of [parlor,kitchen,workshop]){ // In a journey the next room opens and the win waits for the exit.
 const log=[],g=arena(level,log);g.linked=true;g.fight.tied=true;g.fight.x=g.player.x+20;g.fight.y=244;step(g,2,'KeyE')
 assert.equal(g.status,'play');assert.ok(g.cleared&&!g.fight);assert.equal(g.gear.candy,10)
 step(g,30,'KeyA');assert.ok(g.player.x>=level.arena.x+20&&!g.fight,'boss stays gone')
 step(g,600,'KeyD');assert.equal(g.status,'won');assert.equal(log.filter(([id])=>id==='cleared').length,1)
}
{ // Walking through the gate starts the boss. Gifts still held by elves are lost, and the rest travel on.
 const g=new Runner(()=>{},parlor);g.toys=[];g.enemies=[g.enemies[0]];Object.assign(g.enemies[0],{carrying:true,x:100,stun:3});g.carried=8;g.player.x=4770;step(g,60,'KeyD')
 assert.ok(g.fight);assert.equal(g.lost,1);g.linked=true;g.fight.tied=true;g.fight.x=g.player.x;g.fight.y=244;step(g,2,'KeyE')
 assert.equal(g.gear.gifts,8);assert.equal(new Runner(()=>{},kitchen,g.gear).carried,8)
}
{ // A lit lamp post becomes the place Santa returns to.
 const g=new Runner(()=>{},parlor);g.enemies=[];g.toys=[];const t=g.checks[0]
 Object.assign(g.player,{x:t.x,y:t.y});step(g,3);assert.ok(t.lit);g.player.x=1500;g.status='lost';g.revive();assert.equal(g.player.x,t.x)
}
for(const level of [cellar,workshop,parlor,kitchen,stairs,bathroom,bedroom,attic,chimney,rooftop]){ // Shop doors and secret cookies are reachable places.
 const log=[],g=new Runner(id=>log.push(id),level);g.enemies=[];g.toys=[];for(const a of level.ambushes||[])g.sprung.add(a)
 Object.assign(g.player,level.shop);step(g,2);assert.ok(g.player.ground,'shop on a floor '+level.id);step(g,2,'KeyE');assert.ok(log.includes('shop'))
 if(!level.cookie)continue
 // The rooftop cookie hangs in the sky, so it needs a fresh flight.
 const f=level.fly?new Runner(id=>log.push(id),level):g;f.enemies=[];f.hit=9;Object.assign(f.player,level.cookie,{vy:0})
 step(f,2);assert.ok(log.includes('life'));step(g,30);assert.equal(log.filter(x=>x==='life').length,1)
}
{ // Candy is spent once for each upgrade.
 const gear={candy:100,perks:new Set()},shop=new Shop(gear,stock(gear,3));let got=null
 for(let i=0;i<40;i++)shop.update(1/60,new Set(['KeyD']))
 for(let i=0;i<900&&!got;i++)got=shop.update(1/60,new Set(i%4<2?['KeyD']:['KeyD','KeyE']))
 assert.ok(got,'bought something');console.log('shop sold',got,'candy left',gear.candy);assert.ok(gear.candy<100)
}
for(const level of [cellar,workshop,parlor,kitchen,stairs,bathroom,bedroom,attic,chimney,rooftop]){ // Kevin leads every chant but is never in the level as a catchable elf.
 const log=[],g=new Runner(id=>log.push(id),level)
 assert.ok(g.enemies.every(e=>e.voice!==0))
 for(const r of level.rallies.filter(r=>!r.boss)){Object.assign(g.player,{x:Math.max(45,Math.min(level.width-45,r.x)),y:r.y+60,vy:0});for(let i=0;i<900;i++){g.hp=5;g.hit=1;step(g,1)}}
 assert.ok(log.filter(x=>x==='megaphone').length>=2,level.id);assert.ok(log.filter(x=>x==='chant').length>=4)
}
console.log('Gate, revive, checkpoint, shop, cookie and Kevin checks passed')
for(const level of [cellar,workshop,parlor,kitchen,stairs,bathroom,bedroom,attic,chimney,rooftop]){ // Lamp posts stand on real ledges.
 for(const k of level.checks.filter(k=>!k.sky)){const g=new Runner(()=>{},level);g.enemies=[];g.toys=[];g.lifts=[];Object.assign(g.player,{x:k.x,y:k.y-1,vy:0});step(g,20);assert.equal(g.player.y,k.y,level.id+' lamp '+k.x)}
}
{ // No E press needed for ordinary captures. Three captures buy the cheapest upgrade.
 const g=new Runner(()=>{},parlor)
 for(let i=0;i<3;i++){
  const e=g.enemies[0];e.x=g.player.x;e.y=e.home=g.player.y
  g.wrap(e,0);step(g,1)
  assert.ok(!g.enemies.includes(e))
 }
 assert.equal(g.gear.candy,30)
}
for(const level of [parlor,kitchen,workshop])for(const a of level.ambushes){ // Gates hold Santa until the gang is bagged, and losing a cookie resets them.
 const log=[],g=new Runner(id=>log.push(id),level);g.enemies=[];g.toys=[];g.player.x=a.x+2;step(g,2);assert.equal(g.ambush,a)
 const safe=n=>{while(n--){g.hp=5;g.hit=1;g.update(1/60,new Set(['KeyD','ShiftRight']))}};safe(400);assert.ok(g.player.x<=a.x+290)
 g.enemies[0].carrying=true;g.carried--;g.status='lost';g.revive();assert.equal(g.carried,8);assert.equal(g.lost,1);assert.ok(!g.ambush&&!g.enemies.length)
 g.player.x=a.x+2;step(g,2);for(const w of a.waves){assert.equal(g.enemies.length,w.length);g.enemies=[];step(g,1)}
 step(g,1);assert.ok(!g.ambush);assert.ok(log.includes('clear'));g.hp=5;g.hit=9;for(let i=0;i<300;i++){g.hp=5;g.hit=1;step(g,1,'KeyD')}assert.ok(level.rooms?g.player.x>a.x+270:g.player.x>a.x+300)
}
console.log('Ambush checks passed')
import {modes} from '../src/difficulty.js'
{ // Each difficulty changes hearts, boss wraps and ambush length. Every boss stays beatable.
 const gear=mode=>({mode,candy:0,perks:new Set()})
 for(const [id,m] of Object.entries(modes)){
  const g=new Runner(()=>{},parlor,gear(id));assert.equal(g.hp,m.hearts)
  const a=parlor.ambushes[0];let waves=1;const h=new Runner(x=>{if(x==='wave')waves++},parlor,gear(id));h.enemies=[];h.toys=[];h.traps=[];h.player.x=a.x+2;step(h,1)
  for(let i=0;i<9&&h.ambush;i++){h.enemies=[];step(h,1)}
  assert.equal(waves,Math.max(1,a.waves.length-(m.short?1:0)))
  const odds=[cellar,workshop,parlor,kitchen,stairs,bathroom,bedroom,attic,chimney,rooftop].map(l=>{let n=0;for(let i=0;i<40;i++)n+=fight(l,false,gear(id)).status==='won';return l.boss+' '+n});console.log(id,'boss wins of 40:',odds.join(', '))
  for(const o of odds)assert.ok(+o.split(' ')[1]>3,id+' '+o)
 }
}
{ // Crumble's icing floods the floor: on a shelf Santa is safe, on the floor he is hurt.
 for(const up of [true,false]){
  const g=arena(kitchen),b=g.fight;b.state='flood';b.t=1.2;b.flood=1;g.hit=0
  const shelf=kitchen.platforms.find(l=>l.y<244&&l.x>kitchen.arena.x)
  Object.assign(g.player,up?{x:shelf.x+20,y:shelf.y,ground:true,vy:0}:{x:kitchen.arena.x+200,y:244})
  const hp=g.hp;b.x=kitchen.arena.x+600;step(g,30)
  assert.equal(g.hp,up?hp:hp-1,up?'safe on the shelf':'hurt on the floor')
 }
 console.log('Icing flood: shelves are safe')
}
{ // Arena shelves wear out under Santa, break, and grow back.
 const g=arena(parlor),b=g.fight;b.state='ready';b.t=0
 const shelf=parlor.platforms.find(l=>l.brittle)
 Object.assign(g.player,{x:shelf.x+30,y:shelf.y,ground:true,vy:0});g.hit=99
 let t=0;while(!shelf.down&&t<10){b.state='ready';b.t=0;step(g,1);t+=1/60}
 assert.ok(shelf.down&&t>2&&t<3,'breaks after '+t.toFixed(1)+' s')
 step(g,40);assert.ok(g.player.y>shelf.y+20,'Santa falls through')
 const back=g.time+6;while(shelf.down&&g.time<back+1){b.state='ready';b.t=0;step(g,10)}
 assert.equal(shelf.down,0,'grows back');assert.ok(parlor.platforms.filter(l=>l.brittle).length===4&&kitchen.platforms.filter(l=>l.brittle).length===2)
 console.log('Arena shelves break after',t.toFixed(1),'s and grow back')
}
{ // A boomerang counts once on the way out and once on the way back.
 const g=arena(parlor,[],{mode:'normal',candy:0,perks:new Set(['boomerang']),weapon:'boomerang'}),b=g.fight
 g.player.x=b.x-90;g.hit=99;g.bolts=[];b.y=parlor.arena.y;b.landed=true
 const hold=()=>{b.state='aim';b.t=0;b.shots=1;g.bolts=[]}
 hold();step(g,1,'ArrowRight');let n=0
 while(g.booms.length&&n<300){hold();step(g,1);n++}
 assert.ok(b.wrapped>=5,'boomerang wrapped '+b.wrapped);assert.equal(g.booms.length,0,'comes home')
 // Against a guarded boss it bounces off and comes home without wasting a wrap.
 b.wrapped=0;b.state='march';b.t=0;g.player.x=b.x-90;step(g,1,'ArrowRight');n=0
 while(g.booms.length&&n<300){b.state='march';b.t=0;g.bolts=[];step(g,1);n++}
 assert.equal(b.wrapped,0);assert.ok(n<120,'back in '+n+' frames')
 console.log('Boomerang latches onto an open boss for 5 or more wraps and bounces off a guarded one')
}
