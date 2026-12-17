import {platforms,trees} from './route.js'
import {toys} from './hazards.js'
import {floor,surfaceBelow,icy,blowing} from './surfaces.js'
export {floor,surfaceBelow,icy,blowing}

export const parlor={id:'parlor',name:'Ribbon Run',width:2400,top:-90,end:3040,boss:'ned',arena:{x:2400,y:floor,w:640},exit:{x:3000,y:floor,kind:'hall'},shop:{x:1330,y:187},cookie:{x:1200,y:70},platforms,trees,toys,
 rallies:[
  {x:420,y:-12,say:['WHAT DO WE WANT?','+A FOUR-DAY WEEK!','WHEN DO WE WANT IT?','+NOT ON CHRISTMAS EVE!']},
  {x:1400,y:-12,say:['SANTA WORKS ONE NIGHT A YEAR!','+ONE NIGHT!','WE WORK THE OTHER 364!','+GRAB THE GIFTS!']},
  {x:2740,y:-30,boss:true,say:['SHOW HIM, NED! CRACK THAT NUT!','FOUR DAYS OR NO PRESENTS!']}
 ]}

const K=(voice,x,y=floor)=>({voice,x,y})
// Counters at 187 line up with the cupboards painted by kitchen.js.
export const kitchen={
 id:'kitchen',name:'Kitchen Caper',width:1920,top:-90,end:2560,boss:'crumble',arena:{x:1920,y:floor,w:640},exit:{x:2520,y:floor,kind:'stairs'},shop:{x:1080,y:132},cookie:{x:1165,y:68},jobs:true,
 platforms:[
  {x:1140,y:68,w:50,secret:true},{x:2010,y:150,w:90},{x:2380,y:150,w:90},
  {x:70,y:187,w:180,counter:true},{x:200,y:137,w:90,ice:true},{x:370,y:187,w:90},
  {x:540,y:187,w:270,counter:true},{x:720,y:137,w:110},{x:880,y:187,w:70},
  {x:1010,y:187,w:330,counter:true,ice:true},{x:1040,y:132,w:85},{x:1240,y:132,w:100},
  {x:1480,y:187,w:90},{x:1600,y:137,w:110,ice:true},{x:1730,y:187,w:90,counter:true}
 ],
 rallies:[
  {x:410,y:-12,say:['WHO DRINKS ALL THE COCOA?','+SANTA DOES!','WHAT DO WE GET?','+LUKEWARM WATER!']},
  {x:1400,y:-12,say:['ONE MARSHMALLOW EACH IS AN INSULT!','+AND IT WAS A COTTON BALL!','UNLIMITED COCOA, OR NO CHRISTMAS!','+SPRINKLES TOO!']},
  {x:2240,y:-30,boss:true,say:['CHEF! SHOW HIM THE SPECIAL!','NO COCOA, NO COOKIES!']}
 ],
 ice:[[1960,2520],[300,440],[1030,1330],[1570,1700]],
 trees:[{x:775,y:137},{x:1290,y:132},{x:1850,y:floor}],
 spawns:[
  K(6,330),K(2,415,187),
  K(5,600,187),K(4,560),K(1,915,187),K(6,860),
  K(3,1080,132),K(6,1130,187),K(2,1230,187),K(4,1300),K(5,1180),
  K(1,1650,137),K(3,1765,187),K(2,1520,187),K(6,1640),K(4,1740)
 ],
 toys:()=>[
  {x:500,kind:'blocks',height:38,skin:'kitchen'},
  {x:690,kind:'train',range:88,skin:'kitchen'},
  {x:672,y:187,kind:'kettle',offset:0,skin:'kitchen'},
  {x:1405,kind:'blocks',height:38,skin:'kitchen'},
  {x:1505,kind:'train',range:50,skin:'kitchen'},
  {x:1655,y:floor,kind:'kettle',offset:1.5,skin:'kitchen'}
 ]
}
const P=(x,y,w,more)=>({x,y,w,...more})
// Heights run upward from the hearth at 244 to the rooftop at -712.
export const chimney={
 id:'chimney',name:'Chimney Climb',width:480,top:-880,boss:'sooty',arena:{x:60,y:-712,w:360},shop:{x:215,y:-326},cookie:{x:425,y:-58},inset:40,jobs:true,tall:true,
 platforms:[
  P(40,184,130),P(310,184,130),P(170,124,140),P(40,64,110),P(330,64,110),
  P(150,4,180),P(40,-58,90),P(350,-58,90),P(40,-128,120),P(320,-128,120),
  P(150,-196,180,{ice:true}),P(40,-262,120),P(320,-262,120),P(180,-326,120),
  P(40,-392,190),P(330,-392,110),P(185,-458,110),P(40,-520,110),P(340,-520,100),
  P(160,-586,160,{ice:true}),P(40,-650,110,{snow:true}),P(330,-650,110,{snow:true}),
  P(60,-712,360,{snow:true})
 ],
 rallies:[
  {x:-40,y:30,say:['WHO SPEAKS FOR THE ELVES?','+A REINDEER!','AND WHAT DOES HE SAY?','+NOTHING! HE IS A REINDEER!']},
  {x:520,y:-300,say:['WE WANT OUR OWN UNION REP!','+WITH FEWER ANTLERS!','KEEP CLIMBING, MY FRIENDS!','+MY KNEES HURT!']},
  {x:-40,y:-560,say:['HE IS NEARLY AT THE ROOF!','+THROW SOMETHING!','SOOTY! YOU ARE UP NEXT!']}
 ],
 lifts:[{x:208,w:64,low:-10,range:82,rate:.9,phase:0},{x:244,w:60,low:-400,range:78,rate:.8,phase:2}],
 drafts:[{x:396,w:36,top:-330,bottom:-128,offset:0},{x:396,w:36,top:-668,bottom:-392,offset:2}],
 drops:[{x:100,y:-246,period:3.6,offset:0},{x:345,y:-246,period:3.6,offset:1.8},{x:352,y:-504,period:3.2,offset:.6},{x:92,y:-634,period:4,offset:2}],
 trees:[{x:240,y:4},{x:104,y:-392},{x:345,y:-712}],
 spawns:[
  K(6,340),K(2,375,184),K(5,240,124),K(1,385,64),K(4,90,64),
  K(6,100,-128),K(3,380,-128),K(2,215,-196),K(5,90,-262),
  K(2,235,-458),K(6,190,-392),K(3,90,-520),K(1,395,-520),
  K(5,235,-586),K(4,90,-650),K(6,260,-712)
 ],
 toys:()=>[]
}
