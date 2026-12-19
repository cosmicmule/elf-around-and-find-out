// What moves on each painted wall: a few quiet things in every room. Drawn by src/moves.js.
// Positions are view units from the top left of the wall.
// Nothing bends the wall itself any more (Manny, 2026-12-19: it looked like morphing). Whatever moves is cut out first.
// Pieces cut out of the wall. box is the tool's box in pixels of the painting, and arc is where the runners touch the shelf and how round they are.
const cut=(pic,box,more,k=1/3)=>({kind:'cut',pic,box,x:(box[0]+box[2]/2)*k,y:box[1]*k,w:box[2]*k,h:box[3]*k,...more})
const horse=(pic,box,arc,more)=>cut(pic,box,{arc,a:.13,...more}),gear=(pic,box,f,more)=>cut(pic,box,{f,...more}),wheel=(pic,box,a)=>cut(pic,box,{a})
const cog=(pic,box,f,dim)=>({...cut(pic,box,{f,dim,sx:.3125,sy:334/1024},.3125)})
// Hangs from pivot and swings as one stiff piece. soft is a cut-out that bends instead, such as washing on a line.
const hang=(pic,box,pivot,a=.045,f=1,s={})=>({kind:'hang',pic,box,pivot,a,f,...s,x:(box[0]+box[2]/2)*(s.sx||1/3),y:box[1]*(s.sy||1/3),w:box[2]*(s.sx||1/3),h:box[3]*(s.sy||1/3)})
// A row of stiff things on one rail, each with its own hook. The picture is cut by tools/cut-racks.cjs.
const rack=(pic,box,hooks,a=.035,f=1,s=small)=>({...hang(pic,box,hooks[0],a,f,s),kind:'rack',hooks})
const soft=(kind,pic,box,a,f=1,s={})=>({...hang(pic,box,[0,0],a,f,s),kind}),small={sx:.3125,sy:334/1024}
const snow=(...at)=>({kind:'snow',at}),glow=(...at)=>({kind:'glow',at}),steam=(...at)=>({kind:'steam',at}),sparks=(...at)=>({kind:'sparks',at}),stars=(...at)=>({kind:'stars',at,r:6})
// The living room's and the kitchen's walls are 480 wide. These were measured on pictures of another size.
const fit=(list,p,q)=>list.map(m=>m.at?{...m,at:m.at.map(([x,y,w,h])=>h===undefined?[x*p,y*q,w*p]:[x*p,y*q,w*p,h*q])}:m.r?{...m,x:m.x*p,y:m.y*q,r:m.r*p}:{...m,x:m.x*p,y:m.y*q,w:m.w*p,h:m.h*q})
export const workshopMoves=[
 [snow([24,84,24,50],[52,84,26,50],[24,140,24,62],[52,140,26,62])],
 [gear('gear-steam-a',[491,230,222,222],.5),gear('gear-steam-b',[576,445,156,156],-.75),wheel('wheel-steam',[1584,320,110,110],.8)],
 [{...stars([306,96],[330,110],[146,104],[160,116]),r:12,color:'#fff4e0'}],
 [horse('horse-trains',[34,155,176,152],[122,301,106],{rim:54}),{...steam([457,96]),size:3.4,rise:30,drift:26},{...stars([350,68]),r:14,color:'#fff0b0'},{...glow([157,143,12],[214,186,10]),color:'#6affa0'},{...glow([354,143,12],[315,186,10]),color:'#ff5a4a'}],
 [horse('horse-dollhouse',[860,292,148,146],[933,432,96],{a:.1}),glow([320,208,24],[209,108,18],[462,180,18])],
 [horse('horse-quilt',[990,140,188,156],[1084,290,118]),glow([238,140,40]),snow([514,92,26,44],[546,92,28,44],[514,142,26,46],[546,142,28,46])],
 [horse('horse-paint',[62,148,220,150],[172,294,140])],
 [gear('gear-test-a',[39,160,158,158],.6),gear('gear-test-b',[171,209,80,80],-1.3),wheel('wheel-test',[182,602,84,84],.9)],
 [horse('horse-stage',[50,216,176,140],[138,350,118]),{...stars(...[205,222,240,258,276,294,312,330,348,366,384,402,418].map(x=>[x,197])),r:7}]
]
export const bathroomMoves=[
 [glow([36,124,30],[603,124,30]),snow([205,80,48,150],[262,60,116,170],[388,80,48,150])],
 [soft('wave','wash-jumpers',[630,216,786,186],2),soft('wave','wash-boots',[618,414,804,192],2.4),hang('hang-lamp',[831,12,275,181],[967.6,12],.025)],
 [glow([130,112,28],[508,112,28]),{...stars([190,150],[222,170],[257,145],[293,165],[331,160]),r:10,color:'#ffffff'},snow([18,80,28,70],[52,80,34,70],[546,80,34,70],[584,80,34,70])],
 [glow([169,66,26],[469,66,26],[320,150,60],[295,165,30],[345,165,30])],
 [glow([96,130,30],[542,130,30]),snow([130,66,34,130],[168,66,34,130],[226,45,190,110],[440,66,34,130],[478,66,34,130])],
 [],
 [wheel('wheel-pipes-a',[992,163,120,120],1.2),wheel('wheel-pipes-b',[1380,264,112,112],1.2),wheel('wheel-pipes-c',[1008,465,94,94],1.2),glow([105,64,24],[545,64,24],[206,78,24])],
 [glow([200,87,30],[440,87,30],[568,78,16])],
 [wheel('wheel-ship',[1602,294,324,324],.5),glow([72,80,28],[575,80,28]),{...sparks([60,232,50]),color:'#e8f6ff',rise:60}]
]
export const bedroomMoves=[
 [glow([151,62,24],[453,62,24]),hang('hang-moon',[1644,76,150,146],[1724,76]),snow([222,72,36,90],[262,50,84,112],[352,72,50,90])],
 [hang('hang-jupiter',[522,70,136,242],[586,74],.04,.8),hang('hang-earth',[664,94,108,242],[713.6,98],.035,.9),hang('hang-star',[693,48,134,168],[759,48],.05,1.1),hang('hang-saturn',[1168,84,260,232],[1274,88],.035,.75),hang('hang-neptune',[1402,66,106,242],[1452.4,72],.035,.95),hang('hang-pluto',[1484,60,86,138],[1526,64],.05)],
 [{...steam([186,10]),color:'#b9a3e8',size:3.2,drift:-26,rise:12},glow([25,70,26],[614,70,26]),snow([212,90,46,90],[268,70,84,110],[358,90,62,90])],
 [hang('rex-a',[345,156,222,246],[456,400],.03,1),hang('rex-b',[1353,156,222,246],[1464,400],.03,1.1),glow([320,100,60],[172,156,28],[467,156,28]),sparks([320,78,60])],
 [glow([320,201,24])],
 [glow([32,58,26],[606,58,26]),{...glow([240,106,18]),color:'#ff7a3a'}],
 [glow([86,62,24],[618,62,24]),snow([166,82,34,80],[206,56,118,106],[330,82,42,80])],
 [glow([381,114,20])],
 [glow([320,56,26],[66,76,26],[578,76,26]),hang('hang-sun-a',[252,108,126,140],[313,108],.06),hang('hang-sun-b',[1539,108,126,140],[1605,108],.06,.9)]
]
export const atticMoves=[
 [steam([296,198])],
 [steam([256,224])],
 [horse('horse-attic',[738,190,434,434],[952,620,290],{a:.1,f:.75}),hang('hang-shade-a',[267,162,174,207],[353,162],.05),hang('hang-shade-b',[1482,144,174,225],[1568,144],.05,.9)],
 [hang('hang-tin-a',[606,192,120,199],[665,192]),hang('hang-tin-b',[1212,192,109,199],[1265.4,192],.045,.9),glow([476,208,26],[534,192,36],[598,208,26])],
 [gear('gear-clocks',[777,209,302,432],.35,{squash:.69})],
 [horse('horse-hats',[896,274,142,166],[967,434,84])],
 [horse('horse-piano',[124,264,190,212],[219,470,104]),glow([307,148,18],[323,138,20],[341,154,18])],
 [hang('hang-moth-a',[366,234,138,169],[434,234],.05),hang('hang-moth-b',[1419,234,141,169],[1488.4,234],.05,.9)],
 [hang('hang-granny-a',[423,180,138,240],[491,180]),hang('hang-granny-b',[1362,180,137,240],[1429.4,180],.045,.9),soft('sway','hang-banner',[810,116,300,226],2,.8),{...stars([240,150],[300,120],[352,175],[402,140],[280,200],[380,205],[222,180],[430,170]),color:'#dfe6ff'}]
]
// Cut out by tools/cut-racks.cjs as well. Toys and gramophones pivot on the shelf or where their horn begins.
workshopMoves[8].unshift(rack('plane',[1703,388,172,112],[[1780.0,491.2]],0.03,1.3,{}))
bathroomMoves[5].unshift(rack('duck-a',[705,262,126,118],[[770.0,371.8]],0.045,1.1,{}),rack('duck-b',[975,260,112,120],[[1028.8,371.8]],0.045,1.3,{}),rack('duck-c',[840,382,114,130],[[896.2,503.0]],0.045,0.95,{}),rack('duck-d',[75,520,122,136],[[131.2,647.5]],0.045,1.2,{}),rack('duck-e',[1714,370,146,136],[[1793.8,497.5]],0.045,1.05,{}))
bathroomMoves[7].unshift(rack('bells',[900,154,120,86],[[951.5,164.0],[968.0,164.0]],0.09,1.4,{}))
bedroomMoves[4].unshift(rack('star-a',[148,53,71,141],[[183.0,50.0]],0.05,1,{}),rack('star-b',[1703,53,71,141],[[1738.2,50.0]],0.05,0.9,{}),rack('star-c',[242,37,57,74],[[270.0,40.0]],0.07,1.2,{}),rack('star-d',[1623,37,56,74],[[1650.5,40.0]],0.07,1.1,{}))
bedroomMoves[7].unshift(rack('moon-big',[192,20,228,360],[[301.0,25.0]],0.025,0.7,{}),rack('star-e',[435,20,90,172],[[480.0,26.7]],0.035,1,{}),rack('star-f',[1061,20,90,215],[[1106.0,26.7]],0.035,0.85,{}),rack('star-g',[1613,20,90,188],[[1658.0,26.7]],0.035,0.95,{}),rack('star-h',[69,135,90,239],[[114.3,141.7]],0.035,0.8,{}))
atticMoves[0].unshift(rack('horn-a',[120,230,133,164],[[130.7,370.7]],0.03,2,{}))
atticMoves[6].unshift(rack('horn-b',[1346,475,176,193],[[1505.0,646.7]],0.03,2,{}))
export const parlorMoves=[
 [glow([143,108,30],[336,108,30])],
 [snow([187,60,26,48],[217,30,24,78],[245,60,28,48],[187,114,26,60],[217,114,24,60],[245,114,28,60]),glow([155,180,44])],
 [glow([240,280,56]),snow([46,56,66,106],[367,56,66,106])],
 [glow([45,186,24],[337,140,24]),snow([46,30,72,130])],
 [glow([160,120,20],[320,120,20],[67,188,18],[410,188,18]),snow([56,70,46,92],[375,70,46,92])],
 [snow([30,34,110,190],[168,34,140,190],[338,34,110,190])],
 [glow([57,94,30],[427,94,30])],
 [glow([147,96,40],[341,96,40])],
 [glow([140,106,32],[339,106,32])],
 [],
 [glow([199,134,28],[439,134,28]),snow([92,70,76,124],[286,70,76,124])]
].map(l=>fit(l,1,334/320))
parlorMoves[2].push(hang('hang-sock-a',[598,600,122,178],[672,600],.05,1,small),hang('hang-sock-b',[708,600,130,178],[770,600],.05,1.1,small),hang('hang-sock-c',[822,600,116,178],[882,600],.05,.9,small))
parlorMoves[5].push(hang('hang-fern-a',[141,135,291,270],[285.5,135],.045,.8,small),hang('hang-fern-b',[1098,135,291,270],[1242.5,135],.045,.9,small),hang('hang-garden-a',[435,233,136,216],[502,233],.04,1,small),hang('hang-garden-b',[966,233,137,216],[1033.7,233],.04,1.1,small))
parlorMoves[9].push(hang('hang-barracks-a',[154,104,145,166],[225,136],.05,1,small),hang('hang-barracks-b',[1238,104,149,166],[1311,136],.05,.9,small))
parlorMoves[0].unshift(rack('scarves',[53,430,291,301],[[116.7,451.7],[280.7,451.7],[198.3,450.7]],0.022,0.9,small),rack('pendulum',[1384,462,69,211],[[1417.5,460.0]],0.045,1.7,small))
parlorMoves[1].unshift(rack('tassel-a',[507,333,56,129],[[533.0,338.8]],0.05,1,small),rack('tassel-b',[975,333,56,129],[[1001.0,338.8]],0.05,0.9,small))
parlorMoves[3].unshift(rack('horn-c',[1111,438,181,183],[[1278.3,576.0]],0.03,2,small))
parlorMoves[8].unshift(rack('shears-a',[196,598,118,112],[[227.5,608],[280.7,618]],.05,1,small),rack('shears-b',[1224,598,118,112],[[1254.7,618],[1307.7,608]],.05,.9,small))
export const kitchenMoves=[
 [glow([62,58,44])],
 [glow([414,330,34],[68,55,44]),steam([348,214],[425,222]),snow([44,112,80,100])],
 [steam([60,180],[288,232],[316,232]),glow([68,55,44])],
 [glow([299,90,22],[316,96,22],[58,55,40],[582,55,40]),snow([250,38,134,60])],
 [snow([272,46,92,98]),glow([60,56,44],[282,142,24])],
 [{...steam([112,104],[90,108]),size:3.4},glow([498,56,40],[338,160,20])],
 [{...steam([140,88]),size:3.4},glow([200,200,44],[60,56,40],[485,56,40]),snow([220,34,76,56],[358,34,76,56])],
 [steam([186,284]),glow([518-230,150,24],[423,150,22],[62,56,40]),snow([288,54,90,96])],
 [glow([175,232,60],[62,56,40],[424,226,40]),sparks([175,236,60]),{...stars([404,160],[424,160],[446,160],[300,188],[545,188]),r:16}]
].map(l=>fit(l,.75,334/427))
// Pans and hams, each on its own hook. The hooks are measured on the painting. They go first, so steam rises in front.
kitchenMoves[0].unshift(rack('rack-pantry',[608,304,476,242],[[669.0,313.3],[752.0,313.3],[856.7,313.3],[946.7,313.3],[1020.7,313.3]]))
kitchenMoves[1].unshift(rack('rack-range',[786,336,400,172],[[847.7,346.5],[917.9,346.5],[997.7,346.5],[1070.4,346.5],[1140.3,346.5]]))
kitchenMoves[2].unshift(rack('rack-breakfast',[66,280,330,180],[[109.3,293.0],[176.0,293.0],[251.4,293.0],[338.0,293.0]]))
kitchenMoves[3].unshift(rack('rack-scullery',[532,456,490,150],[[577.7,468.7],[626.6,468.7],[688.9,468.7],[753.7,468.7],[805.2,468.7],[851.3,468.7],[947.0,468.7]]))
kitchenMoves[4].unshift(rack('rack-hams',[990,82,384,236],[[1056.4,95.6],[1150.3,95.6],[1238.9,95.6],[1329.7,103.9]],.03,.8))
kitchenMoves[7].unshift(rack('rack-cups',[180,396,280,80],[[245.0,407.0],[306.8,407.0],[368.0,407.0],[428.8,407.0]],.05,1.1))
kitchenMoves[8].unshift(rack('rack-paddles',[76,380,118,160],[[107.0,396.2],[161.0,396.2]],.04,.9))
kitchenMoves[1].push(hang('hang-mesh-a',[698,307,89,146],[741.4,307],.045,1,small),hang('hang-mesh-b',[1210,307,102,146],[1260,307],.045,.9,small))
kitchenMoves[5].push(cog('gear-cocoa',[204,92,122,122],.7,.14),cog('gear-cocoa-top',[200,50,64,64],-1.5,.1))
kitchenMoves[6].push(cog('gear-cookies-a',[292,296,80,80],.9,.22),cog('gear-cookies-b',[261,345,68,68],-1.1,.24))
// The staircase is one tall picture, 80 wider on the left than the floor, from its top at -1538 down to the hall.
const at=(list,dy)=>list.map(m=>m.at?{...m,at:m.at.map(([x,y,...r])=>[x,y+dy,...r])}:{...m,y:m.y+dy})
export const stairsMoves=[
 ...at([{...stars([170,60],[200,90],[232,40],[262,70],[300,50],[345,85],[372,55],[410,75],[448,62],[470,95]),color:'#cfe0ff',dim:'#0a0a46'},glow([216,54,26])],0),
 ...at([{...stars([435,158]),r:24}],272),
 ...at([snow([292,112,58,116])],1502)
]
export const cellarMoves=[rack('bulb',[520,576,60,252],[[550,578]],.04,.8,{sx:.5,sy:.5}),
 ...[['#6aff5a',[101,38],[162,96],[398,58],[208,90]],['#ff5a4a',[117,47],[244,48],[426,42],[314,78]],['#ffa83a',[139,47],[184,98],[270,68],[298,102],[345,78]],['#6aa0ff',[194,64],[206,93],[375,70]]].map(([color,...l])=>({kind:'stars',at:l,r:13,color,size:3}))]
stairsMoves.push(rack('kids-coats',[394,4993,371,167],[[441.2,5005.5],[511.2,5005.5],[580.8,5005.5],[650.0,5005.5],[720.2,5005.5]],0.04,1,{}))
// Over the rooftops: stars in the far sky, and where the chimney stands on each of the four painted roofs.
export const skyStars=[[332,106],[378,8],[468,25],[90,125],[70,30],[258,20],[420,60],[610,40],[180,60],[300,70],[230,110],[560,130],[640,80],[700,30],[740,110]]
export const roofChimneys=[38,190,83,148]
