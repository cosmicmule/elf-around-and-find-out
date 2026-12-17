const plate=typeof Image==='undefined'?null:new Image()
if(plate)plate.src='./art/parlor.png'
let scene,previous
export function parlor(c,house,t){
 if(!plate?.complete||!plate.naturalWidth)return false
 if(previous!==house){
  scene=document.createElement('canvas')
  scene.width=1440;scene.height=810
  const ink=scene.getContext('2d')
  if(house>1)ink.filter=house===2?'hue-rotate(-22deg) saturate(.89)':'hue-rotate(16deg) saturate(1.14)'
  ink.drawImage(plate,0,0,1440,810)
  previous=house
 }
 c.drawImage(scene,0,0,480,270)
 c.save()
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,'#ffac2400')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.globalCompositeOperation='lighter'
 glow(251,70,45+3*Math.sin(11*t),'#ff801827')
 for(let j=0;j<17;j++){
  const f=(j*.173+t*(.6+.07*(j%4)))%1
  const x=232+(j*11)%38+Math.sin(7*t+j)*1.6,y=77-19*f
  glow(x,y,3+4*(1-f),'#ff8d005a')
 }
 for(const [x,y] of [[441,31],[430,43],[455,50],[423,58],[441,66],[457,62],[417,73],[428,80],[451,81],[220,31],[245,30],[267,29],[290,31]]){
  glow(x,y,7+5*Math.sin(t*3+x),'#ffc45a66')
 }
 for(let x of [162,347])for(let i=0;i<34;i++){
  let a=(i*43)%54-27+Math.sin(i+t)*2,b=(i*17+t*(6+i%8))%49
  if(Math.abs(a)>3&&Math.abs(b-22)>2){c.fillStyle='#b7dfff88';c.fillRect(x+a,b,.5+i%2,.5+i%2)}
 }
 c.restore()
 return true
}

// Isolate the amber yarn once. Only these stitches glow, leaving the floor untouched.
let yarn
function embroidery(){
 const layer=document.createElement('canvas')
 layer.width=954;layer.height=414
 const ink=layer.getContext('2d')
 ink.drawImage(plate, -204,-318,1440,810)
 const pixels=ink.getImageData(0,0,954,414)
 const d=pixels.data
 for(let i=0;i<d.length;i+=4){
  const x=(i/4%954)/3+68,y=Math.floor(i/4/954)/3+106
  const inside=y>107&&y<240&&x>104-(y-107)*.235&&x<350+(y-107)*.214
  const amount=inside?Math.min(255,Math.max(0,(d[i+1]-54)*3)):0
  d[i]=255;d[i+1]=195;d[i+2]=88;d[i+3]=amount
 }
 ink.putImageData(pixels,0,0)
 return layer
}
export function animateRug(c,t,flash=0){
 if(!plate?.complete||!plate.naturalWidth)return
 yarn??=embroidery()
 c.save()
 c.globalCompositeOperation='lighter'
 const sweep=(t*62)%420+10
 for(let i=-5;i<=5;i++){
  const left=Math.round(sweep+6*i)
  if(left<68||left>380)continue
  c.globalAlpha=.43*(1-Math.abs(i)/6)
  c.drawImage(yarn,(left-68)*3,0,18,414,left,106,6,138)
 }
 const time=t*1.7
 c.globalAlpha=.11+.1*Math.cos(time*2)+flash*.69
 c.drawImage(yarn,279,261,372,99,161,193,124,33)
 if(flash>0){
  c.globalAlpha=flash*.67
  c.drawImage(yarn,68,106,318,138)
 }
 for(let i=0;i<18;i++){
  const side=i%2,step=(t*.18+i/18)%1
  const x=side?109+235*step:367-274*step,y=side?112:231
  const pulse=Math.pow((1+Math.sin(time*3+i*15))/2,5)
  c.globalAlpha=pulse*.89
  c.fillStyle='#ffe7ab'
  const r=pulse*2.6
  c.fillRect(x-r,y-.35,r*2,.7);c.fillRect(x-.35,y-r,.7,r*2)
 }
 c.restore()
}
