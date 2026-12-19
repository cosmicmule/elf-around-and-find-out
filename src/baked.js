// Painted rooms are drawn once onto a big canvas (about 8 MB each). Only the last few are kept, for the whole game together.
// Keeping every room of every level added up to hundreds of megabytes, which can make a browser drop pictures or the tab.
const LIMIT=6,recent=[]
// Call with the list a level keeps its canvases in, each time one of them is drawn.
export function keep(list,i){
 const at=recent.findIndex(r=>r.list===list&&r.i===i)
 if(at>=0)recent.splice(at,1)
 recent.push({list,i})
 while(recent.length>LIMIT){const old=recent.shift(),cv=old.list[old.i];if(cv)cv.width=cv.height=0;old.list[old.i]=undefined}
 return list[i]
}
