// Decides which pictures are in memory: those of the level being played and of the one after it.
import {net,parlor,house} from './route.js'
import {halls,fetchParlor,fetchKitchen} from './rooms.js'
import {cellarArt} from './cellar.js'
import {shopArt,fetchShop} from './workshop.js'
import {fetchStairs} from './stairs.js'
import {fetchBath} from './bathroom.js'
import {fetchWalls} from './bedroom.js'
import {fetchAttic} from './attic.js'
import {skyline} from './rooftop.js'
import {fetchPics,fetchPic,dropPics} from './pics.js'
const walls={workshop:fetchShop,parlor:fetchParlor,kitchen:fetchKitchen,stairs:fetchStairs,bathroom:fetchBath,bedroom:fetchWalls,attic:fetchAttic}
const extra={cellar:()=>[...cellarArt,...['kevin','rig','rig-front','tree'].map(fetchPic)], // The story before the cellar shows these.
 rooftop:()=>[skyline,...fetchPics('ending')]}
// Starts fetching everything one level draws and returns the pictures.
export const gather=id=>[net,parlor,house,shopArt,...halls,...walls[id]?.()||[],...extra[id]?.()||[],...fetchPics('intro'),fetchPic('reindeer'),...fetchPics(id)].filter(Boolean)
// A picture that failed counts as finished. Its code drawing stands in, so a bad connection never locks the door.
export const ready=id=>gather(id).every(im=>im.complete)
export const wait=id=>Promise.allSettled([document.fonts.load('bold 10px Fredoka'),...gather(id).map(im=>im.decode())])
// Lets go of every level that is neither being played nor next.
export function keepOnly(ids){
 for(const id of [...Object.keys(walls),'rooftop'])if(!ids.includes(id)){walls[id]?.drop();dropPics(id)}
 // The story's small folder stays, because Santa's sleigh is in it and any room can end beside it. So does the reindeer.
 if(!ids.includes('cellar')&&!ids.includes('rooftop'))dropPics('ending')}
