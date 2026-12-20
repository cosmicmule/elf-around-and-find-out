// Painted rooms are drawn once onto a big canvas (about 8 MB each). Only the last few are kept, for the whole game together.
// Keeping every room of every level added up to hundreds of megabytes, which can make a browser drop pictures or the tab.
const LIMIT=globalThis.navigator?.maxTouchPoints>0?3:6,recent=[]
function releaseOldest(){
 const {list,i}=recent.shift(),cv=list[i]
 if(cv)cv.width=cv.height=0
 list[i]=undefined
}
let active
export function enterRoom(id){
 if(active===id)return
 active=id
 while(recent.length)releaseOldest()
}
// Call with the list a level keeps its canvases in, each time one of them is drawn.
export function keep(list,i){
 const at=recent.findIndex(r=>r.list===list&&r.i===i)
 if(at>=0)recent.splice(at,1)
 recent.push({list,i})
 while(recent.length>LIMIT)releaseOldest()
 return list[i]
}
