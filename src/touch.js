// Each thumb owns its pointer until release, even when it slides off a button.
export function touchControls(command,pad){
 const mobile=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
 const store='elf-input-v1'
 let choice='',size=100,opacity=80
 try{const saved=JSON.parse(localStorage.getItem(store));if(saved)({choice,size,opacity}=saved)}catch{}
 function save(){try{localStorage.setItem(store,JSON.stringify({choice,size,opacity}))}catch{}}
 const dialog=document.createElement('dialog'),deck=document.createElement('div')
 dialog.className='padPanel inputChoice'
 dialog.setAttribute('aria-labelledby','choiceTitle')
 dialog.innerHTML=`<div class="padHead"><h2 id="choiceTitle">How will you play?</h2><button>Back</button></div>
 <div class="methods"><button data-method="touch"><b>Touch</b><span>Drag to move. Hold Fire to aim automatically or drag to aim.</span></button>
 <button data-method="pad"><b>Controller</b><span>Pair in Bluetooth settings, then test your buttons here.</span></button></div>
 <div class="tuning"><label>Button size<input type="range" min="85" max="115" value="${size}"></label><label>Opacity<input type="range" min="40" max="100" value="${opacity}"></label></div>
 <small>Turn sideways for more room. Change controls anytime from Pause.</small>`
 deck.className='thumbs';deck.hidden=true
 document.body.append(dialog,deck)
 const pointers=new Map(),taps=new Set()
 let mode='',pending=null
 function style(){
  deck.style.setProperty('--scale',size/100);deck.style.setProperty('--alpha',opacity/100)
 }
 style()
 dialog.oninput=()=>{[size,opacity]=[...dialog.querySelectorAll('input')].map(i=>i.valueAsNumber);style();save()}
 function clear(){pointers.clear();taps.clear();for(const b of deck.children){b.classList.remove('held');b.style.removeProperty('--x');b.style.removeProperty('--y')}}
 function choose(next){pending=next;clear();dialog.showModal()}
 function select(id){choice=id;if(id==='touch')pad.keyboard();save();dialog.close();const go=pending;pending=null;go?.()}
 dialog.querySelector('.padHead button').onclick=()=>dialog.close()
 dialog.querySelector('[data-method=touch]').onclick=()=>select('touch')
 dialog.querySelector('[data-method=pad]').onclick=()=>{
  dialog.close()
  pad.setup(connected=>{if(connected)select('pad');else choose(pending)})
 }
 function render(next){
  clear();mode=next
  const shop=mode==='shop'
  deck.hidden=!['play','shop','passage'].includes(mode)
  const button=(id,text)=>'<button type="button" data-id="'+id+'">'+(text?'<span>'+text+'</span>':'<i></i>')+'</button>'
  deck.innerHTML=button('move')+(shop?button('KeyE','Buy')+button('leave','Exit'):mode==='passage'?button('ShiftLeft','Fast'):button('fire','Fire')+button('Space','Jump')+button('ShiftLeft','Dash')+button('KeyE','Use')+button('KeyQ','Swap'))
  deck.querySelector('[data-id=move]').setAttribute('aria-label','Move')
 }
 function drag(e){
  const p=pointers.get(e.pointerId)
  if(!p)return
  const r=p.b.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  p.x=x/r.width;p.y=y/r.height
  if(p.id==='move'){
   const k=Math.min(1,.29*r.width/(Math.hypot(x,y)||1))
   p.b.style.setProperty('--x',x*k+'px');p.b.style.setProperty('--y',y*k+'px')
  }
 }
 deck.onpointerdown=e=>{
  const b=e.target.closest('button');if(!b)return
  e.preventDefault()
  const id=b.dataset.id
  if(id==='leave'){clear();command(id);return}
  b.setPointerCapture(e.pointerId);b.classList.add('held')
  pointers.set(e.pointerId,{b,id});drag(e)
  if(id!=='move')taps.add(id)
 }
 deck.onpointermove=drag
 deck.onlostpointercapture=deck.onpointercancel=deck.onpointerup=e=>{
  const p=pointers.get(e.pointerId);if(!p)return
  pointers.delete(e.pointerId);p.b.classList.remove('held');p.b.style.removeProperty('--x');p.b.style.removeProperty('--y')
  if(e.type==='pointercancel')taps.delete(p.id)
 }
 deck.oncontextmenu=e=>e.preventDefault()
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear)
 function poll(next,run,flying,base){
  const state=mobile&&choice==='touch'&&!pad.open&&!dialog.open?next:''
  if(state!==mode)render(state)
  if(deck.hidden||!pointers.size&&!taps.size)return base
  const keys=new Set(base)
  function fire(x=0,y=0){
   if(Math.hypot(x,y)<.24){
    const p=run.player
    let best=245
    for(const e of [...run.enemies,run.fight]){
     if(!e||e.stun||e.tied)continue
     const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)
     if(d>0&&d<best){best=d;x=dx;y=dy}
    }
    if(best===245){x=p.facing||1;y=0}
   }
   const threshold=Math.hypot(x,y)*.38
   if(Math.abs(x)>threshold)keys.add(x<0?'ArrowLeft':'ArrowRight')
   if(Math.abs(y)>threshold)keys.add(y<0?'ArrowUp':'ArrowDown')
  }
  for(const {id,x,y} of pointers.values()){
   taps.delete(id)
   if(id==='move'){
    if(Math.abs(x)>.11)keys.add(x<0?'KeyA':'KeyD')
    if(y>(flying ? .12 : .3))keys.add('KeyS')
    if(flying&&y<-.12)keys.add('KeyW')
   }else if(id==='fire')fire(x,y)
   else keys.add(id)
  }
  for(const id of taps)if(id==='fire')fire();else keys.add(id)
  taps.clear()
  return keys
 }
 return {mobile,choose,poll,get open(){return dialog.open},get active(){return mobile&&choice==='touch'},
  start(next){if(!mobile||choice==='touch'||choice==='pad'&&pad.connected)next();else choose(next)}}
}
