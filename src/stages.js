// The route through the house, from the bottom floor up. `clip` is the number of the recorded cave-in line. Boxes are percentages of art/concepts/house.png.
// Santa says these when the cookies run out. Clips are assets/audio/santa/cave-0.mp3 onwards, with caveIn first.
export const caveIn='Enough! Enough! The elves win. I give in!'
export const stages=[
 {clip:3,room:'Cellar',style:'Drop into the dark',boss:'Coal Cole',cave:'Taller stools for everybody! There, I said it!',demand:'Stools tall enough to reach the workbench!',level:'cellar',box:[4,74,13,21]},
 {clip:4,room:'Toy workshop',style:'A maze of doors',boss:'The Wind-Up Bear',cave:'Hazard pay for the jack-in-the-boxes. You win!',demand:'Hazard pay for testing the jack-in-the-boxes!',level:'workshop',box:[18,74,62,21]},
 {clip:1,room:'Living room',style:'Run and wrap',boss:'Nutcracker Ned',cave:'Fine! A four-day week. And you can have Christmas Eve off!',demand:'A four-day week, with Christmas Eve off!',level:'parlor',box:[50,49,44,24]},
 {clip:2,room:'Kitchen',style:'Slide and bowl',boss:'Chef Crumble',cave:'All right, all right! Unlimited cocoa. With real marshmallows!',demand:'Unlimited cocoa, with real marshmallows!',level:'kitchen',box:[5.5,49,31,24]},
 {clip:5,room:'Grand staircase',style:'Race to the top',boss:'The Banister Twins',cave:'Your names on every gift tag. Even yours, Kevin!',demand:'Credit on the gift tags! Made by elves!',level:'stairs',box:[36.5,49,12,24]},
 {clip:6,room:'Bathroom',style:'Ride the runaway tub',boss:'Captain Bubbles',cave:'Remote work from the Bahamas. Send me a postcard!',demand:'Remote work from the Bahamas!',level:'bathroom',box:[64,28,27,19]},
 {clip:7,room:'Kids’ bedroom',style:'Bounce and sneak',boss:'The Pillow King',cave:'You can retire at four hundred! Ho ho... oh no.',demand:'Retirement at 400!',level:'bedroom',box:[9.5,28,27,19]},
 {clip:8,room:'Attic',style:'Swing by lantern light',boss:'Granny Cobweb',cave:'No more singing on the factory floor. Not one jingle!',demand:'No more singing on the factory floor!',level:'attic',box:[31,12,38,15]},
 {clip:9,room:'Chimney',style:'Climb',boss:'Sooty',cave:'You get a union rep. And it is not a reindeer!',demand:'A union rep who is not a reindeer!',level:'chimney',box:[78,2,6,15]},
 {clip:10,room:'Rooftop',style:'Fly the sleigh',boss:'Kevin',cave:'Dental insurance! For every last tiny tooth!',demand:'Dental insurance! And no more short jokes!',level:'rooftop',box:[21,1,54,11]}
]
export function house(stage,cleared,names=false){
 return '<div class="house'+(names?' big':'')+'">'+stages.map((s,i)=>{
  const [x,y,w,h]=s.box,state=i===stage?'here':cleared.has(i)?'done':'dark'
  return `<i class="${state}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">${names?cleared.has(i)?'✓':i+1:''}</i>`
 }).join('')+'</div>'
}
