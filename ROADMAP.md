# Season’s Beatings — roadmap

Written 2026-12-17 so that either agent (Claude or Codex) can carry on. Read [CLAUDE.md](CLAUDE.md) for how the code works and [AGENTS.md](AGENTS.md) for sharing the folder. Manny’s newest message wins over all three.

Items are marked **Manny** (asked for or agreed by Manny) or **idea** (an agent’s suggestion Manny has not answered). Check ideas with Manny before building something large.

## Where the game is

Play http://127.0.0.1:47251/scroll.html. Start the night plays the intro, then living room, kitchen and chimney as one seamless journey. Each ends in a boss. After Sooty a short scene says more rooms are coming.

| Done | Not done |
| --- | --- |
| Skippable intro | Buyable weapons |
| Three long levels, 26 traps of five kinds plus spills, falling things and crumbling shelves | Seven more levels |
| Nutcracker Ned, Chef Crumble, Sooty | Seven more bosses, Kevin included |
| Cookies as lives, lamps as checkpoints, minimap, ambushes, shops | Christmas-morning delivery ending |
| Losing: Santa gives in to three random demands | Winning ending, then a harder second house |
| Kevin’s chants and all current voices | Recordings listed under “Waiting for Manny” |

Automatic checks and simulated players pass. Manny has played earlier builds. Nobody has reported on the longer levels yet, so their difficulty is the first thing to ask about.

## Build order (Manny)

1. ~~Intro, no pop-ups, new level goal, longer and harder levels.~~ Done.
2. **Weapons to buy.** Manny asked for different shooting weapons from the shop, with currency staying rare. The agreed list:
   - a snowball launcher that freezes elves
   - a candy-cane boomerang
   - bouncing gumdrops
   - a three-way tinsel blaster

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
- Cookies are lives. Running out means starting over. Candy canes are the money. Both are rare so Santa is not overpowered, and Manny found the shop too easy before prices went up.
- No tree deliveries inside levels. The delivery comes after Kevin is caught.
- Elves and bosses are tied up and bagged, never killed.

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
