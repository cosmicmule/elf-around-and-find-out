// Codex's sprites, by name, or null while one is still loading. Sizes and rows are in ROADMAP.md.
import {picture} from './picture.js'
const art={},home={},folders={
 workshop:['bear','doors','box','ledge','belt','paw','candy','horse-trains','horse-quilt','horse-paint','horse-stage','horse-dollhouse','gear-steam-a','gear-steam-b','wheel-steam','gear-test-a','gear-test-b','wheel-test'],
 stairs:['twins','cocoa','marshmallows','tag','chute','frame'],
 bathroom:['bubbles','duck-ride','tub','duck','water','tap','rail','soap','roll','wheel-pipes-a','wheel-pipes-b','wheel-pipes-c','wheel-ship','hang-lamp','wash-jumpers','wash-boots'],
 bedroom:['hang-moon','hang-jupiter','hang-saturn','hang-neptune','hang-pluto','hang-earth','hang-star','hang-sun-a','hang-sun-b','rex-a','rex-b','bed','quilts','children','king','wardrobe','cushion','squeaky','pillow','feather','lava'],
 attic:['granny','lantern','web','spider','yarn','bell','fluff','horse-attic','horse-hats','horse-piano','gear-clocks','hang-shade-a','hang-shade-b','hang-tin-a','hang-tin-b','hang-moth-a','hang-moth-b','hang-granny-a','hang-granny-b','hang-banner'],
 parlor:['hang-fern-a','hang-fern-b','hang-garden-a','hang-garden-b','hang-barracks-a','hang-barracks-b','hang-shears-a','hang-shears-b','hang-sock-a','hang-sock-b','hang-sock-c'],
 kitchen:['hang-mesh-a','hang-mesh-b','pans-a','pans-b','pans-c','hams','gear-cocoa','gear-cocoa-top','gear-cookies-a','gear-cookies-b'],
 rooftop:['homes','ridge','chimney','lights','rocket','list','rig','rig-front','planes','parachute','balloon','kevin'],
 ending:['tree','town'],
 intro:['sleigh-back','sleigh-runners','sleigh-gifts','sleigh-front','sleigh-garland','sleigh-bow','sleigh-bells','sleigh-lights','scroll-sheet','scroll-roll']
}
for(const folder in folders)for(const name of folders[folder])home[name]=folder
function load(name){
 if(!art[name]&&typeof Image!=='undefined'){art[name]=new Image();art[name].src=picture(home[name]+'/'+name)}
 return art[name]
}
// Each level fetches its own pictures and those of the next one when it starts, so nothing big loads with the title.
export const fetchPics=folder=>(folders[folder]||[]).map(load)
export const fetchPic=load
// Lets go of a level's pictures once Santa is well past it. They load again by themselves if they are needed.
export const dropPics=folder=>{for(const name of folders[folder]||[])delete art[name]}
export const pic=name=>{const im=load(name);return im?.complete&&im.naturalWidth?im:null}
// Draws one cell of a sheet with hard pixels, at a third of its size unless told otherwise.
// Returns false when the picture is not there, so callers can fall back.
export function stamp(c,name,sx,sy,sw,sh,x,y,w=sw/3,h=sh/3){
 const im=pic(name)
 if(!im)return false
 const smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(im,sx,sy,sw,sh,x,y,w,h);c.imageSmoothingEnabled=smooth
 return true
}
// A shelf of toy blocks, stretched a hair so that whole blocks always fit.
export function blocks(c,x,y,w){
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
