// Standard Gamepad layout. Read a fresh browser snapshot every frame.
const diagonal=Math.sin(Math.PI/8)
const down=(pad,n)=>!!pad.buttons[n]?.pressed
const axis=(pad,n)=>pad.axes[n]||0
export function controls(pad,flying=false){
 const keys=new Set(),x=axis(pad,0),y=axis(pad,1)
 if(x<-.36||down(pad,14))keys.add('KeyA')
 if(x>.36||down(pad,15))keys.add('KeyD')
 if(y>(flying ? .36 : .72)||down(pad,13))keys.add('KeyS')
 if(flying&&(y<-.36||down(pad,12)))keys.add('KeyW')
 if(down(pad,0))keys.add('Space')
 if(down(pad,2))keys.add('KeyE')
 if(down(pad,3))keys.add('KeyQ')
 if(down(pad,5))keys.add('ShiftLeft')
 // Quantize the right stick to the same eight directions as the arrows.
 const a=axis(pad,2),b=axis(pad,3),r=Math.hypot(a,b)
 if(r>.34){
  if(Math.abs(a)/r>diagonal)keys.add(a<0?'ArrowLeft':'ArrowRight')
  if(Math.abs(b)/r>diagonal)keys.add(b<0?'ArrowUp':'ArrowDown')
 }
 return keys
}
function direction(pad){
 const x=axis(pad,0),y=axis(pad,1)
 if(down(pad,14))return 'left'
 if(down(pad,15))return 'right'
 if(down(pad,12))return 'up'
 if(down(pad,13))return 'down'
 if(Math.max(Math.abs(x),Math.abs(y))<.55)return ''
 return Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'
}
function navigate(ui,dir,accept){
 const items=[...ui.querySelectorAll('button:enabled,input[type=range]')].filter(n=>n.getClientRects().length)
 if(!items.length)return
 const current=items.includes(document.activeElement)?document.activeElement:items.find(n=>n.classList.contains('primary'))||items[0]
 if(accept){current.click();return}
 const horizontal=dir==='left'||dir==='right',sign=dir==='left'||dir==='up'?-1:1
 if(current.type==='range'&&horizontal){
  current.value=Number(current.value)+sign*5
  current.dispatchEvent(new Event('input',{bubbles:true}))
  return
 }
 // Follow the visual rows, including the wrapped Practice buttons.
 const pos=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
 const [x,y]=pos(current)
 let best=Infinity,next=current
 for(const item of items){
  const [u,v]=pos(item),distance=sign*(horizontal?u-x:v-y),offset=Math.abs(horizontal?v-y:u-x)
  if(distance<2)continue
  const score=distance+offset*2+(horizontal&&offset>5?innerHeight*4:0)
  if(score<best){best=score;next=item}
 }
 next.focus()
}
function diagram(){
 return `<svg viewBox="0 0 300 149" aria-hidden="true">
 <path fill="#392939" stroke="#ffd486" stroke-width="3" d="M22 47 Q30 9 64 9 H236 Q270 9 278 47 L295 126 Q291 159 260 136 L224 104 H76 L40 136 Q9 159 5 126Z"/>
 <g fill="#150e1d" stroke="#c99061" stroke-width="2">
 <rect x="103" y="20" width="94" height="45" rx="10"/>
 <path d="M51 34h13v14h14v13H64v14H51V61H37V48h14Z"/>
 <circle cx="107" cy="96" r="21"/><circle cx="193" cy="96" r="21"/>
 <circle cx="242" cy="72" r="10" data-key="0"/><circle cx="260" cy="54" r="10" data-key="1"/>
 <circle cx="224" cy="54" r="10" data-key="2"/><circle cx="242" cy="36" r="10" data-key="3"/>
 <rect x="201" y="20" width="10" height="14" rx="3" data-key="9"/><rect x="217" y="3" width="33" height="8" rx="3" data-key="5"/>
 </g><g fill="none" stroke="#fff4c6" stroke-width="2"><path d="M237 67l10 10m0-10-10 10M242 30l6 10h-12Z"/><circle cx="260" cy="54" r="5"/><rect x="220" y="50" width="8" height="8"/></g>
 <g fill="#ffc955"><circle cx="107" cy="96" r="11" data-stick="0"/><circle cx="193" cy="96" r="11" data-stick="2"/>
 <rect class="pairKey" x="89" y="20" width="10" height="14" rx="3"/><circle class="pairKey" cx="150" cy="88" r="11"/></g><text x="150" y="92" text-anchor="middle" font-size="11" font-weight="bold" fill="#29171c">PS</text>
 </svg>`
}
export function controller(ui,command){
 const panel=document.createElement('dialog')
 panel.className='padPanel'
 panel.setAttribute('aria-labelledby','padTitle')
 panel.innerHTML=`<div class="padHead"><h2 id="padTitle">Controller setup</h2><button type="button">Done</button></div>
 <div class="padBody"><div>${diagram()}<p role="status"></p><p class="padInput"></p></div>
 <div><div class="pairHelp"><strong>First time pairing?</strong>
 <ol><li>Disconnect USB. Hold PS until the lights turn off.</li><li>Hold PS and Create (PS5) or PS and Share (PS4) until the lights flash.</li><li>Open Bluetooth settings on your device. Select the controller, return here and press ✕.</li></ol>
 <p>Already paired? Press a button here. If nothing happens, reconnect in Bluetooth settings or try a USB data cable.</p></div>
 <div class="padGuide"><strong>Try both sticks and the buttons</strong>
 <dl><dt>Left stick / D-pad</dt><dd>Move · drop · steer sleigh</dd><dt>Right stick</dt><dd>Aim and fire</dd>
 <dt>✕ / A</dt><dd>Jump twice · select</dd><dt>□ / X</dt><dd>Use doors · buy · bag boss</dd>
 <dt>△ / Y</dt><dd>Swap weapon</dd><dt>R1 / RB</dt><dd>Dash</dd><dt>Options / Start</dt><dd>Pause or resume</dd><dt>○ / B</dt><dd>Back · close setup</dd></dl></div></div></div>`
 document.body.append(panel)
 const status=panel.querySelector('[role=status]'),readout=panel.querySelector('.padInput')
 const dots=panel.querySelectorAll('[data-stick]'),buttons=panel.querySelectorAll('[data-key]')
 let index=null,previous=[],dir='',repeat=0,active=false,blocked=false,menuRoot=null
 let reason='',pad=null,confirmHeld=false,disconnected=false
 let finish
 const close=()=>{panel.close();blocked=!!pad;dir='';const done=finish;finish=null;if(done&&pad)active=true;done?.(!!pad)}
 panel.querySelector('button').onclick=close
 panel.oncancel=e=>{e.preventDefault();close()}
 function test(){
  panel.classList.toggle('linked',!!pad)
  const label=pad?'Controller connected':reason||(disconnected?'Controller disconnected. Reconnect and press ✕.':'Waiting for a button press')
  panel.querySelector('button').textContent=finish?(pad?'Use controller':'Back'):'Done'
  if(status.textContent!==label)status.textContent=label
  for(const dot of dots){
   const n=Number(dot.dataset.stick)
   dot.setAttribute('transform',pad?'translate('+axis(pad,n)*10+' '+axis(pad,n+1)*10+')':'')
  }
  for(const button of buttons)button.classList.toggle('lit',!!pad&&down(pad,button.dataset.key))
  const labels=['✕ / A','○ / B','□ / X','△ / Y','L1','R1','L2','R2','Share','Options','L3','R3','Up','Down','Left','Right']
  const input=pad?labels.filter((_,i)=>down(pad,i)).join(' + ')||'○ / B to finish':''
  if(readout.textContent!==input)readout.textContent=input
 }
 function setup(done){
  finish=done
  test();panel.showModal();panel.scrollTop=0
 }
 function read(){
  reason=''
  try{
   if(!navigator.getGamepads){reason='Gamepad unavailable. Try HTTPS or localhost in a supported browser.';return null}
   const pads=Array.from(navigator.getGamepads()).filter(p=>p?.connected)
   const standard=pads.filter(p=>p.mapping==='standard')
   if(pads.length&&!standard.length)reason='Unknown layout. Try another browser or reconnect your controller.'
   return standard.find(p=>p.index===index)||standard[0]||null
  }catch{reason='Controller access blocked. Open the game directly in your browser.';return null}
 }
 function poll(now,mode,flying,keyboard){
  if(document.hidden||ui.inert)return keyboard
  pad=read()
  if(pad)disconnected=false
  else if(index!==null)disconnected=true
  if(index!==null&&pad?.index!==index){
   if(active&&(mode==='play'||mode==='shop')){
    if(mode==='shop')command('leaveShop')
    command('pause');setup()
   }
   active=false;previous=[];blocked=true
  }
  index=pad?.index??null
  if(panel.open){
   if(pad&&!panel.classList.contains('linked'))command('connected')
   test()
  }
  if(!pad){dir='';blocked=false;confirmHeld=false;return keyboard}
  const old=previous,pressed=pad.buttons.map(b=>b.pressed),tap=i=>pressed[i]&&!old[i]
  previous=pressed
  // The press that picked a stage or resumed play must not also jump.
  if(!pressed[0])confirmHeld=false
  const move=direction(pad),inputs=controls(pad,flying)
  if(blocked){
   if(!pressed.some(Boolean)&&!move&&!inputs.size)blocked=false
   return keyboard
  }
  if(panel.open){
   if(tap(1)||tap(9)){active=true;close();ui.querySelector('.primary')?.focus()}
   return keyboard
  }
  if(move||inputs.size||pressed.some(Boolean))active=true
  if(mode==='loading'){confirmHeld=pressed[0];return keyboard}
  if(mode==='play'||mode==='passage'||mode==='shop'){
   if(mode==='play'&&tap(9)){command('pause');return keyboard}
   if(mode==='shop'){
    if(tap(1)||tap(9)){command('leaveShop');return keyboard}
    if(tap(0)){inputs.add('KeyE');confirmHeld=true}
   }
   if(confirmHeld)inputs.delete('Space')
   menuRoot=null
   return inputs.size?new Set([...keyboard,...inputs]):keyboard
  }
  if(mode==='intro'||mode==='scene'){
   if(tap(0)||tap(9)){confirmHeld=pressed[0];command('skip')}
   return keyboard
  }
  if(!active)return keyboard
  if(menuRoot!==ui.firstElementChild){
   menuRoot=ui.firstElementChild
   if(!ui.contains(document.activeElement))(ui.querySelector('.primary')||ui.querySelector('button'))?.focus()
  }
  if(tap(1)||mode==='pause'&&tap(9)){command('back');return keyboard}
  if(tap(0)){confirmHeld=true;navigate(ui,'',true);return keyboard}
  if(move&&(move!==dir||now>=repeat)){
   navigate(ui,move,false);repeat=now+(move===dir?165:375)
  }
  dir=move
  return keyboard
 }
 return {poll,setup,get connected(){return !!pad},get open(){return panel.open},get active(){return active},keyboard(){active=false;menuRoot=null}}
}
