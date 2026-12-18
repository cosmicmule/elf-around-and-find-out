import {platforms} from './route.js'
import {toys} from './hazards.js'
import {floor,surfaceBelow,icy,blowing,roam} from './surfaces.js'
export {floor,surfaceBelow,icy,blowing,roam}

const K=(voice,x,y=floor,weapon)=>({voice,x,y,weapon})
// Ten rooms, then the boss. The first five teach, and the last five test.
export const parlor={id:'parlor',name:'Ribbon Run',width:4800,top:-90,end:5440,boss:'ned',weapon:'boomerang',arena:{x:4800,y:floor,w:640},exit:{x:5400,y:floor,kind:'hall'},shop:{x:3465,y:floor},cookie:{x:1200,y:70},platforms,toys,
 spawns:[K(6,249),K(3,366,187),K(4,580,187),K(5,1326,187),K(4,1640),K(2,1960),K(5,2320),K(3,2605,150),K(4,2829,187),K(3,3720),K(5,3935,187),K(1,4210),K(6,4570),
  K(3,478,floor,'bow'),K(1,1540,187,'snow'),K(3,2160,137,'snow'),
  K(3,3510,floor,'bow'),K(1,4405,187,'snow')],
 checks:[{x:760,y:floor},{x:1330,y:floor},{x:2270,y:floor},{x:2845,y:floor},{x:3410,y:floor},{x:4140,y:floor}],
 ambushes:[{x:1000,waves:[[3,1]]},{x:3180,waves:[[6,4]]}],
 // The control signs moved to the cellar, now the first level (Manny, 2026-12-18).
 signs:[{x:130,say:['ELVES ROB THE SACK','TIE THEM, GET IT BACK']},{x:545,say:['JUMP!']},{x:1445,say:['COCOA BURNS!']},{x:2440,say:['MIND THE ICE WATER']},{x:4745,say:['BOSS AHEAD ▶']}],
 spills:[{x:1490,w:84,skin:'cocoa'},{x:2488,w:292,skin:'pond'},{x:4000,w:112,skin:'glue'}],
 drops:[
  {x:700,y:-14,period:3.4,offset:0,skin:'book'},
  {x:2985,y:10,period:3,offset:0,skin:'frame'}
 ],
 lifts:[{x:4024,w:62,low:196,range:0,slide:52,rate:1.1,phase:0}],
 traps:[
  {kind:'jack',x:1668},
  {kind:'jack',x:2350},
  {kind:'roller',from:3815,to:3530,period:2.5,speed:165},
  {kind:'mallet',x:4212,period:2.9,offset:1.2}
 ],
 rallies:[
  {x:420,y:-12,say:['WHAT DO WE WANT?','+A FOUR-DAY WEEK!','WHEN DO WE WANT IT?','+NOT ON CHRISTMAS EVE!']},
  {x:3502,y:-24,say:['SANTA WORKS ONE NIGHT A YEAR!','+ONE NIGHT!','WE WORK THE OTHER 364!','+GRAB THE GIFTS!']},
  {x:5140,y:-30,boss:true,say:['SHOW HIM, NED! CRACK THAT NUT!','FOUR DAYS OR NO PRESENTS!']}
 ]}

// Counters at 187 line up with the cupboards painted by kitchen.js.
export const kitchen={
 id:'kitchen',name:'Kitchen Caper',width:3840,top:-90,end:4480,boss:'crumble',weapon:'snowball',arena:{x:3840,y:floor,w:640},exit:{x:4440,y:floor,kind:'stairs'},shop:{x:1080,y:132},jobs:true,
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
 ambushes:[{x:900,waves:[[2,4]]},{x:2150,waves:[[3,5]]}],
 signs:[{x:150,say:['ICING IS SLIPPERY','KNOCK ELVES ALONG IT']},{x:590,say:['STEAM THROWS YOU UP']},{x:1500,say:['PINK GIFTS ARE FAKE']},{x:2440,y:floor,say:['WAFERS CRUMBLE']},{x:3780,say:['BOSS AHEAD ▶']}],
 checks:[{x:610,y:floor},{x:1210,y:floor},{x:1800,y:floor},{x:2405,y:floor},{x:2880,y:floor},{x:3370,y:floor}],
 spills:[{x:1395,w:72,skin:'choc'},{x:2462,w:300,skin:'choc'}],
 drops:[
  {x:1120,y:-6,period:3.2,offset:0,skin:'plate'},
  {x:2260,y:-60,period:2.8,offset:1.8,skin:'icicle'}
 ],
 lifts:[{x:2670,w:60,low:196,range:0,slide:42,rate:1.2,phase:0}],
 traps:[
  {kind:'swing',x:1850,y:-90,len:301,arc:.5,rate:1.8},
  {kind:'mallet',x:3035,period:3,skin:'cutter'},
  {kind:'cannon',x:3745,y:187,dir:-1,range:330,period:2.5,skin:'toast'}
 ],
 spawns:[K(6,330),K(3,415,187),K(4,1290,132),K(5,1500),K(1,1765,187),K(3,2810,187),K(4,2965,187),K(2,3140),K(5,3440,187),K(4,3590,132),
  K(3,485,floor,'bow'),K(1,1655,137,'snow'),K(3,2880,floor,'bow'),K(1,3285,187,'snow')],
 toys:()=>[
  {x:500,kind:'blocks',height:38,skin:'kitchen'},
  {x:672,y:187,kind:'kettle',offset:0,skin:'kitchen'},
  {x:1505,kind:'train',range:50,skin:'kitchen'},
 ]
}
const P=(x,y,w,more)=>({x,y,w,...more})
// Heights run upward from the hearth at 244 to the rooftop at -712.
export const chimney={
 id:'chimney',name:'Chimney Climb',width:480,top:-1360,boss:'sooty',weapon:'gumdrop',arena:{x:60,y:-1192,w:360},shop:{x:215,y:-806},cookie:{x:425,y:-58},inset:40,jobs:true,tall:true,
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
 drops:[
  {x:100,y:-246,period:3.6,offset:0},
  {x:352,y:-984,period:3.2,offset:.6}
 ],
 signs:[{x:120,say:['CLIMB TO THE ROOF','RIDE THE BASKETS']},{x:390,y:-128,say:['WARM AIR LIFTS YOU','HOLD S TO SINK']}],
 checks:[{x:200,y:4},{x:70,y:-260},{x:80,y:-524},{x:90,y:-742},{x:70,y:-1000}],
 traps:[
  {kind:'swing',x:240,y:-345,len:96,arc:1,rate:2},
  {kind:'jack',x:290,y:-676}
 ],
 spawns:[K(2,375,184),K(4,90,64),K(5,390,-58),K(3,380,-128),K(4,90,-260),K(6,90,-392),K(1,370,-524),K(5,90,-742),K(3,360,-872),K(2,235,-938),K(4,90,-1130),
  K(3,375,64,'bow'),K(1,380,-392,'snow'),K(3,235,-676,'bow')],
 toys:()=>[]
}

// The cellar is the first level (Manny, 2026-12-18). Santa crashes in at the top, from the chimney, and works down
// through the dark to Coal Cole on the cellar floor. Heights run from -1100 at the top to the floor at 244.
export const cellar={
 id:'cellar',name:'Coal Cellar',width:480,top:-1240,boss:'cole',weapon:'boomerang',arena:{x:60,y:floor,w:360},exit:{x:310,y:floor,kind:'stairs',painted:true,scene:'cellar'},
 shop:{x:240,y:-500},cookie:{x:425,y:-626},inset:40,tall:true,down:true,dark:true,start:{x:110,y:-1100},
 platforms:[
  P(40,-1100,400),P(300,-1040,140),P(60,-980,150),P(220,-920,160),P(40,-860,120),P(330,-860,110),
  P(170,-800,150),P(40,-740,130),P(320,-740,120),
  P(40,-620,110,{crumble:true}),P(330,-620,110,{crumble:true}),P(40,-560,120),P(320,-560,120),P(160,-500,160),
  P(40,-440,130),P(310,-440,130),P(180,-380,120,{crumble:true}),P(40,-320,140),P(300,-320,140),
  P(150,-260,180),P(40,-200,110),P(330,-200,110),P(170,-140,140),P(40,-80,130),P(310,-80,130),P(160,-20,160),
  P(40,40,120),P(320,40,120),
  // Coal Cole's floor, with two low shelves and one high one that wear out.
  P(80,187,90),P(310,187,90),P(190,130,100)
 ],
 rallies:[
  {x:520,y:-1040,say:['WHAT DO WE WANT?','+TALLER STOOLS!','WHEN DO WE WANT IT?','+WHEN WE CAN REACH IT!']},
  {x:-40,y:-380,say:['SANTA WORKS ONE NIGHT A YEAR!','+ON A NORMAL CHAIR!','WE WORK THE OTHER 364!','+ON TIPTOE!']}
 ],
 lifts:[{x:200,w:64,low:-560,range:60,rate:.8,phase:0}],
 drafts:[{x:396,w:36,top:-560,bottom:-440,offset:1}],
 drops:[{skin:'coal',x:260,y:-1010,period:3.4,offset:0},{skin:'coal',x:110,y:-250,period:3,offset:.8}],
 signs:[
  {x:330,y:-1100,say:['A D  RUN','SPACE  JUMP TWICE']},
  {x:110,y:-980,say:['S  DROP DOWN','SHIFT  DASH']},
  {x:290,y:-920,say:['HOLD ARROWS TO TIE','WALK UP TO BAG']},
  {x:90,y:-560,say:['RIDE THE COAL LIFT','STEAM PUSHES YOU UP']}
 ],
 checks:[{x:240,y:-800},{x:80,y:-440},{x:240,y:-140}],
 traps:[
  {kind:'swing',x:240,y:-290,len:96,arc:1,rate:2},
  {kind:'jack',x:370,y:-560},
  {kind:'cannon',x:60,y:-200,dir:1,range:300,period:3.2}
 ],
 spawns:[K(1,380,-1040),K(2,130,-980),K(4,300,-920),K(5,90,-860),K(6,240,-800),K(3,90,-740,'bow'),K(1,380,-560),
  K(2,240,-500),K(4,90,-440),K(5,370,-320,'snow'),K(6,240,-260),K(3,90,-200),K(4,370,-80,'bow'),K(1,240,-20)],
 toys:()=>[]
}
for(const l of cellar.platforms)if(l.y>100)l.brittle=true

// The toy workshop (level 2, Manny, 2026-12-18) is a maze of doors. Eight rooms, each one screen wide, joined by pairs of
// toy doors that share a picture. The bear's paw prints lead to the door that goes on. The others loop back, hide a prize or spring a jack.
const R=(r,list)=>list.map(([x,y,w,more])=>({x:x+r*640,y,w,...more})),D=(toy,r,x,y,r2,x2,y2,more)=>({toy,x:r*640+x,y,to:{x:r2*640+x2,y:y2},...more}),J=(toy,r,x,y)=>({toy,x:r*640+x,y,trick:true})
export const workshop={
 id:'workshop',name:'Toy Workshop',rooms:8,width:5120,top:-90,end:5760,boss:'bear',weapon:'gumdrop',arena:{x:5120,y:floor,w:640},exit:{x:5715,y:floor,kind:'stairs',look:'workshop'},
 shop:{x:3500,y:floor},cookie:{x:1810,y:66},jobs:true,start:{x:62,y:floor},
 platforms:[
  // 0 Mail room. 1 Conveyor hall.
  ...R(0,[[110,187,100],[250,137,130],[430,187,100]]),...R(1,[[190,187,90],[340,90,110],[420,187,80],[530,137,84]]),
  // 2 Sweet cupboard, a dead end with prizes. 3 Train yard.
  ...R(2,[[130,187,100],[280,137,100],[440,90,120],[500,66,60,{secret:true}],[440,187,90]]),...R(3,[[90,187,100],[240,90,120],[200,137,60],[400,137,90],[500,187,80]]),
  // 4 Doll house. 5 Mrs. Claus's corner.
  ...R(4,[[90,187,120],[260,137,120],[430,187,120]]),...R(5,[[120,187,90],[400,187,90],[520,137,90]]),
  // 6 Paint shop. 7 Testing lab.
  ...R(6,[[70,137,80],[150,187,60],[230,90,110],[380,137,80],[480,90,110],[500,187,60]]),...R(7,[[130,187,90],[290,137,110],[450,187,90]]),
  // The Wind-Up Bear's stage.
  ...R(8,[[90,187,90],[275,137,90],[460,187,90]])
 ],
 doors:[
  D('star',0,580,floor,1,60,floor,{paws:true}),J('drum',0,315,137),
  D('train',1,575,137,3,60,floor,{paws:true}),D('drum',1,395,90,2,60,floor),J('horse',1,470,floor),
  D('duck',3,300,90,4,60,floor,{paws:true}),D('kite',3,585,floor,5,60,floor),J('moon',3,440,137),
  D('ball',4,580,floor,6,50,floor,{paws:true}),
  D('moon',5,565,137,6,535,90),
  D('bear',6,585,floor,7,60,floor,{paws:true}),D('horse',6,285,90,0,470,187,{oneway:true}),J('star',6,420,137)
 ],
 paws:[{x:120,to:550,n:9},{x:740,to:1130,n:7},{x:1180,to:1250,n:2,y:137},{x:2010,to:2160,n:4},{x:2172,to:2270,n:2,y:90},{x:2650,to:3110,n:8},{x:4170,to:4400,n:4},{x:4580,to:5080,n:9}],
 stash:[{x:1500,y:90},{x:1780,y:187},{x:1610,y:137},{x:3870,y:187}],
 belts:[{x:750,w:170,v:-62},{x:990,w:170,v:58}],
 ambushes:[{x:2890,waves:[[5,2]]}],
 signs:[{x:190,say:['E  OPENS DOORS','FOLLOW THE BEAR PAWS']},{x:470,say:['RATTLING DOORS BITE']},{x:1500,say:['ELVES ONLY!']},{x:4930,say:['BOSS AHEAD ▶']}],
 checks:[{x:745,y:floor},{x:2030,y:floor},{x:3340,y:floor},{x:3990,y:floor},{x:4600,y:floor}],
 traps:[
  {kind:'cannon',x:850,y:187,dir:1,range:150,period:3.2},
  {kind:'swing',x:2200,y:-90,len:200,arc:.5,rate:1.7},
  {kind:'mallet',x:4190,period:3,offset:.6},
  {kind:'jack',x:4790},{kind:'jack',x:4990},{kind:'cannon',x:4580+160,y:187,dir:1,range:260,period:3.4}
 ],
 spills:[{x:3960-10+90,w:70,skin:'glue'},{x:4260,w:80,skin:'glue'}],
 drops:[{x:1700,y:-14,period:3.2,offset:0,skin:'book'},{x:4860,y:-10,period:3,offset:.5,skin:'frame'}],
 lifts:[],
 rallies:[
  {x:420,y:-12,say:['WHAT DO WE WANT?','+HAZARD PAY!','WHEN DO WE WANT IT?','+BEFORE THE NEXT BOING!']},
  {x:2960,y:-20,say:['SANTA WORKS ONE NIGHT A YEAR!','+SITTING DOWN!','WE WORK THE OTHER 364!','+IN THE BLAST ZONE!']},
  {x:5440,y:-30,boss:true,say:['WHAT DO WE WANT?','+WIND HIM UP!']}
 ],
 spawns:[K(6,300),K(1,480,187),K(2,1100),K(4,870,187),K(3,1000,90,'bow'),K(5,1620,137),K(2,1770),K(6,2300),K(1,2360,137,'snow'),K(4,2480,187),K(3,3640,187),
  K(5,4140),K(1,4260,137),K(6,4420),K(2,4810),K(3,4830,137,'bow'),K(4,5010,187)],
 toys:()=>[{x:2260,kind:'train',range:110}]
}
// Shelves in a boss arena wear out under Santa, break and grow back, so nobody can hide up there (Manny, 2026-12-18).
for(const level of [parlor,kitchen,workshop]){
 const a=level.arena
 for(const l of level.platforms)if(l.y<a.y&&l.x+l.w>a.x&&l.x<a.x+a.w)l.brittle=true
}
