// What the elves and Santa say in one room only. Kevin's lines for each room are in `rallies` in src/levels.js.
// `more` holds the boys' later lines, kept apart because recordings are numbered in order. `girls` are for Holly, Ivy or Noel alone.
// Every elf line except `rooms` is recorded. Santa's are recorded only for the cellar. A changed line falls silent until it is recorded again, which costs credits, so ask Manny first. Keep lines under 45 letters.
export const levelLines={
 cellar:{
  taunt:["Who's there? I can't see over the coal!","Watch your step! Nobody else did!"],
  capture:["I've got coal in my ears!","It's darker in here than out there!","At last! Somewhere I can reach!"],
  rescue:["Hold on! I need a box to stand on!"],swarm:["Everybody on his shoulders!"],
  santa:{start:"Well, that's one way down a chimney.",bag:["Coal for you, and you for the sack!","Lights out, little miner!"],win:"Cole's in the sack. I need a bath."}},
 workshop:{
  taunt:["Pick a door! Any door! Not that one!","That one's the laundry! Mind the socks!"],
  capture:["Some assembly required!","I'm not for children under three!","I was on the treadmill! Nearly a minute!"],
  rescue:["Righty tighty, lefty... which one's lefty?"],swarm:["Game over, big guy! Get him!"],
  more:{taunt:["My high score is higher than you!"],capture:["This counts as hazard pay, right?"],swarm:["Multiplayer mode! Everybody in!"]},
  girls:{holly:{taunt:"Wrong door! Also, wrong basement!"},ivy:{rescue:"Hang on! I know a shortcut. I think!"},noel:{capture:"I only came down for the snacks!"}},
  santa:{start:"Who puts this many doors in a basement?",bag:["Back in the box, you little boing!","In you go, with the odd socks!"],win:"That bear is off the toy list."},
  // Said by one elf when Santa walks into each room. Bubbles only, until they are recorded.
  rooms:[
   ["Who parks a sleigh in here? Street parking only!","We're tying the tree to the car. Permanently!"],
   ["Do you mind? I'm on level nine!","This sofa has eaten four elves!","That popcorn is for members only!"],
   ["I do one push-up a year. This was it!","No pain, no... actually, just no pain.","The treadmill started it!"],
   ["These cookies are evidence!","I'm not eating. I'm taste testing!"],
   ["All aboard! Not you, big guy!","The 9:15 to nowhere is right on time!"],
   ["Finally, a house in my size!","Wipe your boots! I just dusted!"],
   ["Careful! The glitter never comes off!","I wrapped myself once. Took a week."],
   ["One of these socks has a twin. Somewhere.","Cold wash only! I shrink!","Mind the suds! Or don't!"],
   ["Nobody move! I dropped a brick!","The floor is fine. It's the cars!","Test 413! Stand closer, Santa!"]
  ]},
 parlor:{
  taunt:["We ate your cookies! And the plate!","Nice stockings! They're mine now!"],
  capture:["But I was winning at charades!","Tell the sofa I loved it!","It's a four-day week! This is day five!"],
  rescue:["Quick, before he finds the eggnog!"],swarm:["Rearrange the furniture! On him!"],
  more:{taunt:["I shook every present. Yours is socks!"],capture:["But it's my day off! It's in the chant!"],swarm:["Party games! Pin the tail on Santa!"]},
  girls:{holly:{taunt:"We moved the sofa. Twice. Out of spite!"},ivy:{rescue:"Nobody ties up my charades partner!"},noel:{capture:"Careful! I'm breakable, like the good vase!"}},
  santa:{start:"Feet off the sofa, you little rascals!",bag:["Wrapped, ribboned and ready to go!","You're going under my tree, pal!"],win:"That's one tough nut cracked!"}},
 kitchen:{
  taunt:["Too many cooks? Not enough cooks!","I licked every one of those!"],
  capture:["I'm not a burrito!","At least put marshmallows in here!","I left something in the oven!"],
  rescue:["Hang on! I've got icing on my fingers!"],swarm:["Order up! One flat Santa!"],
  more:{taunt:["You smell like burnt cookies. I love it!"],capture:["One marshmallow! One! That's why I snapped!"],swarm:["Whisk him away! Get it? Whisk?"]},
  girls:{holly:{taunt:"The recipe said a pinch. I used a shovel!"},ivy:{rescue:"Don't panic! I brought a spatula!"},noel:{capture:"Fine, but I'm licking the spoon first!"}},
  santa:{start:"Mmm. Is that gingerbread? Focus, Santa.",bag:["Elf to go, hold the mustard!","That's a wrap! Extra ribbon!"],win:"My compliments to the chef. In the sack!"}},
 stairs:{
  taunt:["Mind the gap! We made the gap!","Try the elevator! Oh wait, I broke it!"],
  capture:["Going down!","Sign my name on the bag, at least!","I made that bow! Read the label!"],
  rescue:["I'll have you out in two flights!"],swarm:["Tumble him down to the cocoa!"],
  more:{taunt:["Your knees sound like popcorn, big guy!"],capture:["Finally, I get to sit down!"],swarm:["Everybody push! It's downhill from here!"]},
  girls:{holly:{taunt:"Ninety-two steps! I counted them. Crying!"},ivy:{rescue:"Coming! Which floor are you on?"},noel:{capture:"Can we take the banister down? Please?"}},
  santa:{start:"Cocoa? On the carpet? Oh, my knees.",bag:["Step right in, little one!","From Santa, with love. To jail!"],win:"Two for one! Merry Christmas to me."}},
 bathroom:{
  taunt:["You missed a spot! Behind your beard!","This duck has a license!"],
  capture:["I was getting so pruney!","Don't wring me out!","I can see the Bahamas from here!"],
  rescue:["Man overboard! I'll get the ribbon!"],swarm:["All ducks, attack!"],
  more:{taunt:["I've got a snorkel and no paid time off!"],capture:["Is this a vacation? It feels like one!"],swarm:["Splash him! Aim for the beard!"]},
  girls:{holly:{taunt:"I used your towel. The fancy one!"},ivy:{rescue:"Hold your breath! I'm paddling!"},noel:{capture:"My bubbles! You popped all my bubbles!"}},
  santa:{start:"It's not even Saturday. Why am I bathing?",bag:["Rub-a-dub-dub, you're out of the tub!","Squeaky clean and in the sack!"],win:"Captain, you're all washed up!"}},
 bedroom:{
  taunt:["Shhh! You stomp like a reindeer!","Wake the kid! I dare you! Quietly!"],
  capture:["Wait! I didn't brush my teeth!","Ooh. Actually, this is quite cozy.","Read me a story first!"],
  rescue:["Psst! Hold still and whisper!"],swarm:["Pillow fight! On tiptoe!"],
  more:{taunt:["I've been awake since nineteen fifty!"],capture:["Five more minutes! Then jail!"],swarm:["Last one on Santa is a sleepyhead!"]},
  girls:{holly:{taunt:"Keep it down! Some of us are on strike!"},ivy:{rescue:"Quiet! I'm rescuing on tiptoe!"},noel:{capture:"Can I bring the teddy? Please?"}},
  santa:{start:"Shhh. Not a creature was stirring.",bag:["Bedtime for you, sleepyhead.","Night night. Not a peep."],win:"Sweet dreams, Your Majesty."}},
 attic:{
  taunt:["Swing by anytime! Get it? Swing?","That spider's name is Brenda!"],
  capture:["No humming in the bag, please!","I'm vintage! Be careful!","Finally, a break from the jingles!"],
  rescue:["Hold still! That one's a cobweb!"],swarm:["Out of the boxes! Get him!"],
  more:{taunt:["Sing one carol and I'll scream!"],capture:["Store me somewhere dry, please!"],swarm:["Everybody swing! Mind the spiders!"]},
  girls:{holly:{taunt:"I found your baby pictures! Same beard!"},ivy:{rescue:"I'm coming! Something just touched my ear!"},noel:{capture:"Put me back! I was playing dress-up!"}},
  santa:{start:"I knew I left my summer suit up here.",bag:["Into storage with you!","Jingle all the way to jail!"],win:"Granny's all knitted up."}},
 chimney:{
  taunt:["Breathe in! It only gets narrower!","Did you bring a ladder? We burned it!"],
  capture:["I want a rep! With no antlers!","Look out below!","I'm ticklish and sooty!"],
  rescue:["I've got you! Please don't let go!"],swarm:["Plug the chimney! With him!"],
  more:{taunt:["Maybe skip the cookies next year!"],capture:["My rep will hear about this! If I get one!"],swarm:["Block the top! Block the bottom! Breathe!"]},
  girls:{holly:{taunt:"I just washed this dress! In nineteen ten!"},ivy:{rescue:"Climbing as fast as I can! Short legs!"},noel:{capture:"There's soot in my bow! Actual soot!"}},
  santa:{start:"Up the chimney. I never do it this way.",bag:["Going up? Nope, going in!","You're a bit flue-shy, aren't you?"],win:"Clean sweep! Next stop, the roof."}},
 rooftop:{
  taunt:["I've been a pilot for nine minutes!","Your reindeer looks tired!"],
  capture:["Mayday! Mayday! Wait, it's December!","I left my tiny plane running!","Is there an in-flight meal?"],
  rescue:["Hang in there! Literally!"],swarm:["Full formation! Whatever that means!"],
  more:{taunt:["Look who's short from up here!"],capture:["Tell Kevin I did a loop!"],swarm:["Dive, dive, dive! Wait, which way's down?"]},
  girls:{holly:{taunt:"Your sleigh has a squeak! Or is that you?"},ivy:{rescue:"Throwing you a rope! Where's the rope?"},noel:{capture:"My tooth hurts! And now my pride!"}},
  santa:{start:"Up, up and away! I'm coming, Kevin!",bag:["You are cleared for landing!","No refunds on that ticket!"]}}
}
