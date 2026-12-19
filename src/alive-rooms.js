// What moves on each painted wall: a few quiet things in every room. Drawn by src/moves.js.
// Positions are view units from the top left of the wall. For swaying things x is the middle and y the top they hang from.
const sway=(x,y,w,h,a=2.4,f=1)=>({kind:'sway',x,y,w,h,a,f}),wave=(x,y,w,h,a=1.8,f=1)=>({kind:'wave',x,y,w,h,a,f})
// For standing things y is the floor they stand on.
const rock=(x,y,w,h,a=3,f=1.2)=>({kind:'rock',x,y:y-h,w,h,a,f}),jig=(x,y,w,h,a=2,f=2)=>({kind:'jig',x,y:y-h,w,h,a,f})
const spin=(x,y,r,f=.6)=>({kind:'spin',x,y,r,f}),turn=(x,y,r,a=.5)=>({kind:'spin',x,y,r,a})
// Pieces cut out of the wall. box is the tool's box in pixels of the painting, and arc is where the runners touch the shelf and how round they are.
const cut=(pic,box,more,k=1/3)=>({kind:'cut',pic,box,x:(box[0]+box[2]/2)*k,y:box[1]*k,w:box[2]*k,h:box[3]*k,...more})
const horse=(pic,box,arc,more)=>cut(pic,box,{arc,a:.13,...more}),gear=(pic,box,f,more)=>cut(pic,box,{f,...more}),wheel=(pic,box,a)=>cut(pic,box,{a})
const cog=(pic,box,f,dim)=>({...cut(pic,box,{f,dim,sx:.3125,sy:334/1024},.3125)})
// Hangs from pivot and swings as one stiff piece. soft is a cut-out that bends instead, such as washing on a line.
const hang=(pic,box,pivot,a=.045,f=1,s={})=>({kind:'hang',pic,box,pivot,a,f,...s,x:(box[0]+box[2]/2)*(s.sx||1/3),y:box[1]*(s.sy||1/3),w:box[2]*(s.sx||1/3),h:box[3]*(s.sy||1/3)})
const soft=(kind,pic,box,a,f=1,s={})=>({...hang(pic,box,[0,0],a,f,s),kind}),small={sx:.3125,sy:334/1024}
const snow=(...at)=>({kind:'snow',at}),glow=(...at)=>({kind:'glow',at}),steam=(...at)=>({kind:'steam',at}),sparks=(...at)=>({kind:'sparks',at}),stars=(...at)=>({kind:'stars',at,r:6})
// The living room's and the kitchen's walls are 480 wide. These were measured on pictures of another size.
const fit=(list,p,q)=>list.map(m=>m.at?{...m,at:m.at.map(([x,y,w,h])=>h===undefined?[x*p,y*q,w*p]:[x*p,y*q,w*p,h*q])}:m.r?{...m,x:m.x*p,y:m.y*q,r:m.r*p}:{...m,x:m.x*p,y:m.y*q,w:m.w*p,h:m.h*q})
export const workshopMoves=[
 [snow([24,84,24,50],[52,84,26,50],[24,140,24,62],[52,140,26,62]),rock(96,96,44,62,2)],
 [gear('gear-steam-a',[491,230,222,222],.5),gear('gear-steam-b',[576,445,156,156],-.75),wheel('wheel-steam',[1584,320,110,110],.8)],
 [jig(317,121,48,56,2,2.4),sway(140,42,42,44,1.8),sway(497,42,42,44,1.8),jig(152,121,36,44,1.6,2.1)],
 [horse('horse-trains',[34,155,176,152],[122,301,106],{rim:54}),{...steam([457,96]),size:3.4,rise:30,drift:26},{...stars([350,68]),r:14,color:'#fff0b0'},{...glow([157,143,12],[214,186,10]),color:'#6affa0'},{...glow([354,143,12],[315,186,10]),color:'#ff5a4a'}],
 [horse('horse-dollhouse',[860,292,148,146],[933,432,96],{a:.1}),glow([320,208,24],[209,108,18],[462,180,18]),sway(96,50,44,50,1.8),sway(545,50,44,50,1.8)],
 [sway(101,62,156,158,2,.7),horse('horse-quilt',[990,140,188,156],[1084,290,118]),glow([238,140,40]),snow([514,92,26,44],[546,92,28,44],[514,142,26,46],[546,142,28,46])],
 [horse('horse-paint',[62,148,220,150],[172,294,140]),jig(580,192,64,44,2,1.6),jig(62,172,34,34,1.6,2.4)],
 [gear('gear-test-a',[39,160,158,158],.6),gear('gear-test-b',[171,209,80,80],-1.3),jig(487,158,40,84,3,2.2),wheel('wheel-test',[182,602,84,84],.9)],
 [horse('horse-stage',[50,216,176,140],[138,350,118]),jig(598,162,64,44,2,1.6),{...stars(...[205,222,240,258,276,294,312,330,348,366,384,402,418].map(x=>[x,197])),r:7},sway(170,60,38,160,1.6,.7),sway(458,60,38,160,1.6,.7)]
]
export const bathroomMoves=[
 [glow([36,124,30],[603,124,30]),snow([205,80,48,150],[262,60,116,170],[388,80,48,150])],
 [soft('wave','wash-jumpers',[630,216,786,186],2),soft('wave','wash-boots',[618,414,804,192],2.4),spin(122,189,20,1.6),hang('hang-lamp',[831,12,275,181],[967.6,12],.025)],
 [glow([130,112,28],[508,112,28]),{...stars([190,150],[222,170],[257,145],[293,165],[331,160]),r:10,color:'#ffffff'},snow([18,80,28,70],[52,80,34,70],[546,80,34,70],[584,80,34,70])],
 [glow([169,66,26],[469,66,26],[320,150,60],[295,165,30],[345,165,30])],
 [glow([96,130,30],[542,130,30]),snow([130,66,34,130],[168,66,34,130],[226,45,190,110],[440,66,34,130],[478,66,34,130])],
 [jig(258,122,46,38,2.4,2),jig(338,122,46,38,2.4,2.3),jig(298,170,46,38,2.4,1.8),jig(46,214,50,44,2.4,2.2),jig(594,170,46,40,2.4,1.9)],
 [wheel('wheel-pipes-a',[992,163,120,120],1.2),wheel('wheel-pipes-b',[1380,264,112,112],1.2),wheel('wheel-pipes-c',[1008,465,94,94],1.2),glow([105,64,24],[545,64,24],[206,78,24])],
 [sway(320,16,216,140,1.8,.7),glow([200,87,30],[440,87,30],[568,78,16]),sway(594,34,28,30,1.4)],
 [wheel('wheel-ship',[1602,294,324,324],.5),glow([72,80,28],[575,80,28]),{...sparks([60,232,50]),color:'#e8f6ff',rise:60}]
]
export const bedroomMoves=[
 [glow([151,62,24],[453,62,24]),hang('hang-moon',[1644,76,150,146],[1724,76]),snow([222,72,36,90],[262,50,84,112],[352,72,50,90])],
 [hang('hang-jupiter',[522,70,136,242],[586,74],.04,.8),hang('hang-earth',[664,94,108,242],[713.6,98],.035,.9),hang('hang-star',[693,48,134,168],[759,48],.05,1.1),hang('hang-saturn',[1168,84,260,232],[1274,88],.035,.75),hang('hang-neptune',[1402,66,106,242],[1452.4,72],.035,.95),hang('hang-pluto',[1484,60,86,138],[1526,64],.05)],
 [{...steam([186,10]),color:'#b9a3e8',size:3.2,drift:-26,rise:12},glow([25,70,26],[614,70,26]),jig(206,48,60,34,1.4,3),snow([212,90,46,90],[268,70,84,110],[358,90,62,90])],
 [soft('rock','rex-a',[345,156,222,246],3.4),soft('rock','rex-b',[1353,156,222,246],3.4),glow([320,100,60],[172,156,28],[467,156,28]),sparks([320,78,60])],
 [sway(60,4,36,70),sway(580,4,36,70),sway(92,4,28,38,2),sway(548,4,28,38,2),glow([320,201,24])],
 [jig(462,196,150,160,2.2,.7),glow([32,58,26],[606,58,26]),{...glow([240,106,18]),color:'#ff7a3a'}],
 [jig(546,216,92,92,2,.8),glow([86,62,24],[618,62,24]),snow([166,82,34,80],[206,56,118,106],[330,82,42,80])],
 [sway(101,2,104,140,3,.6),sway(160,0,38,76),sway(368,0,38,84),sway(551,0,38,74),sway(38,40,34,90),glow([381,114,20])],
 [glow([320,56,26],[66,76,26],[578,76,26]),hang('hang-sun-a',[252,108,126,140],[313,108],.06),hang('hang-sun-b',[1539,108,126,140],[1605,108],.06,.9)]
]
export const atticMoves=[
 [jig(60,132,60,60,2.4,2.4),rock(418,245,60,80),wave(210,182,112,128,2,.7),steam([296,198])],
 [steam([256,224]),jig(400,212,50,84,1.4,1.2)],
 [horse('horse-attic',[738,190,434,434],[952,620,290],{a:.1,f:.75}),hang('hang-shade-a',[267,162,174,207],[353,162],.05),hang('hang-shade-b',[1482,144,174,225],[1568,144],.05,.9),jig(594,178,60,48,2,1.6)],
 [hang('hang-tin-a',[606,192,120,199],[665,192]),hang('hang-tin-b',[1212,192,109,199],[1265.4,192],.045,.9),jig(165,226,130,150,2.2,.8),glow([476,208,26],[534,192,36],[598,208,26])],
 [gear('gear-clocks',[777,209,302,432],.35,{squash:.69}),sway(205,130,18,90,1.8,1.4),jig(145,226,56,74,2.2,2.4)],
 [horse('horse-hats',[896,274,142,166],[967,434,84]),sway(596,162,66,150,2,.7),sway(490,172,60,140,1.6,.8)],
 [horse('horse-piano',[124,264,190,212],[219,470,104]),jig(478,222,62,96,2.4,2.4),glow([307,148,18],[323,138,20],[341,154,18])],
 [spin(60,177,48,.7),hang('hang-moth-a',[366,234,138,169],[434,234],.05),hang('hang-moth-b',[1419,234,141,169],[1488.4,234],.05,.9)],
 [hang('hang-granny-a',[423,180,138,240],[491,180]),hang('hang-granny-b',[1362,180,137,240],[1429.4,180],.045,.9),soft('sway','hang-banner',[810,116,300,226],2,.8),{...stars([240,150],[300,120],[352,175],[402,140],[280,200],[380,205],[222,180],[430,170]),color:'#dfe6ff'}]
]
const P=480/480,Q=334/320
export const parlorMoves=[
 [wave(62,134,92,96,1.8,.8),sway(445,150,24,66,3.4,1.6),glow([143,108,30],[336,108,30])],
 [snow([187,60,26,48],[217,30,24,78],[245,60,28,48],[187,114,26,60],[217,114,24,60],[245,114,28,60]),glow([155,180,44]),sway(162,92,26,56,1.8),sway(313,92,26,56,1.8)],
 [glow([240,280,56]),snow([46,56,66,106],[367,56,66,106])],
 [spin(388,80,15,1.3),spin(342,95,10,1.6),spin(434,95,10,-1.6),jig(378,200,70,74,2.6,2.6),glow([45,186,24],[337,140,24]),snow([46,30,72,130])],
 [sway(240,4,126,86,2,.7),glow([160,120,20],[320,120,20],[67,188,18],[410,188,18]),snow([56,70,46,92],[375,70,46,92])],
 [snow([30,34,110,190],[168,34,140,190],[338,34,110,190])],
 [sway(128,46,90,118,1.6,.7),glow([57,94,30],[427,94,30])],
 [wave(240,20,420,38,1.6),glow([147,96,40],[341,96,40]),sway(75,146,44,42,1.6)],
 [glow([140,106,32],[339,106,32])],
 [wave(236,20,300,42,1.8),wave(75,90,80,38,1.6)],
 [glow([199,134,28],[439,134,28]),snow([92,70,76,124],[286,70,76,124])]
].map(l=>fit(l,P,Q))
parlorMoves[2].push(hang('hang-sock-a',[598,600,122,178],[672,600],.05,1,small),hang('hang-sock-b',[708,600,130,178],[770,600],.05,1.1,small),hang('hang-sock-c',[822,600,116,178],[882,600],.05,.9,small))
parlorMoves[5].push(hang('hang-fern-a',[141,135,291,270],[285.5,135],.045,.8,small),hang('hang-fern-b',[1098,135,291,270],[1242.5,135],.045,.9,small),hang('hang-garden-a',[435,233,136,216],[502,233],.04,1,small),hang('hang-garden-b',[966,233,137,216],[1033.7,233],.04,1.1,small))
parlorMoves[8].push(soft('sway','hang-shears-a',[178,602,150,124],2,1,small),soft('sway','hang-shears-b',[1206,602,150,124],2,.9,small))
parlorMoves[9].push(hang('hang-barracks-a',[154,104,145,166],[225,136],.05,1,small),hang('hang-barracks-b',[1238,104,149,166],[1311,136],.05,.9,small))
export const kitchenMoves=[
 [sway(464,318,58,74,1.8),glow([62,58,44])],
 [glow([414,330,34],[68,55,44]),steam([348,214],[425,222]),snow([44,112,80,100])],
 [steam([60,180],[288,232],[316,232]),sway(464,318,58,74,1.8),glow([68,55,44])],
 [sway(274,288,42,60,1.6),glow([299,90,22],[316,96,22],[58,55,40],[582,55,40]),snow([250,38,134,60])],
 [snow([272,46,92,98]),sway(462,318,54,78,1.8),glow([60,56,44],[282,142,24])],
 [{...steam([112,104],[90,108]),size:3.4},sway(464,326,58,70,1.8),glow([498,56,40],[338,160,20])],
 [{...steam([140,88]),size:3.4},jig(329,184,40,60,3,2.4),jig(372,184,40,60,3,2.7),glow([200,200,44],[60,56,40],[485,56,40]),snow([220,34,76,56],[358,34,76,56])],
 [wave(155,164,140,38,1.8),steam([186,284]),glow([518-230,150,24],[423,150,22],[62,56,40]),snow([288,54,90,96])],
 [glow([175,232,60],[62,56,40],[424,226,40]),sparks([175,236,60]),sway(55,158,66,66,2),{...stars([404,160],[424,160],[446,160],[300,188],[545,188]),r:16}]
].map(l=>fit(l,.75,334/427))
kitchenMoves[0].push(soft('wave','pans-a',[616,291,458,196],2,1,small))
kitchenMoves[1].push(hang('hang-mesh-a',[698,307,89,146],[741.4,307],.045,1,small),hang('hang-mesh-b',[1210,307,102,146],[1260,307],.045,.9,small))
kitchenMoves[2].push(soft('wave','pans-b',[92,264,320,184],2,1,small))
kitchenMoves[3].push(soft('wave','pans-c',[528,435,493,152],1.8,1,small))
kitchenMoves[4].push(soft('wave','hams',[972,52,416,254],2,.8,small))
kitchenMoves[5].push(cog('gear-cocoa',[204,92,122,122],.7,.14),cog('gear-cocoa-top',[200,50,64,64],-1.5,.1))
kitchenMoves[6].push(cog('gear-cookies-a',[292,296,80,80],.9,.22),cog('gear-cookies-b',[261,345,68,68],-1.1,.24))
// The staircase is one tall picture, 80 wider on the left than the floor, from its top at -1538 down to the hall.
const at=(list,dy)=>list.map(m=>m.at?{...m,at:m.at.map(([x,y,...r])=>[x,y+dy,...r])}:{...m,y:m.y+dy})
export const stairsMoves=[
 ...at([{...stars([170,60],[200,90],[232,40],[262,70],[300,50],[345,85],[372,55],[410,75],[448,62],[470,95]),color:'#cfe0ff',dim:'#0a0a46'},glow([216,54,26])],0),
 ...at([sway(318,104,56,90,2.2),sway(292,186,52,84,2.2,.9),sway(343,184,54,88,2.2,1.1),{...stars([435,158]),r:24}],272),
 ...at([sway(153,196,22,112,3.4,1.5),sway(242,90,90,176,1.4,.6)],722),
 ...at([sway(447,46,106,160,2.6,.8),sway(320,36,116,168,1.2,.6)],1202),
 ...at([sway(193,74,70,96,1.8,.8),sway(448,74,70,96,1.8,.9),sway(320,26,110,70,2,.8),wave(193,166,130,56,1.8),wave(446,166,130,56,1.8),snow([292,112,58,116]),sway(262,40,24,64,1.8),sway(378,40,24,64,1.8)],1502)
]
export const cellarMoves=[sway(274,292,36,130,4,.8),
 ...[['#6aff5a',[101,38],[162,96],[398,58],[208,90]],['#ff5a4a',[117,47],[244,48],[426,42],[314,78]],['#ffa83a',[139,47],[184,98],[270,68],[298,102],[345,78]],['#6aa0ff',[194,64],[206,93],[375,70]]].map(([color,...l])=>({kind:'stars',at:l,r:13,color,size:3}))]
// The chimney, from its top at -1360, also 80 wider on the left.
export const chimneyMoves=[
 ...at([sway(122,24,34,46),sway(518,24,34,46),sway(122,262,34,46),sway(518,262,34,46),wave(318,192,140,38,1.8)],596),
 ...at([wave(332,32,262,34,1.8),wave(320,240,434,34,1.8)],894),
 ...at([sway(182,154,32,44),sway(461,158,32,44),sway(122,204,34,46),sway(518,204,34,46)],1192)
]
// Over the rooftops: stars in the far sky, and where the chimney stands on each of the four painted roofs.
export const skyStars=[[332,106],[378,8],[468,25],[90,125],[70,30],[258,20],[420,60],[610,40],[180,60],[300,70],[230,110],[560,130],[640,80],[700,30],[740,110]]
export const roofChimneys=[38,190,83,148]
