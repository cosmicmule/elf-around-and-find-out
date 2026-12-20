// Every line still waiting for a voice, with who says it. `node tools/voice-script.mjs` prints the count and the credits.
// Nothing is recorded by this file. Words in [brackets] are acting notes for Eleven v3, and they cost credits like any letter.
import {defiance} from '../src/defiance.js'
import {gloats} from '../src/gloats.js'
import {levelLines} from '../src/level-lines.js'
import * as levels from '../src/levels.js'
import {kevinLine} from '../src/elf-lines.js'
// Scene, speaker, words. Kevin tells the story. `have` lines are recorded already.
export const intro=[
 ['pole','kevin','The North Pole. Christmas Eve. Day three hundred and sixty-four without a break.'],
 ['pole','kevin','No weekends. No windows in the workshop. One bathroom.'],
 ['straw','kevin','And what do we get for it? One mug of cocoa...'],
 ['straw','kevin','[deadpan] With one. Single. Marshmallow.'],
 ['straw','kevin',"[quietly furious] That's it. Where's my megaphone?"],
 ['walkout','kevin','Santa works one night a year!','have'],
 ['walkout','kevin','We work the other 364!','have'],
 ['walkout','kevin','Read him the list!'],
 ['walkout','pip','A four-day work week!'],
 ['walkout','holly','Real cocoa! With real marshmallows!'],
 ['walkout','squeaks','Stools we can actually see over!'],
 ['walkout','barry','Hazard pay! The jack-in-the-box bit me!'],
 ['walkout','ivy','Twelve-hour work days! Not twenty-four!'],
 ['walkout','pip','PTO! Paid time off!'],
 ['walkout','barry','Retirement at four hundred!'],
 ['walkout','noel','No mandatory singing!'],
 ['walkout','squeaks','An elf union rep!'],
 ['walkout','kevin','And dental! Ten demands! Who is with me?'],
 ['walkout','crew','STRIKE! STRIKE! STRIKE!'],
 ['stow','santa','[humming] Hm hm hmm. This sack feels heavier every year.'],
 ['stow','kevin','[whispering] Nobody in here but us presents.'],
 ['roof','santa','Get back here, you bad elves!'],
 ['roof','crew','Geronimooo!'],
 ['sleep','kevin','[whispering] Shh. The children are fast asleep.'],
 ['sleep','kevin','[whispering] And there is not one present under the tree. Oops.'],
 ['lights','kevin','Lights out, everybody!'],
 ['lights','crew','[giggling] Hee hee hee hee!'],
 ['home','santa',"All right, you little troublemakers. Santa's home!",'have'],
 ['fall','santa','Ho ho... whoooooa!'],
 ['fall','santa','[groaning] Ow. Who moved the fireplace?']
]
// start, demand, two or three taunting jokes, dizzy. Then, from src/defiance.js, in the sack and tied up.
export const bosses={
 cole:{name:'Coal Cole',voice:'Harry, rough and gravelly',lines:['Who let the big fella into my cellar?','Stools! Tall enough to reach the workbench!','You know who gets coal? You do! Right in the beard!','I have seen snowmen with better footwork!','Is that your belly, or did you bring a friend?','[dizzy] Which way is up?']},
 bear:{name:'The Wind-Up Bear',voice:'Chris, pitched up like a toy',lines:['Hello! I am your friend! Prepare to be hugged!','Hazard pay! For the jack-in-the-boxes!','I run on one key! You run on forty cookies!','Ages three and up! You look a bit old for this!','Pull my string! I dare you!','[slowing down] Need... winding... up...']},
 ned:{name:'Nutcracker Ned',voice:'Daniel, very grand and British',lines:['Halt! Nobody wrinkles my carpet!','A four-day work week! With Christmas Eve off!','I crack nuts for a living, and you look like a big one!','Stand up straight! Oh. You are standing.','I have seen puddings with more muscle!','[mumbling] My jaw! I cannot feel my jaw!']},
 crumble:{name:'Chef Crumble',voice:'Adam, shouting across a kitchen',lines:['You are late! And you are the main course!','Unlimited cocoa! With real marshmallows!','You call that a belly? I have baked bigger muffins!','Two thousand cookies a night, and never one thank-you note!','This Santa is overdone and underdressed!','[dizzy] I think I burned something. Me.']},
 twins:{name:'The Banister Twins',voice:'Liam, pitched up, one a little higher',lines:["I'm Left! And I'm Right! And you're wrong!",'Twelve-hour work days! Not twenty-four!','You check your list twice? We cheat twice!','Take the stairs, Santa! You could use them!','Race you down! Loser does your laundry!','[dizzy] Why are there four of us?']},
 bubbles:{name:'Captain Bubbles',voice:'Charlie, a cheerful Australian sailor',lines:['Ahoy! No shoes, no beards, no service!','PTO! Paid time off! In the Bahamas!','I have scrubbed pots cleaner than your boots!','Careful getting in! You will empty the tub!','Your beard has more soap in it than sense!','[dizzy] I have water in both my ears!']},
 king:{name:'The Pillow King',voice:'Bill, old and sleepy',lines:['[yawning] Who dares wake the king?','Retirement at four hundred! I am three ninety-nine!','You work one night a year, and you look this tired?','I have been hit by softer pillows. And harder Santas!','I would fight you standing up, but why?','[sleepily] Five more minutes, Mother.']},
 granny:{name:'Granny Cobweb',voice:'Alice, pitched down and creaky',lines:['Wipe your feet, young man!','No mandatory singing!','I have knitted scarves scarier than you!','Ho ho ho? Speak properly, dear!','That suit again? You wore it last year!','[tangled] Drat! I have dropped a stitch!']},
 sooty:{name:'Sooty',voice:'Roger, low and smoky',lines:['[whispering] Psst. You are blocking my chimney.','An elf union rep! Not a reindeer!','You call that a chimney? I call it your belt size!','I put the soot in your suit!','Every year you get stuck. Every year, I take pictures!','[coughing] Achoo! That one was me.']},
 kevin:{name:'Kevin, extra lines for the last fight',voice:'the same Kevin',lines:['Nice landing! Did the reindeer file a complaint?','I read your naughty list. I am on it twice! I framed it!','Is that beard real, or is it a hostage?','I would look down on you, but look at me!','Watch this one! I borrowed it from Granny!','My sleigh now! Beep beep!']}
}
for(const [k,{bag,tied}] of Object.entries(defiance))bosses[k].lines.push(bag,tied)
export const yells=['NOOOOO!','Help me!','Stay the course!']
const all=Object.values(levels).filter(l=>l?.rallies).flatMap(l=>l.rallies).flatMap(r=>r.say)
// Voices that are recorded apart. Pip, Squeaks and Barry are made from Kevin's actor for free.
const names=/\b(santa|christmas|bahamas|kevin|march|tuesday|i)\b/g
const tell=s=>s.toLowerCase().replace(/(^|[.!?] )([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(names,w=>w[0].toUpperCase()+w.slice(1))
export const replies=[...new Set(all.filter(s=>s[0]==='+').map(s=>tell(s.slice(1))))]
export const chants=[...new Set(all.filter(s=>s[0]!=='+'&&kevinLine(s)<0).map(tell))]
// Holly, Ivy and Noel's own lines: who, words.
const girlLines=l=>Object.entries(l.girls||{}).flatMap(([who,o])=>Object.values(o).map(text=>[who,text]))
const rooms=Object.values(levelLines)
export const elfRooms=rooms.flatMap(r=>[...r.taunt,...r.capture,...r.rescue,...r.swarm,...Object.values(r.more||{}).flat(),...girlLines(r).map(l=>l[1])])
export const santaRooms=rooms.flatMap(r=>[r.santa.start,...r.santa.bag,r.santa.win].filter(Boolean))
const size=a=>a.reduce((n,s)=>n+s.length,0)
export const parts=[
 ['Intro',intro.filter(l=>!l[3]).map(l=>l[2])],
 ['Bosses',Object.values(bosses).flatMap(b=>b.lines)],
 ['Elves, room by room',elfRooms],['Santa, room by room',santaRooms],['Kevin’s new chants',chants],['The crew’s answers to Kevin',replies],
 ['Panic yells, in four voices',[...yells,...yells,...yells,...yells]]
]
if(process.argv[1]?.endsWith('voice-script.mjs')){
 for(const [name,list] of parts)console.log(name,list.length,'lines',size(list),'credits')
 console.log('TOTAL',parts.reduce((n,p)=>n+p[1].length,0),'lines',parts.reduce((n,p)=>n+size(p[1]),0),'credits')
}
// How Santa says his room lines (start, two while bagging, the win). Manny wants him angry and fed up, and quiet near the sleeping children.
const santaMood={cellar:['exasperated','angry','shouting','exasperated'],workshop:['exasperated','angry','angry','exasperated'],parlor:['shouting','exasperated','angry','smug'],
 kitchen:['exasperated','angry','exasperated','smug'],stairs:['exasperated','angry','angry','exasperated'],bathroom:['exasperated','angry','angry','smug'],
 bedroom:['whispering','whispering','whispering','whispering'],attic:['exasperated','angry','angry','smug'],chimney:['exasperated','angry','exasperated','smug'],rooftop:['shouting','angry','angry']}
// What one recording session covers: `jobs('intro','cellar')`. Ids are the file names under assets/audio/lines/.
const bossOf={cellar:'cole',workshop:'bear',parlor:'ned',kitchen:'crumble',stairs:'twins',bathroom:'bubbles',bedroom:'king',attic:'granny',chimney:'sooty',rooftop:'kevin'}
export function jobs(...wanted){
 return wanted.flatMap(id=>{
  if(id==='gloats')return gloats.map((text,i)=>({id:'gloats/kevin'+i,who:'kevin',text}))
  if(id==='yells')return yells.map((text,i)=>({id:'yells/crew'+i,who:'crew',text}))
  if(id==='intro')return intro.filter(l=>!l[3]).map(([,who,text],i)=>({id:'intro/'+i,who,text}))
  const l=levelLines[id],said=[...new Set(levels[id].rallies.flatMap(r=>r.say))],list=(part,who,a)=>a.map((text,i)=>({id:id+'/'+part+i,who,text}))
  return [...list('boss',bossOf[id],bosses[bossOf[id]].lines),...list('elf','elf',[...l.taunt,...l.capture,...l.rescue,...l.swarm,...Object.values(l.more||{}).flat()]),...girlLines(l).map(([who,text])=>({id:id+'/'+who+0,who,text})),
   // Remarks about each basement room. Not approved yet.
   ...list('quip','elf',(l.rooms||[]).flat()),
   ...list('santa','santa',[l.santa.start,...l.santa.bag,l.santa.win].filter(Boolean).map((text,i)=>`[${santaMood[id][i]}] ${text}`)),
   ...list('kevin','kevin',said.filter(s=>s[0]!=='+'&&kevinLine(s)<0).map(tell)),...list('crew','crew',said.filter(s=>s[0]==='+').map(s=>tell(s.slice(1))))]
 })
}
