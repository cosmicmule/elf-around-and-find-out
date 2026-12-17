// One character is one logical pixel. Cache opaque runs so moving sprites stay crisp.
const ink={
  x:'24152a', b:'422031', u:'774039', k:'42262c', j:'6a4037',
  r:'991631', R:'dc1930', H:'ff4342', h:'ff8871',
  s:'b18ea1', w:'ead3d3', W:'fff4e6', F:'fffffb',
  n:'c95e51', p:'f88a64', P:'ffb684', A:'ffe6b2',
  g:'105040', G:'178446', L:'58bd50', Y:'ffe374', y:'df8d23',
  V:'ecacff',v:'a448df',z:'522486',B:'2162af', C:'45caff', c:'96ffff',
  T:'22c3b8', t:'0f7480', q:'8ff5e2', M:'ff8fc4', m:'cf4f93',
  O:'ffa355', o:'e0662b', i:'8f3418', D:'a9633f', E:'cf8a5c', d:'74402f'
}
const colors=Object.fromEntries(Object.entries(ink).map(([k,v])=>[k,'#'+v]))
function tile(rows,swap){
  const runs=[]
  if(swap)rows=rows.replace(/./g,ch=>swap[ch]??ch)
  rows.split('\n').forEach((line,j)=>{
    for(let i=0;i<line.length;){
      let right=i+1
      while(line[right]===line[i])right++
      if(colors[line[i]])runs.push([colors[line[i]],i,j,right-i])
      i=right
    }
  })
  return (c,x,y)=>{for(const [color,i,j,w] of runs){c.fillStyle=color;c.fillRect(x+i,y+j,w,1)}}
}
const head=tile(`          xxxxxxxxx
       xxxHHHHHHHRRxx
     xxHHHHHRRRRRRRRRxx
    xHhHHRRRRRrxxxxxxxxx
   xHHRRRRrrxxxWWFFFFWWWxx
  xHRRRRRrrxWWFFFFWWWWWWWx
 xxRRRrrrrxWFFWWWWwwwwwwWx
xWWxrrrbrxWFWWWwwwxxxxxxwsx
xFWwxxxxsxWWWwwxxPPAAAAPxx
xwwsx  xswWwwxxpPPAAPPPAx
 xxx  xswwssxnpxxxPPPPxxxx
      xwwssxppPxFxxpxxFxx
     xwwwsxPpnPxFFxxxxFxxPx
     xswsxPAnpxpxxxxppppxx
      xssxPPnpxwnnpPhAhHpx
       xssxppxWFWWxHHHHHpxx
      xwswwxxWFFWWWxRRRrxWWx
     xswwWWFFFWWWWWxxxxWWFx
     xswWFFWWwwxxxxxwwwxwWx
      xsWWWWwwxRhrrxxxwwxxx
      xswWWwWWFWWWwwwwwWx
       xswWwWWWWWWWwWFWWx
        xswwWFwWWFWwWWwx
          xxsswWWWWwwsx
            xxswwwssxx
              xxxxxx`)
const bag=tile(`           xxxxxxxxxx
        xxxHHHRRRRrrrxx
      xxHhHHRRRRrrRrrrbx
     xHhHHRRRRRrrrrrrrbx
    xHHHRRuxRRrrrRrxrrbx
   xHRRuxuAPPuRRrrrrrbbx
  xHRRuxAPPPppuxrrrrrbbx
  xHRuAPPppuPpuxrrrrbbx
 xHRxuPPuPPpnuRrrrrrbbx
 xRRRuxppppunrRrrrrrbbx
 xRRRRuuppuxrRrrrrrrbbx
 xRRRrruxurrrRrrrrrbbx
 xrRRRrrrrrrRrrrrrbbbx
  xrRrrrrrrrRrrrrbbbx
  xbrRRrxxrRrrrrbbbx
   xrRrxxrxxrrrbbbx
    xbrxrrxrrrbbbx
     xbbrrrrbbbxx
       xxxxxxxx`)
const coat=tile(`      xxxxxxxxxxxxx
    xxRRRRRRRRRRRRRxx
   xRRHHHRRRRRRRRRRRRxx
  xRHHHRRRRRRrrrRRRRRRRx
 xRHRRRRrrrRRRRRRRRRRRHRx
 xRRRRrrrRRRRRRRRRRRRRHHx
 xRRrRRRHHHRRRRRRRRRRRHRx
 xrrrbbrrrrrRRRRRRRRRrrbx
 xbbkkkkbbbbyyyyyyyybbjjx
 xkkkjjkkkkxyYFAAYYyxkkkx
 xbkkkkkkkkxYyxxxYYyxkbbx
 xrrbbbbbbbxYyxxYyYyxbrRx
 xWwrrrrrrrxyYYYYYyxrrwwx
 xswwWWwwrrrrxxxxxxrwwWWx
  xsswWWWWWWwwwwwwWWWFwsx
   xxxsswwwWWWWFFWWWwsxx
      xxxxssssssssssxx
          xxxxxxxxxx`)
const boot=tile(`  xxxxxx
 xRHHHRRx
 xRRRRRrx
 xrrRrrx
  xbbbx
 xkkkkkxx
 xkjjjjjkx
xkkjkkkbbx
xxxxxxxxxx`)
const hand=tile(`  xxxxx
 xWwwssx
xWWwxxxxx
xWwxjjjkkx
xwwxjkkkkx
xwsxkkkbbx
 xssxbbbx
  xxxxxx`)
const hatRows=(`       xxxxxxxxxxx
     xxLLLLLLLLGGGxx
   xxLLLGLGGGGGGGGGGx
  xLLGGGGgggHGGGHRGGGx
 xLGGgggggRHHHRRHHHRRx
 xgggxxggRHRRRRHRRRRRx
xxxxgxxgRHRrrxxxxxxxxx
xFYyxxxrxxxppPPAAPPPAx
xYyyxxxrxnpPxxPAPPPxxPx
 xxxAPPppnppxWxxxPxxWxx
    xpnnpnPPxFFxxxFFxxpx
     xpnnPpPpwwwppnnPpx
      xxnpPxpppPppppxxx
        xnpPxxxxxxxxx
         xnpxFFsFFsFx
          xnpwWWWWxx
           xxppxxx
             xx`)
const hat=tile(hatRows)
const face=tile(hatRows.split('\n').slice(7).map((row,i)=>i<3?'    '+row.slice(4):row).join('\n'))
const tunic=tile(`   xxxxxxxx
  xLGGGGGGGx
 xLGGGGGGGGgx
 xGGgggGGGGgx
 xggxxxgggggx
 xkkbbbxYYyxx
xGGgkkkxYxYxx
xLLGGggxyYYxx
 xGGGGGGgggx
  xxxxxxxxx`)
const presentRows=`    xxx   xxx
   xYYyx xyYYx
   xyxYyxyYxyx
    xyyYYYyyx
 xxxxxxxxxxxxxxx
 xccCCCYYyCCCCBx
 xCCCCCYyYBBBBBx
 xxxxxxxxxxxxxxx
  xCCCBYYyCCBBx
  xCCCBYYyCCBBx
  xCCCBYYyCCBBx
  xCCBBYYyBBBBx
  xBBBBYYyBBBBx
  xxxxxxxxxxxxx`
const present=tile(presentRows)
const decoy=tile(presentRows,{C:'M',B:'m',c:'W',Y:'L',y:'G'})
const biscuit=tile(`    xxxx
  xxYAAyxx
 xYAAuAYYyx
 xYuuYYYuyx
xYAAAAAuuyyx
xYAYuYYYYyyx
xYYuuYYuypyx
xYYAYYYuuyyx
 xyyyyyyypx
 xppyyyppnx
  xxpnnnxx
    xxxx`)
const cane=tile(`               xxx
 xxxxxxxxxxxxxxsWwx
xYyWWHRRWWWHRRxWWsx
xyYWHRRWWWHRRWxWwsx
xkkwrrwwwwrrwwxswsx
 xxxxxxxxxxxxxxswsx
   xkkx        xxx
   xbbx
   xxxx`)
const scatter=tile(`             xxxxx
 xxxxxxxxxxxxxYyYx
xYYYRRRRRRRRRxYnyx
xwwwwwwwwwsssxYnyx
xxxxxxxxxxxxxxYnyx
xYYYRRRRRRRRRxYnyx
xwwwwwwwwwsssxYnyx
 xxxxxxxxxxxxxYyyx
   xkkx      xxxxx
   xxxx`)
const star=tile(`     xx
    xYYx
    xYYx
xxxxYAAyxxxx
xYYYYAAyyyyx
 xyyYAAYyyx
  xYYYYyyx
  xYYYyyyx
 xYYyxxyyyx
 xyyx  xyyx
 xxx    xxx`)
const arm=tile(` xxxxxxxxxxx
xRHHHHRRRRRRx
xRHHRRRRRRRRx
xRRRRRRRRRrrx
xrrrrrrrrrrrx
 xxxxxxxxxxx`)
function anchor(c,x,y,left,width){
 c.save();c.translate(Math.round(x),Math.round(y))
 if(left)c.scale(-1,1)
 c.fillStyle='rgba(36,12,39,.33)'
 c.fillRect(-width, -2,width*2,3)
 c.fillRect(3-width,1,width*2-6,1)
}
// Loose lip sync. Zero means the mouth rests in its painted pose.
export const flap=on=>on?[1,3,2,0,3,1,2][Math.floor(performance.now()/85)%7]:0
function gape(c,x,y,w,open){
 c.fillStyle=colors.x;c.fillRect(x-1,y-1,w+2,open+4)
 c.fillStyle=colors.r;c.fillRect(x,y,w,open+2)
 c.fillStyle=colors.F;c.fillRect(x,y,w,1)
 if(open>1){c.fillStyle=colors.h;c.fillRect(x+1,y+open+1,w-2,1)}
}
export function santa(c,x,y,dx,dy,moving,t,weapon,mouth=0){
 anchor(c,x,y,dx<0,18)
 const phase=Math.floor(t*12)%4,step=moving?[0,1,0,-1][phase]:0
 const bob=moving?-Math.abs(step)*2:Math.round(Math.sin(t*3))
 bag(c,-31,-27+bob+step)
 boot(c,-15-step*4,-9-(step<0?3:0))
 boot(c,6+step*4,-9-(step>0?3:0))
 c.translate(0,bob)
 const angle=Math.atan2(dy,Math.abs(dx))
 function gun(){
  c.save()
  c.translate(5,-19)
  c.rotate(angle)
  arm(c,0,-3)
  if(weapon==='star'){
   cane(c,10,-3)
   star(c,21,-5)
  }else if(weapon==='shotgun')scatter(c,10,-4)
  else cane(c,10,-3)
  hand(c,8,-3)
  c.restore()
 }
 if(dy<0)gun()
 coat(c,-13,-22)
 arm(c,-15,-22)
 hand(c,-11,-23)
 head(c,-14,-45)
 if(mouth)gape(c,0,-25,6,mouth)
 if(dy>=0)gun()
 c.restore()
}
const stripedCap=tile(`        xxxx
       xFWWFx
       xWWwwx
        xxxx
        xHRRx
       xHHRRRx
       xWWWWwx
      xFWWWwwwwx
     xHHHRRRRRrrx
    xHHRRRRRRRRrrx
    xWWWWWWWWWWWwwx
   xFWWWWWWWWWWWwwwx
   xHHHRRRRRRRRRRRrrx
  xHHHRRRRRRRRRRRRrrx
 xYYYYYYYYYYYYYYYYYYyx
 xyyYYYYYYYYYYYYYYyyyx
  xxxxxxxxxxxxxxxxxxx`)
const beanieRows=`          xxx
        xxYYYxx
       xYFFYYYyx
       xYFYYYyyx
        xyyyyyx
      xxxxxxxxxxx
    xxVVVVVVVVVVvxx
   xVVVVvVvvvvvvvvvx
  xVVVvVvvvvvvvvvvzvx
 xVVvvvvvvvvvvvvvvvzzx
 xVvvvvvvvvvvvvvvvvzzx
 xxxxxxxxxxxxxxxxxxxxxx
xVvvVvvVvvVvvVvvVvvVvzx
xvvzvvzvvzvvzvvzvvzvvzx
 xxxxxxxxxxxxxxxxxxxxx`
const beanie=tile(beanieRows)
const barryCap=tile(beanieRows,{V:'O',v:'o',z:'i',Y:'C',y:'B'})
const shades=tile(`  xxxxxxxxxxxxxxxxx
xxxBccxxxxxxBccxxx
  xxCxxxxx xxCxxxx
   xxxxxx   xxxxx`)
const sandal=tile(`  xxxx
  xFFx
  xwwx
  xFFxxxx
 xxuYxWuYxx
 xuuyxwuywxx
xyyyyyyyyyyx
 xbbbbbbbbx
  xxxxxxxx`)
const shortBoot=tile(` xxxx
 xWRx
 xRWx
 xWRx
 xRRxx
xYyyyxx
xHHHRRRxx
xHRRRRRRx
 xxxxxxx`)
const curl=tile(` xxxx        xx
 xWRx       xYYx
 xRWx       xyYx
 xWRx        xx
 xRRxx      xRx
xYyyyxx    xHrx
xHHHRRRxxxxRrx
xHRRRRRRRRrrx
xrrrrrrrrrxx
 xxxxxxxxx`)
const elfBoot=tile(` xxxx
 xYYx
 xvvx
 xYYx
xVVvvxx
xvvzvvvxxx
xvzYyzzvvvx
xzzzzzzzzzx
 xxxxxxxxx`)
const peppermint=tile(`  xxxxxxxxx
 xHHHRRRRRRx
 xWWWWWWWWwx
 xHHRRRRRRrx
 xWWWWWWWWwx
 xkbbbbbYYyx
 xkkkkkkYxyx
xHHHRRRRyyyx
xWWWWWWWWwwx
 xxxxxxxxxx`)
const plumRows=`  xxxxxxxxx
 xVVvvvvvvvx
 xvvvYvvYvvx
 xvvYvYYvYvx
 xvvvvvvvvzx
 xkbbbbbYYyx
 xkkkkkkYxyx
xVvvvvvvyyyx
xvvvvvvvvzzx
 xxxxxxxxxx`
const plum=tile(plumRows)
const barryShirt=tile(plumRows,{V:'C',v:'B',z:'t',Y:'O',y:'o'})
// In girlFace, 1 to 3 are the hair colour from light to dark.
const girlFace=`    x1222222222PPAAPPx
    x32222xnpPPPPPAPPPx
 xxxAPPppnppxxxxPPxxxxx
    xpnnpnPxxFCxPPxFCxpx
     xpnnPpPxFxxPPxFxxx
      xxnpPhhPPPpPPhhx
        xnphPxPPPPxPx
         xnppPxFFFxpx
          xnppPRRPPx
           xxppppxx
             xxxx`
const hollyFace=tile(girlFace,{1:'n',2:'j',3:'k'})
const ivyFace=tile(girlFace,{1:'O',2:'o',3:'i'})
const noelFace=tile(girlFace,{1:'j',2:'k',3:'b',A:'E',P:'E',p:'D',n:'d',h:'n'})
const hollyHair=tile(`    xxxxxxx
   xjnjjjjkx
  xjnjjjjjkx
  xjnjjjjjkx
 xjjnjjkjjkx
 xjnjjjkjjkx
 xjnjjkjjjkx
xjjnjjkjjkx
xjnjjkjjjkx
xjnjkjjjkx
 xjjjkjjkx
 xjnjjkkx
  xjjjkx
   xxxx`)
const ivyHair=tile(`    xxxxxx
   xOoooiix
   xOooooix
  xOooooiix
  xOoooiix
   xOoiix
  xOooiix
  xoooiix
   xOoix
  xOooix
  xooiix
   xYyx
  xOoix
   xix
    x`)
const noelHair=tile(`   xxxxx
 xxkjjkkxx
 xkjkkkbkx
xkjkkbkkkbx
xkkkkkkbkbx
xkkbkkkkkbx
 xkkkkbkbx
 xxkkbbbxx
   xxxxx`)
const hollyHat=tile(`      xxxxxxxx
    xxHHRRRRRRxx
   xHHRRRRRRRRRrx
  xxHRRrrRRRLGxRrx
xxWWxRrxxRRLGLxHRrx
xFWwxxxHRRRxGxHHRrrx
xWwsxxHRRRRRRRRRRrrx
 xxxxFWWFWWWFWWWFWWwx
   xFWWWWWWWWWWWWWWwwx
   xwWWwWWWwWWWwWWwwsx
    xxxxxxxxxxxxxxxxx`)
const ivyHat=tile(`            xxx
          xxYYYx
         xTxYyyx
        xqTxxxx
       xqTTtx
      xqTTTtx
     xqTTTTttx
    xqTTTTTTttx
   xqqTTTTTTTttx
  xqqTTTTTTTTTttx
 xYYYYYYYYYYYYYYyyx
xYYyYYYyYYYyYYYyYyyx
 xxxxxxxxxxxxxxxxxx`)
const noelBow=tile(`    xxxx      xxxx
   xMMMMxx  xxMMMmx
   xMmmMMMxxMMMmmmx
   xMmxmMMYYMMmxmmx
   xMmmMMmYymMMmmmx
   xMMMMxxxxxxMMmmx
    xxxxjjkkkkxxxxx
   xkjjkkkkkbkkkkx
  xkjkkkbkkkkkkbkbx
  xkkkkkkkkbkkkkkkbx
 xMMMMMMMMMMMMMMMMmx
 xkkkkbkkkkkkbkkkbbx
 xkkbkkjkkbkkkkbkkbx`)
const hollyDress=tile(`       xxxxxxx
      xHHRRRRrx
      xHRRRRRrx
     xWWWWWWWwwx
     xHRRRRRRrrx
    xHHRRrRRRrrrx
   xHHRRrRRRRrRrrx
  xHHRRRrRRRRRrrrrx
 xHHRRRrRRRRRRrRrrrx
 xWFWWFWWWFWWWFWWwwx
xFWWWWWWWWWWWWWWwwwsx
 xxxxxxxxxxxxxxxxxxx`)
const ivyDress=tile(`       xxxxxxx
      xqTTTTtx
      xqTYTTtx
     xYYYYYYYyyx
     xqTTTTTTttx
    xqqTTtTTTtttx
   xqqTTTtTTTTtttx
  xYqTTTtTTTTTtTtyx
  xYYqTtYYTTtYYttyx
 xYYxYYYxYYYYxYYYxyyx
  xx  xYYxxYYxxYyx xx`)
const noelDress=tile(`       xxxxxxx
      xAYYYYyx
      xAYYYYyx
     xMMMMMMMmmx
    xAYYyYYYyYyyx
  xxAYYyYYYYyYYyyxx
 xAAYYyYYYYYyYYYyyyx
xAAYYYyYYYYYYyYYYyyyx
xAYYYyYYYYYYYyYYYyyyx
xMMmMMmMMMmMMMmMMmmmx
 xMMxMMMxMMMxMMMxMmx
  xx xxx xxx xxx xx`)
const hollyBoot=tile(` xxxx
 xWwx
 xWwx
 xWwx
xFWWwxx
xHHRRRRxx
xHRRRRRrx
xbbbbbbbx
 xxxxxxx`)
const ivyBoot=tile(` xxxx
 xqTx
 xTtx
 xqTx
xYYyyx  xx
xqTTTtxxYYx
xTTTTTTtxyx
xttttttttx
 xxxxxxxx`)
const noelBoot=tile(` xxxx
 xMWx
 xWMx
 xMWx
xFWWwxx
xMMFMMmxx
xMMMFMmmx
xyyyyyyyx
 xxxxxxx`)
// Mrs. Claus, behind the shop counter.
const matronArt=tile(`         xxxxx
        xFWWwwx
        xWWwwsx
      xxxxxxxxxx
    xxFFWWWWWWwwxx
   xFFWWWWWWWWWwwwx
  xFWWWxxxxxxxWWwwsx
  xFWxxPPPPPPPxxWwsx
  xWxPPAAPPPPPPPxWsx
  xWxPyyyyPyyyyPxwsx
  xwxyFxCyyFxCyyxwsx
  xsxPyyyyPyyyyPxssx
   xxhhPPnnPPhhPxxx
    xPhPRRRRPPhPx
     xPPPhhPPPPx
     xxxPPPPxxx
    xFWxxxxxxFWx
   xRRxFWWWWwxRRx
  xRHRxWWWWWwxRRrx
  xRHRxWWRRWwxRRrx
  xRRxWWRRRRWwxRrx
  xPPxWWWRRWWwxPPx
  xxxxWWWWWWWwxxxx
  xHRxWWWWWWWwxRrx
 xHRRxWWWWWWWwxRRrx
 xHRRxwwwwwwwwxRRrx
 xFWWWWWWWWWWWWWWwx
  xxxxxxxxxxxxxxxxx
    xkkkx  xkkkx
    xxxxx  xxxxx`)
export function matron(c,t){
 c.fillStyle='rgba(36,12,39,.33)';c.fillRect(-11,-2,22,3)
 matronArt(c,-9,-30+Math.round(Math.sin(t*2)*.6))
}
const wardrobe=[
 {shoe:sandal,shirt:tunic,sleeve:'G',shine:'L'},
 {shoe:curl,shirt:peppermint,cap:stripedCap,top:-41,sleeve:'R',shine:'W'},
 {shoe:elfBoot,shirt:plum,cap:beanie,top:-39,sleeve:'v',shine:'V'},
 {shoe:hollyBoot,shirt:hollyDress,girl:hollyFace,hair:hollyHair,hairAt:[-13,-24],cap:hollyHat,top:-34,sleeve:'R',shine:'H'},
 {shoe:ivyBoot,shirt:ivyDress,girl:ivyFace,hair:ivyHair,hairAt:[-12,-23],cap:ivyHat,top:-36,sleeve:'T',shine:'q'},
 {shoe:noelBoot,shirt:noelDress,girl:noelFace,hair:noelHair,hairAt:[-17,-26],cap:noelBow,top:-36,sleeve:'Y',shine:'A',skin:'DE'},
 {shoe:elfBoot,shirt:barryShirt,cap:barryCap,top:-39,sleeve:'B',shine:'C'}
]
export function elf(c,x,y,dx,moving,t,carrying,variant=0,mouth=0,{drop=0,bare=false}={}){
 anchor(c,x,y,dx<0,12)
 const style=wardrobe[variant]||wardrobe[0]
 const step=moving?[0,1,0,-1][Math.floor(t*14)%4]:0
 const backShoe=variant===1?shortBoot:style.shoe
 backShoe(c,-8-4*step,-9-(step<0?3:0))
 style.shoe(c,2+4*step,-9-(step>0?3:0))
 c.translate(0,moving?-Math.abs(step):Math.round(Math.sin(t*4)))
 style.shirt(c,style.girl?-10:-6,-16)
 style.hair?.(c,...style.hairAt)
 if(style.cap){
  ;(style.girl||face)(c,-13,-24)
  if(!bare)style.cap(c,-12,style.top)
  else if(!style.girl){c.fillStyle=colors.x;c.fillRect(-8,-30,15,9);c.fillStyle=colors.u;c.fillRect(-7,-29,13,8);c.fillStyle=colors.D;c.fillRect(-5,-28,7,2)}
 }else{
  hat(c,-13,-31)
  shades(c,-4,-23+drop)
 }
 if(mouth)style.girl?gape(c,0,-17,5,mouth):gape(c,0,-17,7,mouth)
 if(carrying)present(c,5,-16)
 c.fillStyle=colors.x;c.fillRect(-4,-13,12,5)
 c.fillStyle=colors[style.sleeve];c.fillRect(-3,-12,8,3)
 c.fillStyle=colors[style.shine];c.fillRect(-3,-12,variant===1?3:5,variant===1?3:1)
 const [skin,glow]=style.skin||'PA'
 c.fillStyle=colors[skin];c.fillRect(4,-12,4,3);c.fillStyle=colors[glow];c.fillRect(5,-12,2,1)
 c.restore()
}
// Two arms thrash above a tied elf who is panicking.
export function flail(c,x,y,dx,t,variant=0){
 anchor(c,x,y,dx<0,12)
 const style=wardrobe[variant]||wardrobe[0],[skin]=style.skin||'PA'
 for(const [sx,side] of [[-5,-1],[7,1]]){
  const a=-Math.PI/2+side*(.55+.6*Math.sin(t*23+side)),dots=[]
  for(let i=0;i<6;i++)dots.push([Math.round(sx+Math.cos(a+Math.sin(t*31+i)*.12)*i*2.6),Math.round(-13+Math.sin(a)*i*2.6)])
  c.fillStyle=colors.x;for(const [u,v] of dots)c.fillRect(u-2,v-2,5,5)
  dots.forEach(([u,v],i)=>{c.fillStyle=colors[i>3?skin:style.sleeve];c.fillRect(u-1,v-1,3,3)})
 }
 c.restore()
}
// Loose pieces for the story scenes.
export const cap=(c,variant,x,y)=>wardrobe[variant].cap(c,Math.round(x)-10,Math.round(y)-8)
export const sack=(c,x,y)=>bag(c,Math.round(x)-12,Math.round(y)-19)
export function gift(c,x,y){present(c,Math.round(x)-8,Math.round(y)-14)}
export function fakeGift(c,x,y){decoy(c,Math.round(x)-8,Math.round(y)-14)}
export function cookie(c,x,y){biscuit(c,Math.round(x)-6,Math.round(y)-12)}
