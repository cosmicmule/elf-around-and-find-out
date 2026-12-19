// World pixels visible at once. The canvas draws them at three times this size.
export const W=640,H=360
// World height of the top edge when a room is viewed from its floor.
export const CEILING=270-H
// Where the view is this frame, so that nothing out of sight is drawn.
export const view={x:0,y:CEILING}
export const inView=(x,y,w,h,edge=30)=>x+w>view.x-edge&&x<view.x+W+edge&&y+h>view.y-edge&&y<view.y+H+edge
