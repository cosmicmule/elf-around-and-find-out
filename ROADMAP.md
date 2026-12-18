# Elf Around & Find Out! — roadmap

Updated December 17, 2026. Start with [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md). Manny’s latest instructions take precedence. The repository folder retains its original name.

## Current playable build

[Play the side-scroller](http://127.0.0.1:47251/scroll.html). Play Game starts the night. Practice includes three individual levels and Replay Intro. Settings changes difficulty for the next run.

| Mode | Living room patrols | Kitchen patrols | Chimney patrols | Toys, drops and traps across all stages | Rush cooldown |
| --- | ---: | ---: | ---: | ---: | --- |
| Easy | 12 | 10 | 10 | 12 | Off |
| Normal | 18 | 14 | 14 | 22 | 8 seconds |
| Hard | 21 | 17 | 16 | 28 | 4 seconds |

Patrol counts exclude gate reinforcements. A rush recruits up to two eligible nearby elves after a warning. The first can start after half the cooldown. Gates, bosses and chants suppress rushes. Each horizontal level has two gates with one pair each. One elf at a time can rescue a tied friend.

**Playtest priority.** Manny found earlier waves tiring, then found the sparse version too easy. Keep hold-to-fire and automatic bagging. Check all three rooms for long empty stretches, stacked attacks and hand fatigue. Watch for new archers and pitchers getting interrupted before their first shot. Record actual rushes, hits and cookies spent by difficulty before changing balance again.

**Already playable.** Three connected stages with Ned, Crumble and Sooty, checkpoints, lives, shops, voiced scenes, a loss ending, and an animated title. The seven remaining stages, final delivery and second house are pending.

**Shop today.** Start with 20 candy and earn 10 per ordinary capture. The Ribbon Fan, Magic Sack and Rocket Boots cost 30 each. Warm Scarf costs 40 and Fresh Cookie costs 50. Purchases carry between rooms for the night. Test whether the first shop offers a meaningful choice on each route.

## Harder fights (December 18, built, not committed)

Manny asked for exploding ornaments with area damage, boss special moves, smarter bosses and elves, and that tied elves get freed by others. Built as described in CLAUDE.md. Open: whether candy drops should fall to about 3 per elf, and how the new fights feel in person.

## Build order (Manny)

1. ~~Intro, no pop-ups, new level goal, longer and harder levels.~~ Done.
2. **Buyable weapons — in progress.** The Ribbon Fan covers the three-way shot. Remaining weapon designs from the agreed list include
   - a snowball launcher that freezes elves
   - a candy-cane boomerang
   - bouncing gumdrops
   - ~~a three-way tinsel blaster~~ — covered by the Ribbon Fan

   **Suggested first prototype.** Implement the candy-cane boomerang. It should return toward Santa, wrap on either leg, and drop a stolen gift just once. Test the return path around ledges and boss vulnerability windows. Preserve free ribbons and decide whether weapons replace or combine with the Fan before expanding the shop.

   Start in `goods` in src/shop.js and the firing block in `step` in src/runner.js. Keep the ribbon blaster as the free weapon. Anything that stops an elf must go through `wrap`, so stolen gifts drop. Decide how Santa switches weapons (a key, shown on a wooden sign) and how each one counts against a boss (`open` in src/boss.js). Weapons live in `trip.gear`, so they last for the night.
3. **The cellar, as the new first level.** Santa falls into it at the end of the intro. Dark, going down, boss Coal Cole, demand “taller stools”. The story starts at the first entry in src/stages.js that has a `level`, so giving the cellar one makes it the opening. Its controls signs must then teach the basics, which the living room does today.
4. **The other missing rooms**: toy workshop, grand staircase, bathroom, kids’ bedroom, attic. Table and links between rooms are in CLAUDE.md.
5. **Rooftop and Kevin.** The only time Santa faces Kevin directly. Five recorded Kevin lines wait for it (the last five in `kevinLines`).
6. **The delivery ending.** Catching Kevin cuts to Santa putting the gifts he kept (`gear.gifts`) under the family’s tree. Then Kevin wriggles free and runs to the next, harder house. Finish one whole house before starting a second.

## Manny’s design decisions

**Structure**
- Ten levels in one house, from the bottom floor up, each ending in a boss. A minimap shows where Santa is.
- Levels are quite long, with many obstacles and real difficulty. Play style changes from level to level to keep players on their toes. Some levels scroll left and right, some up and down.
- Moving between rooms is seamless: stairs, halls and the like, never a menu.
- Backgrounds should not repeat much. Every stretch should feel fresh.
- Characters and rooms look small on screen. The whole house never appears in normal play.
- Avoid pop-up panels. Use signs, banners and scenes in the game.

**Rules**
- Cookies are lives. Running out means starting over. Candy canes are the money. Use the current prices above as the playtest baseline.
- No tree deliveries inside levels. The delivery comes after Kevin is caught.
- Elves and bosses are tied up and bagged, never killed.
- Players can choose a difficulty. Patrol and hazard density scale with difficulty as shown above.

**Story**
- Each boss stands for one elf demand. Kevin is the ringleader and stirs up the elves in every level.
- If Santa loses, he says three random demands out loud. The player does not choose. If he wins every fight, he does not give in.
- Santa shouts “Get back here, you bad elves!” in the intro as they jump down the chimney.
- The children are asleep in the kids’ bedroom.

**Voices**
- While Kevin talks, everyone else is quiet. Elves should not talk too much.
- Some tied elves wave their arms and yell NOOOOO!, HELP ME! (friends come running) or STAY THE COURSE!
- Mouths move when characters talk. It need not be accurate.
- “Oh, candy canes” is a weak line, kept for now.

**Look**
- Warm, richly detailed cartoon pixel art, full screen, and a title screen that moves even though Manny’s Mac has Reduce Motion on.
- Manny likes seeing pictures from the game as work goes on.

## Waiting for Manny

Nothing here is approved. **Recordings cost ElevenLabs credits, so ask first and quote the price.**

| Recording | About | Today |
| --- | --- | --- |
| Santa: “Get back here, you bad elves!” | 35 credits | Words on screen in the roof scene of src/intro.js |
| Panic yells: NOOOOO!, HELP ME!, STAY THE COURSE! | 125 credits | Words only, `yells` in src/runner.js |
| 22 elf complaints below | 720 credits | Not in the game |

Also open: whether to merge this branch into main, and how hard the longer levels feel.

<details><summary>The 22 drafted complaints</summary>

Kevin’s actor, then pitched locally for Pip, Squeaks and Barry. Kevin himself is no longer a catchable elf.

1. “I have a note from my doctor!”
2. “My mom is going to hear about this!”
3. “Ow! You’re wrinkling my good tights!”
4. “I only work here for the cookies!”
5. “I demand to speak to the reindeer!”
6. “It’s dark in here! Who touched my nose?”
7. “I’ve had one day off since 1843!”
8. “Not the sack! I just had lunch!”
9. “I’m not short! I’m concentrated!”
10. “This is going in my online review!”

Holly: 11. “Excuse me! This dress is dry clean only!” 12. “You smell like a wet reindeer!” 13. “I was promised a window seat!” 14. “I’m calling Mrs. Claus right now!”

Ivy: 15. “I just got my hair done!” 16. “Ribbon? With these shoes?” 17. “One star! Terrible kidnapping!” 18. “My braid is stuck in your zipper!”

Noel: 19. “I’m telling everyone you wear a girdle!” 20. “Careful! I bruise like a peach!” 21. “Is there a gift shop in this jail?” 22. “You squished my emergency cupcake!”

</details>

## New feature candidates — still open for discussion

Manny requested more weapon types for elves. Ornament throwers, candy-cane archers and snowball pitchers are implemented. The following variants are proposals. Prototype one at a time and keep attacks nonlethal.

| Proposed elf | Warning and counter |
| --- | --- |
| Gingerbread Grenadier | Show a landing marker and a short fuse. A ribbon disarms the cookie. |
| Tinsel Trapper | Highlight the two anchors before the tripwire tightens. Jump or wrap an anchor. |
| Present Bazooka Elf | Show a slow windup and a striped flight path. Dash or deflect the gift. |
| Shield Elf | Block frontal shots only. Leave time to flank or use the returning boomerang. |

**Santa’s progression.** Manny requested a skill tree for movement speed, firing speed and weapon unlocks. Decide what persists between nights and how skills interact with shop purchases. Family members tossing temporary bonuses into rooms are another requested idea. Suggested bonuses include an orbiting ornament shield, a sleigh-bell stun and a brief time freeze. Rare upgrade combinations are optional.

**Proof of play.** Each new attack should have a readable warning, a dodge or ribbon counter, and a test covering interruption, capture and stolen-gift accounting. Avoid adding more simultaneous attacks to gates. Keep the current voice bank until Manny authorizes new recordings.

## Ideas not yet chosen

Offered to Manny on 2026-12-17. Manny answered by asking for an updated roadmap and has not picked any. Claude suggested power-ups and secret rooms first.

1. **Secret rooms.** Breakable walls hide cookies, candy canes and bonus gifts.
2. **Santa power-ups.** A belly bounce, a chimney dive and a sack spin that clears nearby elves.
3. **Mrs. Claus co-op.** A second player on the same keyboard or a gamepad.
4. **Reindeer rides.** A short sleigh flight between houses, dodging elf snowballs.
5. **Naughty List collection.** Each bagged elf adds a card with a silly profile and their best complaint.
6. **Ratings for each house.** One to three stars for gifts kept, time and hits taken, plus leaderboards.
7. **Weather and time.** Snowstorms cut visibility, and creeping dawn adds a timer.
8. **Outfits.** Beach Santa, Disco Santa and Ninja Santa.
9. **A dog or cat** that can wake the house or sniff out hidden elves.
10. **Gamepad support and save slots.**

Kids’ bedroom (idea): moonlit room, children in bunk beds with little Zs. Squeaky toys, hard landings and yelling elves fill a noise meter. Too loud and a child stirs, so Santa stands still until they settle. A woken child costs a heart. Elves tiptoe, Kevin whispers through the megaphone, and the Pillow King fight is a pillow fight.

## Adding a level

1. Add its data to src/levels.js. Copy `parlor` or `kitchen` for across and `chimney` (`tall`) for up. It needs `width`, `end`, `arena`, `exit`, `shop`, `checks`, `signs`, `rallies`, `platforms`, `toys` and `spawns`. `spills`, `drops`, `lifts`, `traps` and `ambushes` are optional.
2. Set `level` on its entry in src/stages.js and add it to the `levels` table in src/scroll.js.
3. Paint each 480-wide stretch as its own function in src/rooms.js.
4. Add the boss to src/boss.js and src/boss-art.js.
5. Add Kevin’s chants to `rallies`. A line without a recording in `kevinLines` needs credits. Replies that start with `+` are text only.
6. Add the level to tools/level-check.mjs, tools/level-map.cjs and tools/boss-check.mjs.

src/runner.js and src/obstacles.js assume the floor is at 244 and that tall levels climb. A level that goes down, such as the cellar, needs work in the gate and camera code.
