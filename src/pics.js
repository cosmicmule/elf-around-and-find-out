// Codex's sprites, by name, or null while one is still loading. Sizes and rows are in ROADMAP.md.
import {picture} from './picture.js'
const art={},home={},folders={
 workshop:['plane','bear','doors','home-doors','punchbag','bike-wheel','drum','popcorn','race-car','ramp','race-track','village','village-tree','tunnel','railway','crossing','cookies','treadmill','treadmill-rail','weights','weight','dryer','socks','iron','suds','brick','home-ledge','box','ledge','belt','paw','candy','horse-trains','horse-quilt','horse-paint','horse-stage','horse-dollhouse','gear-steam-a','gear-steam-b','wheel-steam','gear-test-a','gear-test-b','wheel-test'],
 cellar:['bulb'],
 stairs:['kids-coats','twins','cocoa','marshmallows','tag','chute','frame'],
 bathroom:['duck-a','duck-b','duck-c','duck-d','duck-e','bells','bubbles','duck-ride','tub','duck','water','tap','rail','soap','roll','wheel-pipes-a','wheel-pipes-b','wheel-pipes-c','wheel-ship','hang-lamp','wash-jumpers','wash-boots'],
 bedroom:['star-a','star-b','star-c','star-d','star-e','star-f','star-g','star-h','moon-big','hang-moon','hang-jupiter','hang-saturn','hang-neptune','hang-pluto','hang-earth','hang-star','hang-sun-a','hang-sun-b','rex-a','rex-b','bed','quilts','children','king','wardrobe','cushion','squeaky','pillow','feather','lava'],
 attic:['horn-a','horn-b','granny','lantern','web','spider','yarn','bell','fluff','horse-attic','horse-hats','horse-piano','gear-clocks','hang-shade-a','hang-shade-b','hang-tin-a','hang-tin-b','hang-moth-a','hang-moth-b','hang-granny-a','hang-granny-b','hang-banner'],
 parlor:['scarves','pendulum','tassel-a','tassel-b','horn-c','shears-a','shears-b','hang-fern-a','hang-fern-b','hang-garden-a','hang-garden-b','hang-barracks-a','hang-barracks-b','hang-sock-a','hang-sock-b','hang-sock-c'],
 kitchen:['hang-mesh-a','hang-mesh-b','rack-pantry','rack-range','rack-breakfast','rack-scullery','rack-hams','rack-cups','rack-paddles','gear-cocoa','gear-cocoa-top','gear-cookies-a','gear-cookies-b'],
 rooftop:['homes','ridge','chimney','lights','rocket','list','rig','rig-front','reindeer','planes','parachute','balloon','kevin'],
 ending:['tree','town'],
 intro:['sleigh-back','sleigh-runners','sleigh-gifts','sleigh-front','sleigh-garland','sleigh-bow','sleigh-bells','sleigh-lights','scroll-sheet','scroll-roll']
}
for(const folder in folders)for(const name of folders[folder])home[name]=folder
function load(name){
 if(!art[name]&&typeof Image!=='undefined'){
  // One failed download must not leave the old drawing up all night, so each picture gets three more tries.
  const im=art[name]=new Image(),url=picture(home[name]+'/'+name);let tries=0
  im.onerror=()=>{if(++tries<4&&art[name]===im)setTimeout(()=>{im.src=url+'?again='+tries},tries*500)}
  im.src=url
 }
 return art[name]
}
// Each level fetches its own pictures and those of the next one when it starts, so nothing big loads with the title.
export const fetchPics=folder=>(folders[folder]||[]).map(load)
export const fetchPic=load
// Lets go of a level's pictures once Santa is well past it. They load again by themselves if they are needed. The reindeer stays, because any room can end beside the sleigh.
export const dropPics=folder=>{for(const name of folders[folder]||[])if(name!=='reindeer')delete art[name]}
export const pic=name=>{const im=load(name);return im?.complete&&im.naturalWidth?im:null}
// Draws one cell of a sheet with hard pixels, at a third of its size unless told otherwise.
// Returns false when the picture is not there, so callers can fall back.
export function stamp(c,name,sx,sy,sw,sh,x,y,w=sw/3,h=sh/3){
 const im=pic(name)
 if(!im)return false
 const smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(im,sx,sy,sw,sh,x,y,w,h);c.imageSmoothingEnabled=smooth
 return true
}
// A basement shelf, stretched a hair so that whole pieces always fit. Toy blocks stand in for the wooden one.
export function blocks(c,x,y,w){
 if(pic('home-ledge')){
  const n=Math.max(2,Math.round(w/16)),k=w/n
  for(let i=0;i<n;i++)stamp(c,'home-ledge',(i===0?0:i===n-1?5:1+(i-1)%4)*16,0,16,20,x+i*k,y,k,20)
  return true
 }
 if(!pic('ledge'))return false
 const n=Math.max(2,Math.round(w/16)),k=w/n
 for(let i=0;i<n;i++)stamp(c,'ledge',(i===0?0:i===n-1?5:1+(i-1)%4)*16,0,16,20,x+i*k,y,k,20)
 return true
}

// A picture that repeats sideways between two edges, such as water. `slide` moves it along.
export function tile(c,name,sw,sh,x0,x1,y,slide=0,w=sw/3,h=sh/3){
 if(!pic(name))return false
 c.save();c.beginPath();c.rect(x0,y-2,x1-x0,h+4);c.clip()
 for(let x=Math.floor((x0-slide)/w)*w+slide;x<x1;x+=w)stamp(c,name,0,0,sw,sh,Math.round(x*3)/3,y,w,h)
 c.restore();return true
}
