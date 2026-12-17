import {platforms} from './route.js'
import {toys} from './hazards.js'
import {floor,surfaceBelow,icy,blowing,roam} from './surfaces.js'
export {floor,surfaceBelow,icy,blowing,roam}

// Ten rooms, then the boss. The first five teach, and the last five test.
export const parlor={id:'parlor',name:'Ribbon Run',width:4800,top:-90,end:5440,boss:'ned',arena:{x:4800,y:floor,w:640},exit:{x:5400,y:floor,kind:'hall'},shop:{x:3465,y:floor},cookie:{x:1200,y:70},platforms,toys,
 checks:[{x:760,y:floor},{x:1330,y:floor},{x:2270,y:floor},{x:2845,y:floor},{x:3410,y:floor},{x:4140,y:floor}],
 ambushes:[{x:1000,waves:[[3,1,4],[6,2]]},{x:1940,waves:[[6,2,5],[1,3,4]]},{x:3180,waves:[[1,5,2],[3,6,4],[1,6]]},{x:4480,waves:[[2,1,6],[4,5,3],[6,1,2]]}],
 signs:[{x:130,say:['A  D   RUN','SPACE  JUMP TWICE']},{x:330,say:['ARROWS  TIE ELVES','E  BAG THEM']},{x:545,say:['JUMP!']},{x:1060,say:['S  DROP DOWN','SHIFT  DASH']},{x:1445,say:['COCOA BURNS!']},{x:2440,say:['MIND THE ICE WATER']},{x:4745,say:['BOSS AHEAD ▶']}],
 spills:[{x:1490,w:84,skin:'cocoa'},{x:2488,w:292,skin:'pond'},{x:4000,w:112,skin:'glue'}],
 drops:[{x:700,y:-14,period:3.4,offset:0,skin:'book'},{x:835,y:-14,period:3.4,offset:1.6,skin:'book'},{x:2985,y:10,period:3,offset:0,skin:'frame'},{x:3110,y:-2,period:3,offset:1,skin:'frame'},{x:3275,y:10,period:3,offset:2,skin:'frame'}],
 lifts:[{x:4024,w:62,low:196,range:0,slide:52,rate:1.1,phase:0}],
 traps:[
  {kind:'swing',x:1176,y:-90,len:300,arc:.5,rate:1.7},
  {kind:'jack',x:1668},{kind:'swing',x:2060,y:-90,len:301,arc:.55,rate:1.8,offset:1},{kind:'jack',x:2350},
  {kind:'roller',from:3815,to:3530,period:2.5,speed:165},
  {kind:'cannon',x:3735,y:180,dir:-1,range:300,period:2.6,offset:.8},
  {kind:'mallet',x:3905,period:3.1},{kind:'jack',x:3968},{kind:'mallet',x:4212,period:2.9,offset:1.2},
  {kind:'cannon',x:4768,dir:-1,range:380,period:2.8},{kind:'swing',x:4390,y:-90,len:302,arc:.55,rate:1.9,offset:2}
 ],
 rallies:[
  {x:420,y:-12,say:['WHAT DO WE WANT?','+A FOUR-DAY WEEK!','WHEN DO WE WANT IT?','+NOT ON CHRISTMAS EVE!']},
  {x:3502,y:-24,say:['SANTA WORKS ONE NIGHT A YEAR!','+ONE NIGHT!','WE WORK THE OTHER 364!','+GRAB THE GIFTS!']},
  {x:5140,y:-30,boss:true,say:['SHOW HIM, NED! CRACK THAT NUT!','FOUR DAYS OR NO PRESENTS!']}
 ]}

const K=(voice,x,y=floor)=>({voice,x,y})
// Counters at 187 line up with the cupboards painted by kitchen.js.
export const kitchen={
 id:'kitchen',name:'Kitchen Caper',width:3840,top:-90,end:4480,boss:'crumble',arena:{x:3840,y:floor,w:640},exit:{x:4440,y:floor,kind:'stairs'},shop:{x:1080,y:132},jobs:true,
 platforms:[
  {x:3930,y:150,w:90},{x:4300,y:150,w:90},
  // Cold store.
  {x:1970,y:187,w:90,ice:true},{x:2110,y:137,w:110,ice:true},{x:2290,y:187,w:90,ice:true},
  // Chocolate works.
  {x:2474,y:205,w:50,crumble:true},{x:2560,y:160,w:60,crumble:true},{x:2770,y:187,w:90},
  // Cookie factory.
  {x:2920,y:187,w:90,counter:true},{x:3060,y:130,w:100},{x:3230,y:187,w:110,counter:true,ice:true},
  // Tea room.
  {x:3390,y:187,w:100,counter:true},{x:3530,y:132,w:120},{x:3700,y:187,w:90,counter:true},

  {x:70,y:187,w:180,counter:true},{x:200,y:137,w:90,ice:true},{x:370,y:187,w:90},
  {x:540,y:187,w:270,counter:true},{x:720,y:137,w:110},{x:880,y:187,w:70},
  {x:1010,y:187,w:330,counter:true,ice:true},{x:1040,y:132,w:85},{x:1240,y:132,w:100},
  {x:1480,y:187,w:90},{x:1600,y:137,w:110,ice:true},{x:1730,y:187,w:90,counter:true}
 ],
 rallies:[
  {x:410,y:-12,say:['WHO DRINKS ALL THE COCOA?','+SANTA DOES!','WHAT DO WE GET?','+LUKEWARM WATER!']},
  {x:2620,y:-12,say:['ONE MARSHMALLOW EACH IS AN INSULT!','+AND IT WAS A COTTON BALL!','UNLIMITED COCOA, OR NO CHRISTMAS!','+SPRINKLES TOO!']},
  {x:4180,y:-30,boss:true,say:['CHEF! SHOW HIM THE SPECIAL!','NO COCOA, NO COOKIES!']}
 ],
 ice:[[3880,4440],[300,440],[1030,1330],[1570,1700],[1940,2380],[3560,3680]],
 ambushes:[{x:900,waves:[[6,2],[1,4]]},{x:1560,waves:[[3,6],[5,1,4]]},{x:2150,waves:[[6,2,6],[3,5,1]]},{x:3500,waves:[[1,2,5],[6,3,4],[1,6]]}],
 signs:[{x:150,say:['ICING IS SLIPPERY','KNOCK ELVES ALONG IT']},{x:590,say:['STEAM THROWS YOU UP']},{x:1500,say:['PINK GIFTS ARE FAKE']},{x:2440,y:floor,say:['WAFERS CRUMBLE']},{x:3780,say:['BOSS AHEAD ▶']}],
 checks:[{x:610,y:floor},{x:1210,y:floor},{x:1800,y:floor},{x:2405,y:floor},{x:2880,y:floor},{x:3370,y:floor}],
 spills:[{x:1395,w:72,skin:'choc'},{x:2462,w:300,skin:'choc'}],
 drops:[{x:1120,y:-6,period:3.2,offset:0,skin:'plate'},{x:1290,y:-6,period:3.2,offset:1.5,skin:'plate'},{x:2010,y:-60,period:2.8,offset:0,skin:'icicle'},{x:2090,y:-60,period:2.8,offset:.9,skin:'icicle'},{x:2260,y:-60,period:2.8,offset:1.8,skin:'icicle'}],
 lifts:[{x:2670,w:60,low:196,range:0,slide:42,rate:1.2,phase:0}],
 traps:[
  {kind:'jack',x:500},{kind:'cannon',x:1010,dir:-1,range:280,period:2.7,skin:'toast'},{kind:'swing',x:1850,y:-90,len:301,arc:.5,rate:1.8},
  {kind:'roller',from:3345,to:2905,period:2.7,speed:170,skin:'dough'},{kind:'mallet',x:3035,period:3,skin:'cutter'},{kind:'mallet',x:3195,period:3,offset:1.5,skin:'cutter'},
  {kind:'cannon',x:3745,y:187,dir:-1,range:330,period:2.5,skin:'toast'},{kind:'cannon',x:3805,dir:-1,range:330,period:2.9,offset:1.2,skin:'toast'},{kind:'jack',x:3440}
 ],
 spawns:[
  K(6,330),K(2,415,187),
  K(5,600,187),K(4,560),K(1,915,187),K(6,860),
  K(3,1080,132),K(6,1130,187),K(2,1230,187),K(4,1300),K(5,1180),
  K(1,1650,137),K(3,1765,187),K(2,1520,187),K(6,1640),K(4,1740),
  K(1,2160,137),K(6,2060),K(2,2330,187),K(5,2240),
  K(1,2810,187),K(3,2840),K(2,2950,187),K(1,3110,130),K(6,3140),K(5,3280,187),K(4,3300),
  K(1,3590,132),K(2,3440,187),K(6,3560),K(3,3650),K(4,3720,187)
 ],
 toys:()=>[
  {x:500,kind:'blocks',height:38,skin:'kitchen'},
  {x:690,kind:'train',range:88,skin:'kitchen'},
  {x:672,y:187,kind:'kettle',offset:0,skin:'kitchen'},
  {x:1700,kind:'blocks',height:38,skin:'kitchen'},
  {x:1505,kind:'train',range:50,skin:'kitchen'},
  {x:1655,y:floor,kind:'kettle',offset:1.5,skin:'kitchen'}
 ]
}
const P=(x,y,w,more)=>({x,y,w,...more})
// Heights run upward from the hearth at 244 to the rooftop at -712.
export const chimney={
 id:'chimney',name:'Chimney Climb',width:480,top:-1360,boss:'sooty',arena:{x:60,y:-1192,w:360},shop:{x:215,y:-806},cookie:{x:425,y:-58},inset:40,jobs:true,tall:true,
 platforms:[
  P(40,184,130),P(310,184,130),P(170,124,140),P(40,64,110),P(330,64,110),
  P(150,4,180),P(40,-58,90),P(350,-58,90),P(40,-128,120),P(320,-128,120),
  P(150,-676,180,{ice:true}),P(40,-742,120),P(320,-742,120),P(180,-806,120),
  P(40,-872,190),P(330,-872,110),P(185,-938,110),P(40,-1000,110),P(340,-1000,100),
  P(160,-1066,160,{ice:true}),P(40,-1130,110,{snow:true}),P(330,-1130,110,{snow:true}),
  P(60,-1192,360,{snow:true}),
  // The elves' picket camp, halfway up.
  P(180,-194,120),P(40,-260,100),P(340,-260,100),P(170,-326,140,{crumble:true}),P(40,-392,110),P(330,-392,110),
  P(150,-458,80,{crumble:true}),P(250,-458,80,{crumble:true}),P(40,-524,130),P(310,-524,130),P(170,-600,140)
 ],
 rallies:[
  {x:-40,y:30,say:['WHO SPEAKS FOR THE ELVES?','+A REINDEER!','AND WHAT DOES HE SAY?','+NOTHING! HE IS A REINDEER!']},
  {x:520,y:-300,say:['WE WANT OUR OWN UNION REP!','+WITH FEWER ANTLERS!','KEEP CLIMBING, MY FRIENDS!','+MY KNEES HURT!']},
  {x:-40,y:-1040,say:['HE IS NEARLY AT THE ROOF!','+THROW SOMETHING!','SOOTY! YOU ARE UP NEXT!']}
 ],
 lifts:[{x:208,w:64,low:-10,range:82,rate:.9,phase:0},{x:244,w:60,low:-880,range:78,rate:.8,phase:2}],
 drafts:[{x:396,w:36,top:-330,bottom:-128,offset:0},{x:396,w:36,top:-1148,bottom:-872,offset:2}],
 drops:[{x:100,y:-246,period:3.6,offset:0},{x:345,y:-246,period:3.6,offset:1.8},{x:75,y:-506,period:3.2,offset:.4},{x:400,y:-506,period:3.2,offset:2},{x:352,y:-984,period:3.2,offset:.6},{x:92,y:-1114,period:4,offset:2}],
 signs:[{x:120,say:['CLIMB TO THE ROOF','RIDE THE BASKETS']},{x:390,y:-128,say:['WARM AIR LIFTS YOU','HOLD S TO SINK']}],
 checks:[{x:200,y:4},{x:70,y:-260},{x:80,y:-524},{x:90,y:-742},{x:70,y:-1000}],
 traps:[
  {kind:'swing',x:240,y:-345,len:96,arc:1,rate:2},{kind:'jack',x:350,y:-392},{kind:'cannon',x:60,y:-260,dir:1,range:330,period:2.8},
  {kind:'cannon',x:425,y:-524,dir:-1,range:330,period:2.6,offset:1},{kind:'jack',x:290,y:-676},{kind:'swing',x:240,y:-1000,len:76,arc:1,rate:2.1}
 ],
 spawns:[
  K(6,340),K(2,375,184),K(5,240,124),K(1,385,64),K(4,90,64),
  K(6,100,-128),K(3,380,-128),K(2,215,-676),K(5,90,-742),
  K(2,235,-938),K(6,190,-872),K(3,90,-1000),K(1,395,-1000),
  K(5,235,-1066),K(4,90,-1130),K(6,260,-1192),
  K(1,240,-194),K(2,400,-260),K(6,90,-392),K(5,390,-392),K(3,110,-524),K(1,370,-524),K(4,240,-600)
 ],
 toys:()=>[]
}
