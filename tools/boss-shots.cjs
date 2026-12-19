// Screenshots of the journey. Usage: node tools/boss-shots.cjs <output folder>
const {chromium}=require('playwright')
;(async()=>{
 const dir=process.argv[2]||'/tmp',b=await chromium.launch();let bad=0
 try{
 const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:2})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>{bad++;console.log('ERROR',e.message)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,160))})
 await p.goto('http://127.0.0.1:47251/scroll.html')
 await p.evaluate(async()=>{const {Runner}=await import('./src/runner.js'),u=Runner.prototype.update
  Runner.prototype.update=function(d,k){window.run=this;for(const a of this.level.ambushes||[])this.sprung.add(a);if(window.safe){this.hp=5}u.call(this,d,k)}})
 const shot=n=>p.screenshot({path:dir+'/j-'+n+'.png'}),wait=n=>p.waitForTimeout(n),go=id=>p.click('[data-go='+id+']')
 await wait(500);await shot('title');await go('story');await wait(500);await shot('intro')
 for(const [n,level] of ['cole','bear','ned','crumble','twins','bubbles','king','granny','sooty','kevin'].entries()){
  if(!n){await p.keyboard.press('Enter');await p.evaluate(()=>{window.safe=true;run=null})}
  await wait(900);await shot(level+'-start')
  for(const i of [0,1]){
   await p.evaluate(i=>{const r=run.level.rallies[i];Object.assign(run.player,{x:Math.max(45,Math.min(run.level.width-45,r.x+(run.level.tall?0:40))),y:run.level.tall?r.y+34:244,vy:0})},i)
   await wait(i?2600:1500);await shot(level+'-kevin'+i)
   await p.waitForFunction(()=>!run.rally,null,{timeout:12000})
  }
  await p.evaluate(()=>Object.assign(run.player,{...run.level.shop,vy:0}));await wait(400);await shot(level+'-door')
  if(!n){await p.evaluate(()=>{run.gear.candy=60});await p.keyboard.press('KeyE',{delay:120});await wait(400);await p.keyboard.down('KeyD');await wait(1300);await p.keyboard.up('KeyD');await shot('shop');await p.keyboard.press('Escape');await wait(200)}
  await p.evaluate(()=>{run.items=[];run.enemies=[];Object.assign(run.player,run.level.tall?{x:150,y:run.level.arena.y,vy:0}:{x:run.level.arena.x-60,y:244,vy:0})})
  await wait(900);await shot(level+'-gate')
  if(!await p.evaluate(()=>run.level.tall)){await p.keyboard.down('KeyD');await wait(1200);await p.keyboard.up('KeyD')}
  await wait(1800);await shot(level+'-enter')
  for(let i=0;i<3;i++){await p.keyboard.down('ArrowRight');await wait(1400);await p.keyboard.up('ArrowRight');await shot(level+'-fight'+i)}
  await p.waitForFunction(()=>run.time%8<1&&!run.rally,null,{timeout:15000});await shot(level+'-shout')
  await p.evaluate(()=>{run.fight.wrapped=run.fight.max;run.fight.tied=true;run.bolts=[]});await wait(900)
  await p.evaluate(()=>{run.player.x=run.fight.x-30;run.player.y=run.level.arena.y});await wait(150);await shot(level+'-tied')
  await p.keyboard.press('KeyE',{delay:120});await wait(400);await shot(level+'-won')
  if(n<9){
   // Walk out of the arena, through the house and into the next room with no menu in between.
   await wait(1200);await shot(level+'-exit');const from=await p.evaluate(()=>run.level.id)
   const way=await p.evaluate(()=>run.level.exit&&run.level.exit.x<run.player.x?'KeyA':'KeyD');await p.keyboard.down(way)
   await p.waitForFunction(()=>document.querySelectorAll('#ui > *').length<2,null,{timeout:9000});await wait(250);await shot(level+'-slide')
   await p.keyboard.up(way);await wait(1100);await shot(level+'-passage')
   await p.waitForFunction(id=>run.level.id!==id,from,{timeout:9000});await wait(250);await shot(level+'-arrive')
   console.log('moved from',from,'to',await p.evaluate(()=>run.level.id+' with '+run.gear.candy+' candy'),'and menus shown:',await p.evaluate(()=>document.querySelectorAll('.panel').length))
  }
 }
 await wait(3600);await shot('ending-tree');await p.keyboard.press('Enter');await wait(3500);await shot('ending-kevin');await p.keyboard.press('Enter');await wait(2500);await shot('ending-town');await p.keyboard.press('Enter');await wait(500);await go('story');await wait(400)
 await p.evaluate(()=>{window.safe=false})
 for(let i=0;i<3;i++){
  // The loop only reports a loss from a live step, so touch an elf.
  await p.evaluate(()=>{run.hp=1;run.hit=0;run.rush=0;const e=run.enemies[0];e.stun=0;e.x=run.player.x;e.y=e.home=run.player.y})
  await wait(900);await shot('lost'+i)}
 await wait(14000);await shot('caves');await wait(9000);await shot('caved');await p.keyboard.press('Enter');await wait(400);await shot('title2')
 console.log(bad?'FAILED':'Journey screens finished with no page errors')
 }finally{await b.close()}
})()
