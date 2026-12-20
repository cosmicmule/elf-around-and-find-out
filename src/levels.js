import {platforms} from './route.js'
import {toys} from './hazards.js'
import {floor,surfaceBelow,icy,blowing,roam,stairY} from './surfaces.js'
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
  {x:443.1,y:23.1,size:.65,say:['WHAT DO WE WANT?','+A FOUR-DAY WORK WEEK!','WHEN DO WE WANT IT?','+NOT ON CHRISTMAS EVE!']},
  {x:3544,y:80,say:['WE WORK THE OTHER 364!','+GRAB THE GIFTS!','FEET ON THE SOFA! THIS IS A STRIKE!','+COMFIEST STRIKE EVER!']},
  {x:5070,y:182,boss:true,say:['SHOW HIM, NED! CRACK THAT NUT!','FOUR DAYS OR NO PRESENTS!']}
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
  {x:288,y:178,say:['WHO DRINKS ALL THE COCOA?','+SANTA DOES!','WHAT DO WE GET?','+LUKEWARM WATER!']},
  {x:2682,y:178,say:['ONE MARSHMALLOW EACH IS AN INSULT!','+AND IT WAS A COTTON BALL!','UNLIMITED COCOA, OR NO CHRISTMAS!','+SPRINKLES TOO!']},
  {x:4160,y:176,boss:true,say:['CHEF! SHOW HIM THE SPECIAL!','NO COCOA, NO COOKIES!']}
 ],
 ice:[[3880,4440],[300,440],[1030,1330],[1570,1700],[1940,2380],[3560,3680]],
 ambushes:[{x:900,waves:[[2,4]]},{x:2150,waves:[[3,5]]}],
 signs:[{x:150,say:['ICING IS SLIPPERY','KNOCK ELVES ALONG IT']},{x:590,say:['STEAM THROWS YOU UP']},{x:1500,say:['WRAP THIEVES TO SAVE GIFTS']},{x:2440,y:floor,say:['WAFERS CRUMBLE']},{x:3780,say:['BOSS AHEAD ▶']}],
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
// Level 8. The attic floor has holes full of itchy fluff. Santa crosses them on ropes that swing by the clock (src/ropes.js).
// Each rope's lantern stays lit once he has grabbed it. Cobweb curtains slow him down until a ribbon cuts them.
const Rope=(x,len=218,arc=.6,rate=1.75,offset=0)=>({x,y:-62,len,arc,rate,offset})
export const attic={
 id:'attic',name:'Swing by Lantern Light',width:5120,top:-90,end:5760,boss:'granny',weapon:'boomerang',arena:{x:5120,y:floor,w:640},exit:{x:5720,y:floor,kind:'hall'},
 shop:{x:3330,y:floor},cookie:{x:1840,y:24},jobs:true,dim:true,toys:()=>[],lifts:[],ambushes:[],
 ropes:[Rope(735),Rope(1660),Rope(2010,218,.6,1.75,2.4),Rope(2955),Rope(3660),Rope(3960,218,.6,1.75,1.6),Rope(4260,218,.6,1.75,3.2)],
 spills:[{x:570,w:300,skin:'fluff'},{x:1500,w:640,skin:'fluff'},{x:2790,w:300,skin:'fluff'},{x:3500,w:890,skin:'fluff'}],
 webs:[{x:1120},{x:2430},{x:3230},{x:4660},{x:4990}],
 platforms:[
  P(300,187,90),P(420,132,90),P(960,187,100),P(1070,132,110),P(1230,180,90),P(1360,125,100),P(1810,24,60,{secret:true}),P(1800,170,60,{crumble:true}),
  P(2210,187,90),P(2320,132,110),P(2480,187,90),P(2610,125,110),P(3160,187,90),P(3380,132,90),P(3790,120,70),
  P(4450,187,100),P(4570,132,100),P(4720,180,90),P(4850,125,110),P(5200,166,90),P(5590,166,90)
 ],
 traps:[
  {kind:'spider',x:470,period:3.4},{kind:'jack',x:1010},{kind:'spider',x:1310,period:3.2,offset:1},{kind:'spider',x:2270,period:3,offset:.5},{kind:'jack',x:2560},{kind:'cannon',x:2730,dir:-1,range:210,period:3.6},
  {kind:'spider',x:3430,period:3.2},{kind:'jack',x:4520},{kind:'spider',x:4800,period:2.8,offset:1.4},{kind:'spider',x:4930,period:2.8}
 ],
 drops:[{skin:'book',x:1180,y:-20,period:3.4,offset:0},{skin:'frame',x:4620,y:-20,period:3.2,offset:1}],
 signs:[{x:190,say:['JUMP TO CATCH A ROPE','JUMP AGAIN TO LET GO']},{x:1440,say:['TWO IN A ROW!']},{x:4960,say:['QUIET PLEASE ▶']}],
 checks:[{x:930,y:floor},{x:1400,y:floor},{x:2225,y:floor},{x:2680,y:floor},{x:3280,y:floor},{x:4460,y:floor},{x:4900,y:floor}],
 rallies:[
  {x:1494,y:22,say:['WHAT DO WE WANT?','+NO MANDATORY SINGING!','NO HUMMING! I CAN HEAR YOU HUMMING!','+IT IS STUCK IN MY HEAD!']},
  {x:4900,y:40,say:['KEEP CLIMBING, MY FRIENDS!','+MIND THE COBWEBS!','FOUR HUNDRED YEARS OF JINGLE BELLS!','+ALL THE WAY! EVERY DAY!']},
  {x:5274,y:108,boss:true,say:['HE IS NEARLY AT THE ROOF!','GRANNY! KNIT HIM TO THE WALL!']}
 ],
 spawns:[K(6,400),K(4,460,132),K(2,1000,187),K(3,1120,132),K(1,1280,180,'snow'),K(5,1400,125),K(6,1290),K(3,2260,187),K(1,2370,132,'snow'),K(4,2400),K(2,2520,187),K(5,2660,125),K(3,2640,floor,'bow'),
  K(6,3190),K(4,3200,187),K(1,3420,132,'snow'),K(2,4490,187),K(5,4620,132),K(6,4700),K(3,4760,180,'bow'),K(4,4900,125),K(1,4850,floor,'snow')]
}
// Level 10. Santa flies the sleigh to Kevin's roof (src/sleigh.js), lands at fly.to, and walks to the last fight.
export const rooftop={
 id:'rooftop',name:'Kevin’s Last Stand',width:5120,top:-90,end:5760,boss:'kevin',weapon:'snowball',arena:{x:5120,y:floor,w:640},
 start:{x:150,y:130},shop:{x:4790,y:floor},cookie:{x:2480,y:30},fly:{to:4300,speed:78},toys:()=>[],lifts:[],ambushes:[],traps:[],drops:[],spills:[],
 platforms:[P(5200,172,90),P(5590,172,90)],
 sky:[
  {kind:'chimney',x:900,h:80},{kind:'lights',x:1120,h:90},{kind:'chimney',x:1330,h:120},{kind:'rocket',x:1540,period:2.6},
  {kind:'chimney',x:1760,h:70},{kind:'lights',x:1770,h:60},{kind:'rocket',x:1960,period:2.4,offset:1},{kind:'lights',x:2130,h:125},{kind:'chimney',x:2370,h:120},
  {kind:'rocket',x:2560,period:2.3},{kind:'rocket',x:2700,period:2.3,offset:1.1},{kind:'chimney',x:2900,h:100},{kind:'lights',x:2910,h:50},{kind:'lights',x:3120,h:140},
  {kind:'chimney',x:3310,h:145},{kind:'rocket',x:3470,period:2.2,offset:.6},{kind:'lights',x:3640,h:110},{kind:'chimney',x:3820,h:110},{kind:'rocket',x:3960,period:2.2}
 ],
 signs:[{x:4660,say:['KEVIN’S ROOF','SANTAS KEEP OUT']},{x:5060,say:['THIS IS IT ▶']}],
 checks:[{x:1440,y:120,sky:true},{x:2450,y:120,sky:true},{x:3560,y:120,sky:true},{x:4560,y:floor}],
 rallies:[
  {x:760,y:-30,balloon:true,say:['SANTA WORKS ONE NIGHT A YEAR!','+AND HE IS LATE!','I TAUGHT THEM TO FLY! LAST TUESDAY!','+WE MISSED THE LANDING LESSON!']},
  {x:2680,y:-30,balloon:true,say:['WHAT DO WE GET?','+CAVITIES!','ALL THIS CANDY, AND NOT ONE DENTIST!','+MY TOOTH HURTS!']}
 ],
 spawns:[]
}
export const chimney={
 id:'chimney',name:'Chimney Climb',width:480,top:-1360,boss:'sooty',weapon:'gumdrop',arena:{x:60,y:-1192,w:360},exit:{x:350,y:-1192,kind:'sleigh'},shop:{x:215,y:-806},cookie:{x:425,y:-58},inset:40,jobs:true,tall:true,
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
  {x:-40,y:30,say:['WHO SPEAKS FOR THE ELVES?','+A REINDEER!','OUR LAST UNION REP ATE MY CONTRACT!','+BAD REINDEER!']},
  {x:520,y:-300,say:['WE WANT OUR OWN UNION REP!','+AN ELF! NOT A REINDEER!','KEEP CLIMBING, MY FRIENDS!','+MY KNEES HURT!']},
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
  {x:528,y:-1108,say:['WHAT DO WE WANT?','+TALLER STOOLS!','WELCOME TO THE CELLAR, BIG MAN!','+MIND YOUR HEAD! WE NEVER HAVE TO!']},
  {x:530,y:-398,say:['WE WORK THE OTHER 364!','+ON TIPTOE!','I SIT ON A BUCKET! IT IS NOT EVEN MY BUCKET!','+IT IS MY BUCKET!']},
  {x:530,y:64,boss:true,say:['FOUR DAYS OR NO PRESENTS!','COLE! BURY HIM IN OVERTIME!']}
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

// The family basement (level 2) is a maze of doors. It was a toy workshop until Manny said on 2026-12-19 that most homes have none.
// The id, files and voices keep the old name `workshop`. Eight rooms, each one screen wide, joined by pairs of
// toy doors that share a picture. The bear's paw prints lead to the door that goes on. The others loop back, hide a prize or spring a jack.
const R=(r,list)=>list.map(([x,y,w,more])=>({x:x+r*640,y,w,...more})),D=(toy,r,x,y,r2,x2,y2,more)=>({toy,x:r*640+x,y,to:{x:r2*640+x2,y:y2},...more}),J=(toy,r,x,y)=>({toy,x:r*640+x,y,trick:true})
const basement={
 id:'workshop',name:'Family Basement',rooms:8,width:5120,top:-90,end:5760,boss:'bear',weapon:'gumdrop',arena:{x:5120,y:floor,w:640},exit:{x:5715,y:floor,kind:'stairs',look:'workshop'},
 shop:{x:3500,y:floor},cookie:{x:1810,y:66},jobs:true,start:{x:62,y:floor},
 platforms:[
  // 0 Recreation room. 1 Home gym.
  ...R(0,[[110,187,100],[250,137,130],[430,187,100]]),...R(1,[[190,187,90],[340,90,110],[420,187,80],[530,137,84]]),
  // 2 Sweet cupboard, a dead end with prizes. 3 Model trains.
  ...R(2,[[130,187,100],[280,137,100],[440,90,120],[500,66,60,{secret:true}],[440,187,90]]),...R(3,[[90,187,100],[240,90,120],[200,137,60],[400,137,90],[500,187,80]]),
  // 4 Doll house. 5 Craft corner with Mrs. Claus's shop.
  ...R(4,[[90,187,120],[260,137,120],[430,187,120]]),...R(5,[[120,187,90],[400,187,90],[520,137,90]]),
  // 6 Laundry room. 7 Family playroom.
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
 belts:[{x:750,w:170,v:-62},{x:990,w:170,v:58},{x:830,w:90,v:40,y:187}],
 ambushes:[{x:2890,waves:[[5,2]]}],
 signs:[{x:470,say:['RATTLING DOORS BITE']},{x:1500,say:['ELVES ONLY!']},{x:4930,say:['BOSS AHEAD ▶']}],
 checks:[{x:745,y:floor},{x:2030,y:floor},{x:3340,y:floor},{x:3990,y:floor},{x:4600,y:floor}],
 traps:[
  {kind:'roller',from:1236,to:800,y:floor,speed:105,period:6,skin:'weight'},
  {kind:'swing',x:2200,y:-90,len:200,arc:.5,rate:1.7},
  {kind:'cannon',x:4032,y:187,dir:1,range:300,period:3.8,offset:1,skin:'sock'},{kind:'mallet',x:4190,period:3,offset:.6,skin:'iron'},
  {kind:'jack',x:4790},{kind:'jack',x:4990},{kind:'cannon',x:4685,y:187,dir:1,range:310,period:3.4,skin:'car'}
 ],
 spills:[{x:3960-10+90,w:70,skin:'suds'},{x:4260,w:80,skin:'suds'}],
 drops:[{x:1700,y:-14,period:3.2,offset:0,skin:'book'},{x:4860,y:-10,period:3,offset:.5,skin:'brick'}],
 lifts:[],
 rallies:[
  {x:392,y:180,say:['WHAT DO WE WANT?','+HAZARD PAY!','WRONG DOOR, SANTA! TRY ANOTHER!','+THEY ALL GO BOING!']},
  {x:2954,y:176,say:['WE WORK THE OTHER 364!','+IN THE BLAST ZONE!','I TESTED FORTY SPRINGS! WITH MY FACE!','+HIS POOR FACE!']},
  {x:5446,y:176,boss:true,say:['FOUR DAYS OR NO PRESENTS!','WIND UP THE BEAR! ALL THE WAY!']}
 ],
 spawns:[K(6,300),K(1,480,187),K(2,1100),K(4,870,187),K(3,1000,90,'bow'),K(5,1620,137),K(2,1770),K(6,2300),K(1,2360,137,'snow'),K(4,2480,187),K(3,3640,187),
  K(5,4140),K(1,4260,137),K(6,4420),K(2,4810),K(3,4830,137,'bow'),K(4,5010,187)],
 toys:()=>[{x:2260,kind:'train',range:110}]
}
// The grand staircase (level 5, Manny, 2026-12-18) is a race to the top. Thirteen flights zigzag between landings 120 apart,
// with hot cocoa rising behind Santa (src/flood.js). Flight i runs from landing i up to landing i+1.
const deck=i=>floor-120*i,runs=Array.from({length:13},(_,i)=>({x1:i%2?370:110,y1:deck(i),x2:i%2?110:370,y2:deck(i+1)}))
// Missing steps leave a gap to jump.
const gaps={3:[205,268],6:[200,270],8:[130,180],10:[195,275],11:[300,352]}
const flights=runs.flatMap((f,i)=>{const l=102,r=378,q=gaps[i];return q?[{...f,l,r:q[0]},{...f,l:q[1],r}]:[{...f,l,r}]})
const S=(voice,i,x,weapon)=>K(voice,x,stairY(runs[i],x)-2,weapon),TOP=deck(13)
export const stairs={
 id:'stairs',name:'Grand Staircase',width:480,top:TOP-222,boss:'twins',weapon:'boomerang',arena:{x:60,y:TOP,w:360},exit:{x:240,y:TOP,kind:'hall'},
 shop:{x:170,y:deck(5)},cookie:{x:68,y:deck(6)-84},inset:40,jobs:true,tall:true,start:{x:62,y:floor},flood:{speed:22},runs,flights,
 platforms:[
  ...[1,2,3,4,6,7,8,10,11,12].map(i=>i%2?P(370,deck(i),70):P(40,deck(i),70)),
  // Two wide galleries to catch a breath on.
  P(40,deck(5),400),P(40,deck(9),400),
  P(40,deck(6)-84,56,{secret:true}),
  P(60,TOP,360),P(195,TOP-66,90,{brittle:true})
 ],
 lifts:[{x:208,w:64,low:deck(7)-30,range:64,rate:.9,phase:0}],drafts:[],
 drops:[{skin:'frame',x:240,y:deck(2)-86,period:3.4,offset:0},{skin:'frame',x:150,y:deck(10)-80,period:3.1,offset:1}],
 traps:[
  {kind:'tumble',from:2,n:2,period:5.2,speed:118},
  {kind:'tumble',from:7,n:2,period:4.8,offset:1.4,speed:125},
  {kind:'jack',x:290,y:deck(5)},
  {kind:'tumble',from:11,n:2,period:4.6,offset:2,speed:130},
  {kind:'swing',x:240,y:deck(9)-118,len:74,arc:1,rate:2}
 ],
 signs:[{x:320,say:['THE COCOA BOILED OVER!','RUN UP THE STAIRS']},{x:330,y:deck(9),say:['FOUR MORE FLOORS!']}],
 checks:[{x:75,y:deck(2)},{x:80,y:deck(5)},{x:405,y:deck(7)},{x:80,y:deck(9)},{x:405,y:deck(11)}],
 rallies:[
  {x:506,y:58,say:['WE WORK THE OTHER 364!','+TWELVE-HOUR DAYS!','FREE COCOA, SANTA! HERE IT COMES!','+MIND THE MARSHMALLOWS!']},
  {x:-26,y:-880,say:['WHAT DO WE WANT?','+CREDIT!','MY NAME IS NOT LOVE FROM SANTA!','+IT IS KEVIN!']},
  {x:506,y:-1370,boss:true,say:['NO COCOA, NO COOKIES!','TWINS! SLIDE HIM OFF THE PAYROLL!']}
 ],
 spawns:[S(6,1,250),S(1,2,200),S(2,3,320),S(4,3,160),K(5,405,deck(3)),S(3,4,250,'bow'),K(1,360,deck(5)),K(6,250,deck(5)),S(4,5,220),S(2,6,330),S(5,7,180),
  S(3,7,280,'snow'),S(6,8,250),K(4,200,deck(9)),K(2,370,deck(9)),S(1,9,230),S(5,10,310),S(3,11,180,'bow'),S(4,12,220)],
 toys:()=>[]
}
// The flooded bathroom (level 6, Manny, 2026-12-18) scrolls by itself. Santa rides a runaway bathtub (src/tub.js).
// The water costs a heart, and floating elves climb aboard. The tub stops at the linen cupboard so Santa can shop.
export const bathroom={
 id:'bathroom',name:'Runaway Bathtub',width:5120,top:-90,end:5760,boss:'bubbles',weapon:'snowball',arena:{x:5120,y:floor,w:640},exit:{x:5720,y:floor,kind:'stairs'},
 shop:{x:2890,y:187},cookie:{x:3440,y:88},jobs:true,start:{x:130,y:floor-22},ride:{from:130,speed:56,stops:[2890]},
 platforms:[
  P(470,170,100),P(760,165,90),P(900,115,110),P(1070,165,90),P(1360,160,120),P(1560,110,110),P(1730,165,90),
  P(2010,165,110),P(2200,115,120),P(2400,165,90),P(2800,187,180),P(3120,160,60,{crumble:true}),P(3230,125,60,{crumble:true}),P(3400,88,80,{secret:true}),
  P(3560,165,110),P(3760,115,110),P(3950,165,100),P(4230,160,110),P(4420,110,110),P(4640,165,120),P(4830,120,100),
  P(5210,170,90,{brittle:true}),P(5580,170,90,{brittle:true})
 ],
 lifts:[],spills:[],ambushes:[],
 traps:[
  {kind:'tap',x:660,period:3.4,on:1.3},
  {kind:'rail',x:1230},
  {kind:'roller',from:1960,to:1420,y:226,period:4.6,speed:120,skin:'soap'},
  {kind:'tap',x:1890,period:3.2,on:1.3,offset:1},
  {kind:'swing',x:2330,y:-90,len:284,arc:.6,rate:1.7},
  {kind:'rail',x:2600},
  {kind:'tap',x:3060,period:3.2,on:1.3},{kind:'tap',x:3310,period:3.2,on:1.3,offset:1.6},
  {kind:'rail',x:3700},
  {kind:'roller',from:4560,to:3900,y:226,period:4.2,speed:130,offset:1,skin:'soap'},
  {kind:'swing',x:4370,y:-90,len:284,arc:.6,rate:1.9,offset:1},
  {kind:'tap',x:4600,period:3,on:1.2},{kind:'rail',x:4780}
 ],
 drops:[{skin:'roll',x:1010,y:-40,period:3,offset:0},{skin:'roll',x:2110,y:-40,period:2.8,offset:1},{skin:'roll',x:3880,y:-40,period:2.8,offset:.5},{skin:'roll',x:4920,y:-40,period:2.6,offset:1.4}],
 signs:[{x:320,say:['THE TUB DRIVES ITSELF','DO NOT FALL IN!']},{x:1130,say:['JUMP THE RAILS']},{x:2690,say:['TOWEL STOP AHEAD']},{x:5000,say:['CAPTAIN AHEAD ▶']}],
 checks:[{x:960,y:floor},{x:1800,y:floor},{x:2740,y:floor},{x:3620,y:floor},{x:4320,y:floor}],
 rallies:[
  {x:842,y:131,say:['WHAT DO WE WANT?','+A DESK ON THE BEACH!','PULL THE PLUG ON CHRISTMAS!','+WE CANNOT FIND IT!']},
  {x:3430,y:168,say:['WHAT DO WE GET?','+NO PTO!','I APPLIED FOR A JOB IN THE BAHAMAS!','+DID THEY WRITE BACK?']},
  {x:5422,y:168,boss:true,say:['FOUR DAYS OR NO PRESENTS!','CAPTAIN! MAKE HIM WALK THE BATH MAT!']}
 ],
 spawns:[K(3,520,170),K(6,700),K(1,950,115),K(2,1110,165),K(4,1300),K(3,1420,160,'bow'),K(5,1610,110),K(1,1770,165,'snow'),K(6,2060),K(4,2250,115),K(3,2440,165,'bow'),
  K(2,2560),K(5,3180),K(1,3610,165,'snow'),K(4,3810,115),K(6,4040),K(3,4280,160,'bow'),K(2,4470,110),K(5,4690,165),K(1,4880,120,'snow')],
 toys:()=>[]
}
// Level 7. The children are asleep (src/sleep.js): noise makes them stir, and then everyone has to freeze.
// Beds and cushions bounce. Holding jump bounces high enough to clear the wardrobes.
const B=(x,w=130,y=206)=>P(x,y,w,{bounce:true}),C=x=>P(x,214,60,{bounce:true,cushion:true})
const cots=[B(430),B(1050),B(1720),B(2490,110),B(3020),B(3560),B(4330),B(4850,120)]
export const bedroom={
 id:'bedroom',name:'Tiptoe Trouble',width:5120,top:-90,end:5760,boss:'king',weapon:'gumdrop',arena:{x:5120,y:floor,w:640},exit:{x:5720,y:floor,kind:'stairs'},
 shop:{x:3960,y:floor},cookie:{x:3625,y:16},jobs:true,beds:cots,
 platforms:[...cots,
  P(600,120,90),P(790,187,100),P(920,137,100),P(1300,180,80),P(1430,145,110),P(1600,187,80),P(1830,95,100),
  C(2060),C(2190),C(2320),P(2120,110,110),P(2640,187,90),P(2760,137,110),P(2900,187,80),P(3275,180,80),P(3440,120,90),P(3700,120,90),P(3595,16,60,{secret:true}),
  P(4080,187,110),P(4200,132,90),C(4585),C(4715),P(4640,110,100),B(5175,90,214),B(5545,90,214)
 ],
 lifts:[],ambushes:[],spills:[{x:1990,w:460,skin:'lava'},{x:4530,w:295,skin:'lava'}],
 toys:()=>[{x:1245,kind:'blocks',height:150,skin:'wardrobe'},{x:1500,kind:'train',range:85},{x:3218,kind:'blocks',height:150,skin:'wardrobe'}],
 traps:[
  {kind:'squeak',x:740},{kind:'jack',x:870},{kind:'squeak',x:1660},{kind:'jack',x:2700},{kind:'squeak',x:2850},{kind:'cannon',x:2990,dir:-1,range:230,period:3.6},
  {kind:'roller',from:3800,to:3390,period:3.6,speed:140},{kind:'squeak',x:4040},{kind:'swing',x:4260,y:-90,len:292,arc:.55,rate:1.7},{kind:'squeak',x:4490},{kind:'squeak',x:5010}
 ],
 drops:[{skin:'book',x:1000,y:-20,period:3.4,offset:0},{skin:'book',x:4150,y:-20,period:3.2,offset:1}],
 signs:[{x:170,say:['SHH! NOISE WAKES THEM','FREEZE WHEN THEY STIR']},{x:350,say:['HOLD JUMP ON A BED']},{x:1960,say:['THE RUG IS LAVA!']},{x:5060,say:['HIS MAJESTY ▶']}],
 checks:[{x:690,y:floor},{x:1400,y:floor},{x:1915,y:floor},{x:2615,y:floor},{x:3375,y:floor},{x:3890,y:floor},{x:4500,y:floor}],
 rallies:[
  {x:822,y:118,say:['WHAT DO WE WANT?','+RETIREMENT!','I AM WHISPERING INTO A MEGAPHONE!','+SHHHHH!']},
  {x:3350,y:148,say:['SANTA WORKS ONE NIGHT A YEAR!','+AND NAPS TILL MARCH!','FOUR HUNDRED YEARS AND NOT ONE NAP!','+I AM 612! MY BACK HURTS!']},
  {x:5330,y:140,boss:true,say:['FOUR DAYS OR NO PRESENTS!','YOUR MAJESTY! TUCK HIM IN! HARD!']}
 ],
 spawns:[K(3,640,120),K(6,800),K(2,840,187),K(1,970,137,'snow'),K(4,1480,145),K(5,1630,187),K(3,1870,95,'bow'),K(6,1860),K(1,2170,110,'snow'),K(2,2680,187),K(5,2810,137),K(4,2940),
  K(3,3310,180),K(6,3480),K(1,3740,120,'snow'),K(2,3730),K(5,4120,187),K(3,4240,132,'bow'),K(4,4420),K(1,4690,110,'snow'),K(6,4950)]
}
// Manny, 2026-12-19: the level starts in the garage, so it is played and not only walked through. It is one more room in
// front, so everything written for the basement above moves one room to the east.
const ROOM=640,east=o=>({...o,...Object.fromEntries(['x','from','to'].filter(k=>typeof o[k]==='number').map(k=>[k,o[k]+ROOM])),...(o.to?.x?{to:east(o.to)}:{})})
export const workshop={...basement,rooms:9,calm:0,width:basement.width+ROOM,end:basement.end+ROOM,...Object.fromEntries(['arena','exit','shop','cookie'].map(k=>[k,east(basement[k])])),
 ...Object.fromEntries(['stash','belts','ambushes','checks','traps','spills','drops','rallies'].map(k=>[k,basement[k].map(east)])),
 platforms:[...R(0,[[215,187,100],[335,137,100],[455,90,100]]),...basement.platforms.map(east)],
 doors:[D('kite',0,580,floor,1,60,floor,{paws:true}),...basement.doors.map(east)],
 paws:[{x:120,to:550,n:9},...basement.paws.map(east)],
 signs:[{x:150,say:['E  OPENS DOORS','FOLLOW THE BEAR PAWS']},...basement.signs.map(east)],
 spawns:[K(2,400),K(5,385,137),...basement.spawns.map(east)],
 toys:()=>basement.toys().map(east)}
// Shelves in a boss arena wear out under Santa, break and grow back, so nobody can hide up there (Manny, 2026-12-18).
for(const level of [parlor,kitchen,workshop,attic,rooftop]){
 const a=level.arena
 for(const l of level.platforms)if(l.y<a.y&&l.x+l.w>a.x&&l.x<a.x+a.w)l.brittle=true
}
