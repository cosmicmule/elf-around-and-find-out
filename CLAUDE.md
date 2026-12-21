# Elf Around & Find Out! — Claude handoff

Updated December 17, 2026. Manny is handing development back to Claude. Codex has stopped editing. The current snapshot and [roadmap](ROADMAP.md) supersede conflicting historical notes below.

## Resume here

Level openings. Voice processing runs in src/tempo-worker.js with an idle fallback. Next-level walls, sprites and dialogue start separately. Retired canvases are released at transitions and touch devices keep three panels. The bathroom builds two panels before play. Run node tools/opening-check.mjs with GAME_URL pointing to scroll.html. All ten preview openings passed in throttled Chromium. The Pages checkout passed touch controls and all ten opening checks after splitting the Practice buttons into two rows. Physical iPad verification remains.

Local touch intro fix. A full-stage button catches taps during the opening story and displays Skip intro in the top right. tools/touch-check.mjs verified entry to gameplay via button and center taps in Chromium phone and tablet simulations. Physical Safari testing remains.

Touch + Controller release. The dev page includes touch and pairing screenshots in web/guide/. First play on a touchscreen opens an input chooser. Home and Pause offer Input options. Bluetooth pairing stays in OS settings, then the game tests the controller. Touch uses a movement stick, hold or drag to shoot, Jump, Dash, Swap and Use. Practice moved to Controls. Run tools/touch-check.mjs and tools/controller-check.mjs with GAME_URL set to the local scroll.html. Chromium simulated phone, tablet and controller checks passed. Verify Safari, physical pairing and thumb reach on devices before claiming mobile compatibility.

Controller + Gift Rescue release. Standard gamepad input, setup, menus and reconnect are included. Wrapping a thief restores the gift immediately. Escaped gifts cost 150 canes at the shop, once per room. Removed loose presents, decoys and the duplicate chimney sleigh. Browser controller simulation and thief checks passed locally. Physical phone and iPad testing remains.

**Branches (Manny approved the cleanup, 2026-12-20).** `main` holds the newest work and is the default on GitHub. `claude/boss-levels` is only the online game: pushing it publishes to GitHub Pages, so ask Manny first. Pushing `main` publishes nothing. claude/family-basement, codex/first-house-dec19, claude/attic-to-ending and claude/levels-5-to-7 were deleted on GitHub, and everything in them is in main. Older notes below that name other branches are out of date. The GitHub checks (.github/workflows/game.yml) ran past their 30-minute limit on the last three backups, so make them faster before the next publish.

Kevin’s open windows (the hatch for stolen presents and the one he shouts from) are drawn on top of everything in the room, including darkness (Manny, 2026-12-20). Only labels and speech go above them, and the house map hides while a window is behind it.

Signs during play (`headline` in src/scroll.js) are small and sit in the top left corner, because Manny said the big one in the middle got in the way (2026-12-20). Keep their words short.

The title shows `BUILD` from src/scroll.js, so Manny can tell whether a browser has the newest copy. Change its name with every batch of changes.

December 19, late night — **Some elves carry a peppermint shield** (Manny: the elves need a defence from the ribbons), not committed. src/shields.js: ribbons bounce off the front and crack it. It breaks after 2 on Easy, 3 on Normal and 4 on Hard. From behind, from above and against bought weapons it does nothing. A shielded elf walks at Santa and turns round slowly. About 10, 18 and 25 elves in a hundred have one (half in the cellar, none in the bathroom or the flight). Check: `node tools/shield-check.mjs`.

December 19, late night — **Thieves get away with presents** (Manny: Santa should be able to lose one), not committed. src/thief.js: a thief runs and jumps to a full-size hatch that opens close by, knocks, Kevin pops out, and the present slides from one to the other (`drawHatches`, `drawGrab`; Manny wanted to see him take it). Then it is in `g.lost` for good. The whole escape takes about 8.5 s on Easy, 6.5 on Normal and 5 on Hard, counted down over the thief and in the bar at the bottom. Tying the thief gets the present back. When the last present is gone for good, Santa loses the night whatever cookies are left (Manny): `bare` and `empty` in src/runner.js, `caving` in src/scroll.js. One on the floor or in a thief’s arms can still be saved. Mrs. Claus sells one lost present back in each room for 150 candy, very expensive on purpose (`missing` and `winBack` in src/runner.js, `gift` in src/shop.js, now seven slots; Manny, 2026-12-20). The elf stays in the level, so the 25, 45 and 75 hold. The bathroom tub and the rooftop flight keep their own thieves. Kevin then says a line from src/gloats.js (the first and fourth are Manny's), with his voice. All 15 are recorded (Manny approved, 645 credits), and `gloat` in src/scroll.js waits for a gap in the talking. Check: `node tools/thief-check.mjs`.

December 19, night — **Elves travel to free a tied friend** (Manny: they would not cross the screen or jump to a platform), not committed. src/rescue.js finds the quickest way over floor, gaps, ledges and flights of stairs, inside one room and not through ambush or boss gates. `tactics` in src/elf-team.js picks the quickest of the five nearest free elves. Reach along the floor is about 360 on Easy, 600 on Normal and 920 on Hard, from `wits`. A tied elf stays tied up to 3 s longer while a friend is on the way (`holdOn`). The bathroom keeps the old rule, because the floor is water. Check: `node tools/rescue-check.mjs`.

December 19, evening — **Everything below is committed** (Manny approved) on local claude/boss-levels and pushed to GitHub as claude/family-basement, so notes that say “not committed” are out of date. The online game was not updated. Codex repainted the home gym (art/rooms/basement-1.png), because its top was stretched. Codex then fixed its cream towels too.

December 19 — Four things from Manny, none committed or published:

- **Santa’s landing in the cellar moves.** It was a still picture. `node tools/cut-fall.cjs` cuts Codex’s art/cellar/fall.png into layers (then run tools/shrink.cjs) and src/landing.js draws them: he flies out of the chute, bounces, talks and waves, the sack follows, coal keeps falling and one last lump lands on his hat.
- **The basement starts in the garage.** It is now room 0 of nine, with two hand-placed elves and half the usual crowd (`calm`), and the first door leads to the recreation room. `workshop` in src/levels.js is `basement` moved one room east, so write positions for the other rooms in `basement` without the garage. `face` in src/workshop.js turns a place on screen into a picture. The walk between the levels now ends at the cellar’s red door.
- **Santa’s sleigh on the rooftop is Manny’s painted one** (`santasRig` in src/sleigh.js, layers from src/santas-sleigh.js): flight, take-off and parked. Kevin keeps the older sleigh and reindeer (`drawRig`) in the last fight, so Santa’s stays parked on the roof. This replaces the older note that the rooftop flight keeps its own sleigh.
- **Codex’s new reindeer pulls Santa’s sleigh** (`drawReindeer`, and `hitch` for other sizes): the rooftop, the take-off, the intro’s roof and the winning scenes on a roof. The indoor loading scene has none. Preview: art/previews/reindeer.mp4.

Checks: maze, basement, team, hazard, boss, lines, and level-check for the basement and rooftop on all difficulties, with the intro, cellar exit, garage and rooftop looked at in Chromium. Not played by a person yet.

December 19 — The ten-level voice test passed: every level played its Kevin, elf and boss lines with no missing clip and no page errors.

December 19 — **Levels 2 to 10 each have six more elf lines** (Manny approved, 54 lines, 1,929 credits, not committed). In src/level-lines.js, `more` holds the boys’ and `girls` holds one each for Holly, Ivy and Noel. Add later lines there at the end, because recordings are numbered in order. In these levels the boys pick a room line four times in five when teasing, rescuing or bagged, and the girls half the time. The cellar is unchanged. Basement room remarks (`quip`) are still not approved, and the recorder skips them without `--quips`.

December 19 — **Santa is angrier and speaks in all ten levels** (Manny approved, 1,894 credits plus 139 for the test, not committed). Same actor (Brian), with acting notes: `santaMood` in tools/voice-script.mjs for the room lines and `LINES` in tools/santa-lines.py for the general ones. Both use stability 0. He whispers in the bedroom and bags there only with those lines. The two cheerful general lines (7 and 9), the intro and the giving-in speeches are unchanged. The calmer takes are kept in `calm` folders under art/auditions. The library voice “Claus” was tried and dropped as too cheerful. Comparison page: https://claude.ai/artifact/YCsxMnKkX1nXrwfp4dvtJP.

December 19 — **Holly, Ivy and Noel now answer Kevin in all ten levels**, as in the cellar (Manny approved, 1,236 credits, not committed). The recorder makes the girls’ answers by itself. `--only crew,santa` limits who is recorded and `--dry` only gives the price. A picture that fails to load now tries three more times (src/pics.js), so the old sleigh cannot stay up.

December 19 — **All of Kevin’s, the elves’ and the ten bosses’ lines are recorded and in the game** (Manny approved, 190 lines, 6,030 credits, not committed). Each boss has an ElevenLabs stock actor of their own, listed in `CAST` in tools/record-lines.py. `--without santa` leaves a speaker out. `spoken(text, kind)` in src/speech.js prefers the take of the current room (`settle`, set by `captures.enter`) and the right speaker, because some words appear in the intro, a boss and the crew. In the last fight Kevin’s six extra lines are jokes: number 4 goes with a borrowed trick and number 5 with the stolen sleigh (`heckle` in src/scroll.js). Run `node tools/lines-check.mjs` after recording or changing a line. **Not approved:** Santa’s two outdated losing lines (about 91) and the basement room remarks (about 730, `quip`). Older notes below that call boss or room lines unrecorded are out of date.

December 19 — Claude wired in all 29 of Codex’s basement files (five walls, 24 props). Not committed. Every sprite keeps its code drawing as a loading fallback, and `blocks` in src/pics.js now draws the wooden shelf. `drawLive` in src/basement.js takes `real`, which is true when Codex’s wall is up, because a few things sit elsewhere on the temporary walls. The temporary walls (`standin-*`) stay as a fallback. Sign words for the painted walls are `homeWords` in src/workshop.js. Basement, maze, hazard, team, scroll, shop and cutscene checks passed, and all nine rooms opened on every difficulty with no page errors. Notes below about temporary basement art are out of date. Not played by a person yet.

December 19 — Codex delivered all 29 Family Basement assets locally. See [the frame table](ROADMAP.md#delivered-by-codex--family-basement-december-19). Web copies and src/paintings.js regenerated. Practice rooms 0, 1, 6, 7 and the garage renderer checked in Chromium. Basement and maze tests passed. Finish integration checks including the train and cookie rooms. Codex made no gameplay edits, commit or deployment.

December 19 — Manny approved committing everything. It is on local claude/boss-levels and on GitHub as **claude/family-basement**, which includes Codex’s checkpoint and the live case study page. Sections below that say “not committed” are part of it. The online game was not updated. Pushing claude/boss-levels publishes it, so ask Manny first.

December 19 — Published dev-specs.html in da4eced and verified the live page byte for byte. Keep the ten Practice screenshots, player guide, interactive sprites and audio, roadmap and hidden Play button. Update the five-stage public status when the ten-stage game ships. Checked navigation, media and mobile layouts locally. The game release is unchanged.

**Deferred until the full game is finished.** Manny requested [mobile and tablet support](ROADMAP.md#mobile-and-tablet-support-after-game-completion). Start with control mockups then. Current priorities stay in place.

December 19 — Technical case study updated through 1ffa2d6 with the family basement, remaining work, 741 source files and 507 optimized files. Preserve the Pages workflow step copying dev-specs.html. Game checkpoint branch codex/first-house-dec19 includes both histories. The public game stays separate until a release is approved.

December 19 — Manny wants this to feel like the family’s house. Keep Santa out of framed pictures. Codex reviewed the 62 room paintings and updated stairs-1 and stairs-2 (PNG and AVIF) with a beach trip, wedding, bike ride and birthday. The gallery fallback in src/rooms.js now draws family members. All 62 room files decoded in Chromium and fetchStairs loaded the new art.

December 19 — Codex replaced the three Santa portraits in art/rooms/gallery.png with the household pets, siblings and family. Rebuilt and inspected web/art/rooms/gallery.avif. The 1536 × 1024 source matches the original outside the frame interiors. No code changes.

December 19 — Manny wants the standalone [technical case study](dev-specs.html) to prioritize engineering, audio samples and sprite sheets. Codex tested the offline file in Chromium (375/768/1440 px, three sheets, eight clips and three WSOLA tempos). Local revision only. Preserve it when reconciling the older published page. Inventory snapshot excluding web copies from source totals: 677 source media files, 443 optimized files, 62 room paintings (11 living room files across 12 positions). Dialogue entries / recordings by role — Santa 29/29, Kevin 37/37, elves and crew 57/189, Cole 7/7. Refresh counts after asset changes.

Codex added [the standalone lessons learned case study](dev-specs.html) on December 18. Offline Chromium checks passed at 375 and 1440 px. Share the HTML directly. No game integration required.

**December 18 art handoff, done (Claude, not committed).** All 66 PNGs for the staircase, bathroom, kitchen, attic, rooftop and ending are in the game. See “The last house art wired in” below.

Loading screen (Codex) — scroll.html uses art/boot-moonlit.png and art/boot-wordmark.png with the subtitle and a candy-cane indicator until the full menu is ready. Delayed loading and reduced motion tested in Chromium. Include scroll.html and both boot images in the next deployment. See [the loading brief](ROADMAP.md#loading-screen--december-18) for Manny’s design decision. Leave the earlier sack-drop concept out of the build.

**Codex, December 18 — living-room art.** Fireside and parade hall PNGs are wired into src/rooms.js (Claude). Workshop PNGs are ready for integration. See “Delivered by Codex — toy workshop” in ROADMAP.md for sign positions and verified sprite layouts. Next art brief is the grand staircase.

1. Use the local checkout `/Volumes/working/AI_videos/3d_portfolio/seasons-beatings` on `main`. The remote is the GitHub repository elf-around-and-find-out. Pushing `claude/boss-levels` publishes the game to GitHub Pages. Push only when Manny asks. Check `git status --short`, `git log -1 --oneline` and the active-work table in [AGENTS.md](AGENTS.md). Preserve local edits.
2. Open [the active game](http://127.0.0.1:47251/scroll.html). If the server is stopped, run `python3 -m http.server 47251 --bind 127.0.0.1` from the checkout. The root page is an older game.
3. Codex delivered the living-room walls, the cellar art and the gingerbread UI on 2026-12-18, and Claude wired them in. See “Codex art wired in” below.
4. Playtest the denser patrols and ranged enemies before adding more. The shop weapons, the cellar and the toy workshop are built. Every room of the first house is built, through to the delivery ending. Next are Codex’s art and then the town map. See [build order](ROADMAP.md#build-order-manny) and the separate candidate list. Manny has not selected the proposed new enemy variants.
5. Keep ElevenLabs credentials out of Git. Local audio playback needs no key. Follow the existing connection notes below and ask Manny before spending credits.

## Current implementation

- `src/levels.js` and `src/difficulty.js` define patrols and hazards. See the roadmap for current counts. `src/elf-team.js` allows two nearby rushers at most. Hard halves Normal’s eight-second cooldown. Easy disables rushes. Holly’s old mass call remains disabled.
- `src/hazards.js` draws weapons and handles firing. Bow shots travel straight, snowballs arc toward a locked position and regular ornaments remain. Ribbons can interrupt or intercept all three. Keep the shared throw cooldown.
- Hold arrows to fire, walk close to auto-bag tied elves, use E for a tied boss or shop. The new shop uses fixed stock. `src/shop.js`, `src/runner.js` and `src/scroll.js` share the purchase and effect logic. Check gift totals when changing capture code.
- The title uses `src/winter.js`, `src/aurora.js`, `art/moonlit.png`, `art/flight.png` and `art/wordmark.png`. A single sleigh alternates with the ground chase. The separate sky.js artwork experiment is inactive. Settings overrides reduced motion for the menu. [Enable animation](http://127.0.0.1:47251/scroll.html?motion=on) if needed. Music may require a gesture.
- Intro and transitions use full-size bedroom, skyline, workshop and room art with pixel smoothing disabled. Preview [cutscenes](art/previews/cutscenes.png) and [shop](art/previews/shop.png).

## Harder fights, December 18 (Claude, committed as 749853c)

Manny asked for exploding ornaments, boss special moves, smarter bosses and elves, and for any elf to free a tied friend. Candy is unchanged at 10 per elf until Manny answers about making it rarer.

- **Ornament bombs** (src/hazards.js): ordinary thrown ornaments land on Santa's ledge, fizz inside a dashed ring for `mode.fuse` seconds (Easy 1.3, Normal 1, Hard 0.85), then burst. Santa inside the ring loses a heart and is knocked back. Elves inside are dizzy for 1.4 s but never wrapped (Manny, 2026-12-20). A ribbon defuses a bomb in the air or on the floor. Arrows and snowballs are unchanged.
- **Bosses** (src/boss.js, src/boss-art.js): Ned adds a five-walnut fan and a drum-roll charge (jump it, then he is dazed and worth 2 wraps), and calls toy soldiers at half wraps. Crumble adds a rolling pin that goes out high and returns low, and an icing flood that hurts on the floor (shelves are safe), and lobs bombs when angry. Sooty adds a soot cloud (`drawDark`) and falling embers with a warning glow, and splits off a little Sooty at half wraps. Every boss punishes standing still (`camping`). Bosses keep full wrap counts again. Hard lengths: Ned 18, Sooty 21.
- **Breaking shelves** (src/obstacles.js `brittle`, `drawShelves`, `SHELF`): Manny found hiding on top too easy. Shelves in the Ned and Crumble arenas (`brittle` in src/levels.js) crack while Santa stands on them, break after about 2.4 s divided by `wits` (4 s Easy, 1.7 s Hard), and grow back after 6 s. Crumble's icing tell brings broken shelves back so there is always somewhere to escape. They are drawn live, not in the cached room art. Sooty's roof has no shelves. Manny's words were "once broken you can jump on them again"; regrowing was Claude's reading.
- **Weapons** (src/runner.js `launch`, `fly`, `lobbed`; src/shop.js): each room's shop sells one (living room boomerang, kitchen snowball launcher, chimney gumdrop popper), 45 candy each, Q cycles, each lasts 30 seconds (`ITEM_TIME`), then back to ribbons. Hard Crumble is 27 wraps (`hard:27`) because simulated Hard players won almost none at 30.
- **Candy-cane boomerang** (src/runner.js `BOOM`, `fly`; src/shop.js `cane`): 45 candy, Q swaps weapons, goes out and homes back, ties every elf on each leg, latches onto an open boss for about 6 wraps and bounces off a guarded one. Details in ROADMAP.md build order. Art placeholders go in “Art requests for Codex” in ROADMAP.md.
- **Elf counts** (Manny, 2026-12-18): every level holds 25 elves on Easy, 45 on Normal and 75 on Hard, patrols plus ambush gangs (`elves` in src/difficulty.js). `crowd()` keeps the hand-placed elves and spreads extra plain patrols evenly over free ledges and floor, away from the start, spills, shops and ambush zones. Normal's traps are unchanged. Rescuers and pushed elves now stop at the end of their shelf.
- **Elves** (src/elf-team.js): any free elf comes to untie a friend, taking about 1.5 s divided by `mode.wits` (Easy .6, Normal 1, Hard 1.4), quicker for Ivy. Some hop over ribbons (`dodge`), and archers, pitchers and Pip back away when Santa is close (`keepAway`).
- Checks: hazard, team, boss (including the icing shelf test), kitchen, chimney, rush, power and run-test pass. Single boss fights for the simulated nimble player on Normal: Ned 35 to 37, Crumble 27 to 33, Sooty 27 to 34 of 40. On Hard, Crumble is the toughest (about 5 of 40) because the bot handles the icing poorly. Level runs on all difficulties finish, mostly without losing a cookie. Needs a human playtest.

## Toy workshop, level 2 (Claude, 2026-12-18, committed)

Manny said "lets do the next level". The workshop sits between the cellar and the living room and has a Practice button.

- **Maze of doors** (src/doors.js, `workshop` in src/levels.js): eight closed rooms, each one 640-wide screen (`rooms:8`), then the bear's stage. Doors come in pairs that share a toy picture, and E opens them. Bear paw prints (`paws`) lead to the right door. Others lead to a prize room (candy, secret cookie), Mrs. Claus, a way round the ambush, or drop Santa back at the start (`oneway`). Trick doors (`trick`) rattle, cost a heart and pay 10 candy as “hazard pay”, once each.
- Only elves in Santa's room are awake (`step` wraps `live` in src/runner.js). `walls()` in src/surfaces.js keeps elves, shots and hops inside their room. The HUD says “Follow the bear paws” instead of pointing at the boss.
- Conveyor belts (`belts`) carry Santa and tied elves. The ambush room locks its doors.
- **The Wind-Up Bear** (src/boss.js `bear`): 26 wraps. Ribbons bounce off his front but stick to the key on his back while he marches, so jump over him. He crashes cymbals (shockwaves and flying notes, worth 1 a wrap afterwards), throws jacks-in-the-box that spring after .85 s (a ribbon shuts them), and spins between the walls until his spring runs out (2.4 s, worth 2). Angry, he is faster and his spin sends out shockwaves.
- Codex painted the art on 2026-12-18 and Claude wired it in the same day (not committed). src/pics.js loads the sprites (`pic`, `stamp`, `blocks` for shelves), `bearFrame` in src/boss-art.js picks the bear’s frames, `words` in src/workshop.js writes on the blank signs, and `fetchShop` fetches the nine walls (about 25 MB) when the cellar or workshop starts. The code drawings stay as loading fallbacks.
- The cellar's red door now opens onto the workshop. The workshop's exit is stairs to the living room (`exit.look`).
- Checks: `node tools/maze-check.mjs` (doors, reachability, closed rooms), boss-check, level-check on all difficulties, every browser check and the whole journey with no page errors. Not played by a person yet.

### Now the family basement (Claude, 2026-12-19, not committed)

- Manny said most homes have no toy workshop, so level 2 is the family’s finished basement. Manny likes the maze, so doors, ledges and the bear are unchanged. The id, folder and voice ids are still `workshop`.
- **Manny’s nine-room brief (2026-12-19) is built with temporary art.** Rooms: 0 recreation room, 1 home gym, 2 sweet cupboard, 3 model trains, 4 dollhouse, 5 craft corner, 6 laundry, 7 family playroom, 8 toy theatre. The garage Manny asked for earlier the same day is the walk-through between the cellar and room 0 (`garage` in src/passage.js).
- Temporary walls are `art/rooms/standin-{rec,gym,laundry,play,garage}.png`, made by `node tools/stand-ins.cjs` from pieces of the approved paintings, then `node tools/shrink.cjs`. `homes` in src/workshop.js swaps in Codex’s `basement-rec`, `basement-1`, `basement-6`, `basement-7` and `basement-0` (garage) as soon as each exists. Signs: `standinWords` and `homeWords`.
- src/basement.js draws what moves on the walls: arcade screens, popcorn, punchbag, bike wheel, dryer drums, race track, and for good the model village with its train, tunnels and crossing (room 3), cookies (2) and wrapping paper (5). Room lists stop when the real wall arrives, and Codex’s sprites (part B2 of the brief) replace them.
- `rooms` in src/level-lines.js holds elf remarks for each room. `quip` in src/scroll.js lets one elf say one when Santa walks in, as a bubble only, because nothing is recorded. The voice would start by itself once recorded.
- One treadmill is now on a ledge (a belt with `y`). The playroom cannon is a stunt ramp that fires race cars (`skin:'car'`). Jacks-in-the-box shake longer before springing on Easy and Normal, in every level.
- `crowd` in src/difficulty.js shares the elves evenly between closed rooms (about 3, 6 and 11 a room). Totals are still 25, 45 and 75.
- Checks: `node tools/basement-check.mjs` (crowding, and every hazard can be passed unhurt on each difficulty), maze-check, level-check and boss-check on all difficulties, and screenshots of all nine rooms in Practice on each difficulty. Not played by a person yet. Nothing is committed or published.
- Belts are treadmills, glue is detergent (`suds`), a weight rolls through the gym (`weight`), a dryer fires socks (`sock`), an iron slams down (`iron`) and toy bricks fall (`brick`). These are code drawings until Codex’s props come. The brief is “turn the toy workshop into the family basement” in ROADMAP.md.
- This level’s dialogue changed in src/level-lines.js. None of it is recorded.

## Grand staircase, level 5 (Claude, 2026-12-18, committed)

Manny said "move onto the next level". The staircase sits between the kitchen and the chimney and has a Practice button.

- **Race to the top** (`stairs` in src/levels.js): thirteen zigzag flights, 120 px a floor, walked up without jumping. `flights` are sloping surfaces (`onFlight`, `stairY` in src/surfaces.js, landing code in src/runner.js). `gaps` are missing steps to jump. Elves patrol the slopes (`e.flight`).
- **Rising cocoa** (src/flood.js): starts once Santa climbs, speeds up when far behind, and costs a heart and throws Santa upwards. A new lamp holds it for 7 s. `flow` in src/difficulty.js scales its speed. Stolen gifts float on it.
- Runaway ornaments (`tumble` in src/obstacles.js) roll down two flights from a rattling chute. A ribbon pops them. Picture frames fall on two landings.
- **The Banister Twins** (src/boss.js `twins`): 26 wraps, Hard 24, one ribbon bar for both. They throw gift tags, slide down one at a time, then both at once and bump heads (dizzy, worth 2 a wrap). Placeholder drawing is `twinElf` in src/boss-art.js.
- Scenery (src/stairs.js) is Claude's placeholder. The brief is “Codex task: art for the grand staircase” in ROADMAP.md.

## Attic, rooftop, Kevin and the ending, levels 8 and 10 (Claude, 2026-12-18, committed)

Manny said "ok lets do those levels". The first house is now complete from the intro to the ending.

- **Attic** (`attic` in src/levels.js, scenery and darkness in src/attic.js): holes of itchy fluff (`spills`, `skin:'fluff'`) are crossed on lantern ropes (src/ropes.js, `ropes`). Santa catches one in mid-air, jumps to let go and keeps some of its speed (`p.fling`). Grabbed lanterns stay lit (`g.lanterns`). Cobweb curtains (`webs`) slow him until a ribbon or dash tears them. `spider` is a new trap in src/obstacles.js.
- **Granny Cobweb** (src/boss.js `granny`): 28 wraps, Hard 18. Rolls yarn, spits webs that slow Santa, swings across the room and gets tangled (worth 2 a wrap). A ribbon on a sleigh bell (`b.bells`) also stuns her, because she hates music. Angry, she calls spiders. The simulated players do not aim for bells, so people have it easier.
- **Rooftop flight** (src/sleigh.js, `rooftop`): `soar` replaces the whole step while `aloft(g)`. The view scrolls by itself, WASD steers, Shift dashes. Pilots come from `squadron`, so the 25/45/75 counts hold. `sky` lists chimneys, light strings and fireworks. Stolen gifts float down on parachutes. Landing at `fly.to` returns every stolen gift. src/runner.js now has `arms` and `scoop`, shared by walking and flying.
- **Kevin** (`kevin`): 34 wraps, Hard 25. Speech, laminated demands, megaphone rings (jump low, stay down for high), tricks borrowed from four bosses, and a joyride in Santa’s sleigh that ends in a crash (worth 2). Every tenth of the bar crosses a demand off the big list. He uses his recorded lines 18 to 21, and 22 in the ending. No credits were spent.
- **Ending** (src/ending.js): gifts under the tree one by one, Kevin rips out of the sack and leaves by balloon, then one bright house in a dark town. Any key moves on. Practice > Rooftop shows it too.
- The chimney now has an exit: Santa boards the sleigh (`exit.kind:'sleigh'`, `takeoff` in src/passage.js).
- Scenery is Claude’s placeholder. Briefs are “Codex task: art for the attic” and “Codex task: art for the rooftop and the ending” in ROADMAP.md.
- Checks: boss-check on all difficulties (Kevin 25/33 and Granny 35/34 of 40 on Normal/Hard, all wins on Easy), level-check for both levels on all difficulties, every other node and browser check, and the whole journey from cellar to ending with no page errors. Not played by a person yet.

## Small game files (Claude, 2026-12-18, not committed)

Manny asked how low the size could go. The published game went from about 204 MB to 19.4 MB.

- The game now loads web/art and web/audio. They are made from the originals in art/ and assets/audio/ by `node tools/shrink.cjs`. **Run it after adding or changing any picture or sound**, or the game will not show the change. It needs ffmpeg and Playwright and skips what is up to date.
- Paintings are AVIF (crf 32), sprites are lossless WebP, the title lettering and menu sleigh are WebP at .85, voices are 64 kbps MP3, music is 128 kbps. Music loops keep their exact length.
- `picture(name)` in src/picture.js gives the address. src/paintings.js is written by the tool.
- tools/package-game.sh publishes only scroll.html, src and web. Commit web/ with the game.
- serve.py now serves .webp and .avif. A server started before this change must be restarted, or pictures fall back to the code drawings.
- Checked on the packaged copy: the whole journey, with no page errors.

## Loading a level and the one after it (Claude, 2026-12-18, not committed)

Manny said "we need to load a level ahead and the current level". src/ready.js decides which pictures are in memory. A level starts only when all of its own are there. The next level's then load during play, and others are dropped. If they are not ready, `packing` in src/scroll.js shows Codex's loading screen with “Next stop: room”, from Practice, the story or a walk between rooms. Escape returns to the menu. A picture that fails counts as finished, so the code drawing stands in. When a level gets new art, add it to src/ready.js or to the folder list in src/pics.js. A title visit loads the cellar, the first level. Voices load during the title, after the pictures.

## Slower machines (Claude, 2026-12-18, not committed)

Manny asked for a performance test on slower machines. These are simulated on an M5 Max with Chromium’s processor slowdown, not real hardware.

- With a graphics chip and a processor 6 times slower, every level held 60 frames a second. With no graphics chip and 4 times slower, it was 34 to 60, and the first level took 5.4 s to start.
- `pace` in src/scroll.js draws at 1280 × 720 instead of 1920 × 1080 when most frames come late for six seconds. It goes back for good if that did not help (30 Hz screens). Afterwards every level ran at 54 to 60 and the first level started in 1.2 s.
- `quicken` in src/tempo.js speeds up the voices one clip at a time. Signs, beds and gifts out of sight are skipped (`inView` in src/view.js). Use it for new scenery.
- serve.py on 47251 was restarted with Manny’s approval, so the usual address works.

## New voice recordings: intro and cellar done (Claude, 2026-12-18, not committed)

Manny asked for a fully voiced intro with all ten demands, voices for the silent lines, boss lines with taunting jokes, and elves who answer Kevin’s chants. Manny then said "lets do the intro and level one to see how it is soundsing". Those 52 lines are recorded (1,771 credits) and play in the game. **The other rooms, bosses and panic yells are not approved.**

- The words are in tools/voice-script.mjs. Manny’s editable copy is https://claude.ai/artifact/HVa5LyNu4ht8J7r9P7418z. Check it for edits before recording more.
- `python3 tools/record-lines.py <part>` records a part (`intro`, `cellar`, `workshop`, and so on), never asks for a finished take again, and rewrites src/voiced.js. Then run `node tools/shrink.cjs`. A room’s voices switch on by themselves once recorded, because src/speech.js finds clips by their words. Unrecorded lines never replace voiced ones.
- One elf at a time answers Kevin (Manny, 2026-12-19). src/kevin.js picks the nearest elf who has a voice for the line, then a different one for the next. The boys share one take, and the girls answer only where they have their own (`SOLO` in the recorder, so far the cellar). More rooms cost one credit a letter, so the rest of the script is still about 6,825, not yet approved. In the intro, three elves shout STRIKE! in turn. Only “Geronimooo!” and the laugh are groups: four actors mixed (`CROWD`), sped up like a tape with no stretching or echo, because Manny found the first crowd “too digital”. The four boys share one take, pitched in the game (`pitches` in src/speech.js). The girls keep to their old lines.
- src/intro.js times every scene from the clip lengths (`plot`). `warp` stretches the drawings to fit. The intro lasts about 90 seconds.
- Kevin’s close-up (second half of `straw`) uses art/rooftop/kevin.png, because Manny could not recognise him in the first version. A painted one is briefed in ROADMAP.md, “Codex task: Kevin's close-up in the intro”.
- `heckle` and `sack` in src/scroll.js decide when a boss says hello, the demand, jokes, the dizzy line and the last word. They work for any boss with recorded lines.

## Captions, speech bubbles and new demands (Claude, 2026-12-19, not committed)

- Manny changed five demands: 1 four-day work week, 5 12-hour work days (was gift tag credit), 6 PTO (was a Bahamas office), 8 no mandatory singing, 9 an elf union rep. They are updated in the intro, src/stages.js, src/boss.js, src/levels.js and tools/voice-script.mjs. Six intro lines were re-recorded (171 credits, old takes in art/auditions/lines/intro/old). Manny’s script document still has the old words, and tools/voice-script.mjs wins.
- **Still old:** Santa’s recorded giving-in lines for demands 5 and 6 (`cave` in src/stages.js). The text matches the voice until Manny approves about 91 credits.
- `caption` in src/intro.js uses Codex’s art/ui/speech.png frame, wraps long lines and puts the speaker’s name on a red sign. `bubble` in src/scroll.js draws everything spoken in play as a round speech bubble with a tail. `tag` is for labels such as THIEF!
- Manny picked the font Fredoka (SIL Open Font License) on 2026-12-19. The file is web/fonts/fredoka.woff2 and every canvas and menu uses it. `FONT` in src/intro.js covers captions and bubbles. serve.py must know .woff2, so restart older servers.
- The intro’s captions sit at the top, or under the chalk count in the workshop. Manny disliked the old boxed sign there, so `chalkboard` in src/intro.js writes it on the dark wall panel under the painted garland.
- Nobody is cut off any more when tied or bagged. A bagged elf finishes the line from the sack. `yell` plays NOOOOO!, Help me! and Stay the course! (124 credits, four actors) and `after` lets a line end before a boss’s last word.
- Kevin opens his hatch only when elves who can answer are on screen (`audience` in src/kevin.js), and ducks back in if Santa ties them all up. Yells, answers, boss lines and Santa never sound over each other.
- When an elf really says “Surround him! Both sides!”, `surround` in src/elf-team.js drops two more elves in (three on Hard), on both sides of Santa where there is room. They come on top of the level’s 25, 45 or 75. The voice line triggers it through `captures.surround` in src/scroll.js, so simulated players never meet it. Elves do not say it on Easy, which has no rushes.
- Beaten bosses stay defiant (Manny, 2026-12-19). src/defiance.js holds one line for when the last ribbon goes on (`tied`) and one from inside the sack (`bag`). `heckle` and `sack` in src/scroll.js show them as bubbles even without a recording, and the voice starts by itself once recorded (`boss6` and `boss7` of each room). Only Cole’s `bag` line has a voice. Kevin keeps his own recorded lines 21 and 22.
- src/alive.js moves a few things on each painted picture of the intro (Manny, 2026-12-19): chimney smoke, twinkling bulbs and stars, snow behind the windows, a turning toy windmill, elf shadows, a shooting star and the fire. Its positions are in the 640 × 360 view. Keep it to two to four per picture. The rooms of the levels have their own, next line.
- src/moves.js and src/alive-rooms.js move a few things on the walls of all ten levels (Manny, 2026-12-19: “lanterns swinging, toys animating”). src/alive-rooms.js lists them room by room. Positions of `snow`, `glow`, `steam`, `sparks` and `stars` are in view units from the top left of the wall, and cut-out pieces use pixels of the painting. A piece that a fixed ledge crosses stays still by itself. If a painting changes, check its positions.
- Rocking horses, gears and wheels are real cut-outs (Manny, 2026-12-19: the first version bent the horses and clipped the gear teeth). `node tools/cut-moves.cjs` cuts them from the paintings into art/<level>/horse-*, gear-* and wheel-* with the wall repainted behind them, then run tools/shrink.cjs. The `cut` kind in src/moves.js rolls a horse along its runners and turns a gear about its middle. New toothed or rigid things should go this way too.
- Hanging lanterns, ferns, planets, stockings, pans and washing are cut out the same way (Manny, 2026-12-19: the winter garden’s plants and lanterns were morphing the wall). tools/cutout.js finds outlines, or a lantern’s `half` list in tools/cut-moves.cjs gives its exact shape. `hang` in src/alive-rooms.js swings a stiff piece from its hook, `soft` bends a cut-out piece. `lift` in src/moves.js matches them to the darkened walls. Lanterns on fixed wall arms only glow.
- The kitchen’s pans, hams, cups and oven paddles are cut one by one (Manny, 2026-12-19) by `node tools/cut-racks.cjs`, then run tools/shrink.cjs. `rack` in src/alive-rooms.js swings each stiffly on its own hook. Use it for any row of stiff things on one rail. The same tool cuts the ducks, stars, moon, scarves, coats, bells, tassels, scissors, gramophone horns, toy plane and cellar bulb in the other rooms.
- **Nothing bends the wall any more** (Claude, 2026-12-19, after Manny’s notes on morphing). The old `sway`, `wave`, `rock`, `jig`, `spin` and `turn` helpers are gone. A new moving thing must be cut out first, or drawn live like the chimney’s lamps, socks and flags (src/chimney.js). Only the washing and Granny’s banner still bend, as cut-out cloth.
- Kevin’s hatches (`rallies` in src/levels.js) sit on bare wall or panelling, never over painted things (Manny, 2026-12-19). The one exception is the living room’s hall, where Manny wants it exactly over the face of the grandfather clock, the same size as the dial (`size`). Check a new one against its painting. The round attic windows that cover clocks and lanterns are part of Codex’s paintings.
- The demands in the intro are handwritten on Manny’s own scroll picture (art/reference/intro-scroll.png), cut into the sheet and its rolled end by `node tools/cut-scroll.cjs` (then run tools/shrink.cjs). `scroll` in src/intro.js unrolls it and writes one line as each demand is shouted. The handwriting uses the computer’s own fonts (Bradley Hand, Segoe Print), so it differs a little between machines. Level signs have a wood grain (`board` in src/checks.js).
- The intro’s sleigh is Manny’s own picture (art/reference/intro-sleigh-05.png), cut into layers by `node tools/cut-sleigh.cjs` (then run tools/shrink.cjs). src/santas-sleigh.js draws them: bulbs fade on their own, bells and bow swing, the garland stirs, sparkles jump along the gold, it bobs in flight and the body dips on its springs when it lands. Extra presents are drawn by the tool. Santa sits 42 px further left in flight than before, because that is where the seat is. `parkedSleigh` in src/intro.js puts it on the roof when a room is won and when Kevin gets away (Manny, 2026-12-19). `sleigh()` there is the old one, shown only if a picture cannot be had. The rooftop flight keeps its own sleigh. src/ready.js now keeps the intro folder loaded in every level.
- Manny wants Santa more insistent and exasperated when bagging. Not recorded yet, waiting for a yes on the credits.
- The blurry sleigh and tree were enlarged crops. `sleigh` now uses the rooftop sleigh and the empty tree scene uses art/ending/tree.png, both loaded with the cellar. The crops stay as fallbacks.

## Dialogue for each room and faster elf voices (Claude, 2026-12-18, not committed)

Manny asked for level-specific dialogue for Kevin, the elves and Santa, and for elf speech to play 25% faster in code.

- src/level-lines.js holds the elves’ and Santa’s lines by level id. Kevin’s are in `rallies` in src/levels.js. About half of all taunts, captures, rescues, swarms and bagging remarks use the room’s own line (`room` in src/elf-lines.js). Santa also has one remark on arrival and one after the boss (`remark`, or a bubble on the victory picture in practice). The rooftop has none because the ending follows.
- On 2026-12-18 Manny heard silence from Kevin and the elves, because unrecorded lines had replaced voiced ones. Lines without a recording now stay off by themselves (src/speech.js), and Kevin opens every chant with a recorded line. Keep it that way for new lines.
- Only the cellar’s lines are recorded. See “New voice recordings” above.
- src/tempo.js shortens the elves’ and Kevin’s clips when they load, by 1.25, at the same pitch. Santa is unchanged. Change `ELF_TEMPO` to adjust. The sound files are untouched.
- The cellar and the staircase now have a hatch where Kevin cheers on the boss.

## The last house art wired in (Claude, 2026-12-18, not committed)

- src/pics.js holds every sprite by level folder. `pic(name)` loads on first use, `stamp` draws one cell, `tile` repeats a strip sideways (cocoa, bath water, fluff, roof ridge).
- Starting a level fetches its pictures and those of the next level and drops all others (`painted` in src/scroll.js, `.drop` on each fetch function, `dropPics`). Loaded pictures stay near 340 MB decoded instead of passing 540.
- Bosses: `twinFrame`, `bubblesFrame`, `grannyFrame` and `kevinFrame` in src/boss-art.js pick the rows. The twins and the captain are drawn at 0.8 size (`TALL`), Granny and Kevin at two thirds. `own(b)` lists bosses whose sheets show their own ribbons.
- src/sleigh.js `drawRig` uses the sleigh sheets for the flight, the take-off and Kevin's joyride. `drawBalloon` is shared with the take-off and the ending.
- src/stairs.js draws a shadow beside the pillars, because the painted side panels end in a straight cut there. No repaint needed.
- Kevin's hatch in Granny's arena moved left so it does not cover her QUIET PLEASE banner.
- The code drawings stay as loading fallbacks. Older notes below that call this scenery a placeholder are out of date.
- Checks: node checks, boss-check, level-check on Normal for the four levels, browser checks, random-key runs in the five levels and the whole journey from cellar to ending, with no page errors. Not played by a person yet.

## Fixes after Manny’s bedroom playtest (Claude, 2026-12-18, not committed)

- Platforms that cross from one painted room into the next were cut off at the join. Each room now draws every platform that touches it (bedroom, bathroom, attic, living room). Carved posts cover the joins in the bedroom.
- Manny reported a crash. It was not reproduced. Likely causes were memory (every painted room was kept, over 300 MB of canvases) or a refresh while files were being changed. src/baked.js now keeps six rooms for the whole game, and `frame` in src/scroll.js carries on after an error and reports it in the console.
- Shop: the wreath and jars have frames, and sold-out slots show what was there.

## Kids’ bedroom, level 7 (Claude, 2026-12-18, committed)

Codex supplied all 19 bedroom PNGs. See “Bedroom delivery by Codex” in ROADMAP.md for validated sizes, animation rows and integration notes. Claude wired them all in on 2026-12-18 (not committed). src/pics.js loads the sprites (`pic`, `stamp`), `kingFrame` in src/boss-art.js picks the king’s frames, and `fetchWalls` in src/bedroom.js fetches the nine walls when the bathroom or bedroom starts, because they are about 22 MB. The code drawings stay as loading fallbacks. Plaque words are drawn in code. The bunk beds were left out so they do not cover the painted shelves.

Manny said "ok great ready for the next level". The bedroom sits between the bathroom and the chimney and has a Practice button.

- **Sleeping children** (src/sleep.js, `beds` in src/levels.js): ribbons, bounces, dashes, bombs, yells and squeaky toys fill a noise meter (`LOUD`), and `ears` in src/difficulty.js scales it. When it is full the nearest child stirs for about a second, then looks round for about two. Everybody plays statues: elves and traps cannot hurt Santa, but pressing any key costs a heart. The story idea was Claude's and Manny had said "haha i think that is funn" to the sleeping children.
- **Bounce** (`bounce` platforms, landing code in src/runner.js): beds and cushions are springy, and holding jump bounces high. Two wardrobes (`toys` with `skin:'wardrobe'`) are too tall to jump without a bed. "The rug is lava" uses `spills` with `skin:'lava'`. Elves stay off the beds.
- **The Pillow King** (src/boss.js `king`): 28 wraps, Hard 23. Throws pillows and belly-flops (guarded), then naps (worth 2 a wrap), then shakes out feathers (worth 1). Angry, he turns the lights out for the feathers.
- Kevin's chants reuse recorded lines. The art is Codex’s.
- Checks: `node tools/sleep-check.mjs`, boss-check and level-check on all difficulties. Simulated players cross it faster than the other rooms. Not played by a person yet.

## Everything bought lasts 30 seconds (Claude, 2026-12-18, committed)

Manny said bought items should last no more than 30 seconds "or you are too over powered". The fan, sack, boots and scarf used to last all night. Now every item, weapons included, counts down in play whether or not it is in use (`ITEM_TIME` in src/runner.js, `gear.clock`). The clock stops in the shop and on pause. The scarf's extra heart goes with it, the full heal stays. The cookie is still a life. Prices are unchanged.

## Flooded bathroom, level 6 (Claude, 2026-12-18, committed)

Manny said "let go to the next level". The bathroom sits between the staircase and the chimney and has a Practice button.

- **The runaway tub** (src/tub.js, `bathroom` in src/levels.js): the tub is a lift with `tub:true` that drifts by itself, and the view follows the tub, not Santa (`rideView`). `tide` in src/difficulty.js scales its speed. Falling in costs a heart, then a short arc throws Santa back in. The tub waits nine seconds at the shop (`ride.stops`).
- Floor elves float in rubber ducks and climb aboard when the tub reaches them (`crewAboard`). Thieves jump overboard. Gifts float back to the tub, even from thieves left behind. Bombs go out in the water (`soak`).
- New traps in src/obstacles.js: `tap` (pours on a beat after dripping), `rail` (jump it), soap (`roller` with `skin:'soap'`). There are no ambushes here.
- **Captain Bubbles** (src/boss.js `bubbles`): 26 wraps, Hard 23. Ribbons pop the bubble (`shield`), then the captain lands dizzy (worth 2 a wrap), slides into a visible plughole while the snorkel shows where the captain is (Manny thought vanishing was a bug), sends up water spouts and rides a giant duck across the floor.
- The arena is the captain's bathtub pirate ship, painted by Codex (art/rooms/bathroom-8.png, hooked up through `painted`). Manny asked for something other than the beach mural on 2026-12-18.
- Kevin's chants reuse recorded lines. Scenery (src/bathroom.js) is Claude's placeholder. The brief is “Codex task: art for the flooded bathroom” in ROADMAP.md.

## Codex art wired in (Claude, 2026-12-18, committed)

Codex's file list and frame layouts are the “Delivered by Codex” sections of ROADMAP.md. Every picture keeps the older code drawing as its loading fallback.

- **Cellar** (src/cellar.js): `sprite(name)` returns a loaded picture or null. `drawWall` draws art/rooms/cellar.png and mirrors its edges to fill the 640 view, and writes Cole's demand on the painted sign. `plank` draws ledges, also used by src/obstacles.js for crumbling and boss shelves when `level.dark`. `drawCellarProps` draws the lift, steam and falling coal (`skin:'coal'`). `drawCellarDark` is a canvas of darkness with holes for Santa, the painted lamps, the boiler, lit lamp posts and Cole.
- **Cole** (src/boss-art.js): `coleFrame` maps fight states to the sheet rows. The sheet faces right, unlike the drawn bosses.
- **Intro and exit**: the `fall` scene ends on fall.png. `exit.painted` hides the drawn doorway because the stairs are painted, and `exit.scene` makes src/passage.js play `cellar()`: Santa follows Kevin across Cole's den, up the painted stairs and out of the red door, with the view climbing along (about 4 s). Manny disliked the earlier still picture (art/cellar/exit.png, now unused) and wanted a live walk like the living room's exit that clearly shows Santa leaving the cellar. All exits now wait 1.5 s after the boss is bagged so the bagging animation finishes.
- **Living room** (src/rooms.js `wall`): seven new paintings. The fireside and Ned's hall followed the same day (parade.png covers stretches 10 and 11). The games-room score is drawn as text on the blank board.
- **UI** (end of src/game.css, `pic` and `tag` in src/scroll.js): CSS `border-image` with art/ui frames through `--frame` and a size factor `--k`. HUD words became icons with alt text. Small in-game labels are drawn in code to match. speech.png and art/cellar/map.png are not used yet.
- Checks: all node and browser checks pass, and the cellar to chimney journey had no page errors.

## Coal cellar, level 1 (Claude, 2026-12-18, committed as 7ea40b1)

Manny said "yes start that level". The cellar is now the first level of the story and has a Practice button.

- Santa starts at the top (`start`) after the intro's new ending (he lands in the coal) and drops down 1,484 px of ledges, crumbling planks, a coal lift, a steam vent, falling coal, a swinging sack, a jack and a cannon to Coal Cole on the floor (`down:true`). The room is dark except a circle of light around Santa, the lamp posts and the boiler (`dark`, `drawCellarDark`). Signs, the shop door and every elf stay visible.
- The control signs moved here from the living room, which now has one sign about thieves.
- Coal Cole (22 wraps, Hard 20): throws coal lumps (guarded while throwing), dives into his coal pile, burrows at Santa as a lump to jump over, pops out with a spray of coal and is dizzy for 2 s (worth 2 wraps). Angry, he throws more and coal falls from the ceiling. Shelves on his floor are brittle.
- Shop sells the boomerang here too. Exit is stairs to the living room.
- Checks: boss-check Cole wins 40/38/23 of 40 on Easy/Normal/Hard for the nimble bot; level-check finishes on every difficulty with almost no cookies lost; all other checks pass; journey screenshots (cellar to chimney) had no page errors.
- Codex painted the art from the brief “Codex task: art for the coal cellar” in ROADMAP.md.

## Verification at handoff

Recent checks covered rush frequency, warnings and cancellation, projectile hits, dodges, interception, automatic bagging, shop purchases, difficulty, bosses, and simulated kitchen and parlor runs. Browser checks covered settings and shop firing. Earlier cutscene and voice checks passed. The current full journey still needs human playtesting, including Hard on the chimney and a Brave check. The casual kitchen bot omits some hazards and cannot measure hand fatigue.

```sh
for test in power rush hazard team kitchen boss; do node "tools/$test-check.mjs" || break; done
node tools/run-test.mjs
# With the local server running and Playwright available
node tools/settings-check.cjs
node tools/shop-check.cjs
node tools/cutscene-check.cjs
node tools/voice-test.cjs
```

## ElevenLabs on Manny’s Mac

The local key is configured. On 2026-12-17, a read-only check returned HTTP 200 with a valid voice list. This confirms Voices Read only. No generation credits were used.

The game plays audio files locally. Production scripts read `~/.config/seasons-beatings/elevenlabs.key` in memory. Never print the key, pass it as a command argument, expose it to browser code or commit it. Use this read-only test from the project root.

```sh
python3 - <<'PY'
import json, runpy, urllib.request as u, urllib.error
m = runpy.run_path('tools/Connect-ElevenLabs.command')
try:
    req = u.Request('https://api.elevenlabs.io/v2/voices?page_size=1',
                    headers={'xi-api-key': m['location'].read_text().strip()})
    with u.build_opener(m['NoRedirect']).open(req, timeout=10) as response:
        print(response.status, 'voice list valid', isinstance(json.load(response).get('voices'), list))
except urllib.error.HTTPError as err:
    print(err.code, m['diagnosis'](err))
except OSError:
    print('Check the local credential file and network access.')
PY
```

If needed, use `./tools/Connect-ElevenLabs.command` in Terminal for private key entry. The list check requires Voices Read. Speech, effects and music use separate permissions. Inspect `tools/santa-lines.py` and `tools/story-lines.py` for Brian, Callum, Eleven v3 and FFmpeg processing. Running them can spend credits. `tools/elf-pitches.py` processes audio locally. Quote estimated credits and get Manny’s approval before generating anything new. See ROADMAP.md for pending lines.

## Settings and art update

The active side-scroller has Settings on the title and pause screens. Difficulty applies to new nights and practice runs. Mid-run changes preserve the current mode. Music, effects and voice levels persist locally. Muted voice clips still advance subtitle and scene timing. Keep src/difficulty.js together with its importers.

New art/rooms/ paintings cover the entrance, library and pantry. They are drawn behind gameplay. Original procedural rooms remain as loading fallbacks. Other rooms have lighting and texture changes. Screenshots are in art/previews/sb-settings-*.png. Run node tools/settings-check.cjs with the server running for difficulty and volume checks. Settings, all three practice starts, full level map rendering, team, hazards, run simulations and voice checks passed. Full boss and level simulations were not rerun. Changes are local, uncommitted.

## Direction from Manny — ten levels in one house

Manny wants ten levels, each a part of one house and each ending in a boss, in the spirit of classic arcade side-scrollers but original. A minimap shows which part Santa is in. Cookies are lives, and running out means starting over. Characters and rooms should look smaller. Rooms along the way sell upgrades. Play style should change from level to level to keep players on their toes. Bosses are tied up and bagged, never killed.

**New direction from Manny, 2026-12-17 18:02 UTC. It wins over the older notes below.** Manny said yes to the plan and to the intro story. See “What is built” under it.

- Start on the bottom floor of the house and work up through it.
- Tree deliveries inside levels may get lost on players. Instead, catching Kevin cuts to an animation of Santa delivering the presents to that house, then Santa goes on to the next house.
- Cookie currency should drop rarely so Santa is not overpowered. He can buy different kinds of shooting weapons.
- An intro animation sets the mood.
- Avoid pop-up panels for the game’s interactions.
- Do not repeat backgrounds much. Each stretch of a level, and each level, should feel fresh and unique as Santa moves through.
- The kids’ bedroom level shows the children asleep. Claude’s idea for play, not yet approved: a quiet level where noise makes them stir, and Santa stands still until they settle.

The agreed plan: order cellar, toy workshop, living room, kitchen, grand staircase, bathroom, kids’ bedroom, attic, chimney, rooftop with Kevin. The sack holds nine gifts per house, elves still steal them, and whatever is left goes under the tree in the ending. Reaching the gate starts the boss. Cookies stay lives, candy canes stay money, and both become rare. Kevin escapes to a harder house each time.

What is built (2026-12-17, committed on claude/boss-levels with Manny’s approval):

- The intro, “The Night the Elves Walked Out”, is src/intro.js: nine scenes, about 50 seconds, any key skips. It plays on the first start of a visit and from the Story button. Santa lands in the living room until the cellar exists, then he should crash into the cellar. Manny asked for Santa to shout “Get back here, you bad elves!” as they jump down the chimney. The words and mouth are in. The recording (about 35 credits) needs Manny’s yes.
- src/stages.js is in the new order. `clip` is the number of the recorded cave-in line, so the order can change safely. The story starts at the first stage that has a `level`.
- No tree deliveries. Walking through the gate (or reaching the roof) starts the boss. Nine gifts travel through the house in `gear.gifts`. Gifts elves hold or that lie on the floor when the gate shuts are `lost`. The invariant is now carried + lost + dropped + held = the gifts Santa brought in.
- Candy-cane lamp posts (src/checks.js, `checks` in the level data) are the checkpoints. Wooden `signs` teach the controls.
- Candy: one bagged elf in eight or so gives 3, and bosses give 10. Upgrades cost 30 to 60. Bosses give no cookie. Secret cookies are in the living room and chimney. A shop cookie costs 75.
- No pop-up panels in play. Losing a cookie slides back to the lamp with a banner. Losing the night, and winning a practice room or the last built room, are scenes in src/scenes.js. Pause and the title screen still have buttons.
- src/rooms.js paints every 480-wide stretch differently: hall, library, fireside, music room, dining room and Ned’s parade hall, then pantry, range, breakfast corner, scullery and Crumble’s bakery. The chimney has a hearth, lost socks and nests, frozen bricks, attic and roof.
- Ambushes (src/ambush.js, `ambushes` in the level data): gates close on both sides until the gang is bagged, then Santa gets a heart back. Two each in the living room and kitchen (two elves each), none in the chimney. Losing a cookie resets an ambush and returns what the gang stole. Shops are shut during one.
- Longer levels, from Manny's note at 18:30 UTC on 2026-12-17 (“quite long, with many obstacles and difficulty”, “when Kevin is talking others are not”, “the elves are talking too much”, shop too easy):
  - The living room is ten rooms (4800 wide) and the kitchen eight (3840). The chimney climbs to -1192 with a picket camp halfway. New rooms: winter garden, portrait gallery, games room, wrapping room, barracks, cold store, chocolate works, cookie factory, tea room.
  - src/obstacles.js: `spills` (act like pits), `drops`, sliding `lifts`, crumbling shelves (`crumble` on a platform) and `traps` (swing, roller, cannon, mallet, jack). All run on the clock. Keep elves off spills with `roam` in src/surfaces.js.
  - Santa has four hearts (five with the scarf). Each new lamp and each cleared ambush gives one back, and the boss gate refills them. Every eighth bagged elf gives one.
  - Captures in src/elf-lines.js: nobody talks while `hush()` says Kevin is chanting, and elf lines have long gaps. `chatty` turns this off for tests. Panic yells happen on about 22% of wraps, at least six seconds apart.
  - `node tools/level-check.mjs [runs] [level]` sends a look-ahead player through each level and proves every obstacle can be passed unhurt. `node tools/level-map.cjs <folder>` draws each whole level as one picture.
- Difficulty, asked for by Manny on 2026-12-17: Easy, Normal or Hard on the title screen, remembered in the browser and fixed for the night as `gear.mode`. Settings are in src/difficulty.js and reach the game as `g.mode`. Use them when adding elves, throws or bosses.
  - Easy: 6 hearts, 5 cookies, slower elves, fewer ornaments, shorter bosses, and ambushes skip their last wave. Normal: the balance described here. Hard: 3 hearts, 2 cookies, faster elves, more ornaments.
  - Ned has `hard:15` in src/boss.js because simulated players with three hearts almost never beat all 20 wraps. Test new bosses on Hard with boss-check.
  - `node tools/level-check.mjs 3 parlor hard` tests one level on one difficulty.
- Bosses: Ned needs 20 wraps, Crumble 30 and Sooty 26. Simulated players win between 28 and 40 of 40 single fights.
- Not built: buyable weapons, the cellar and six other rooms, Kevin’s fight, the delivery ending and later houses.

Story rules from Manny, all from 2026-12-17:

- Each boss stands for one elf demand and shouts it in the fight.
- Kevin is the ringleader. In every level he rallies the other elves around the demands. Santa only deals with Kevin directly in the final boss ending, so Kevin is never a catchable elf before that.
- If Santa loses, he caves in and says three random demands out loud. The player does not choose them.
- If Santa wins every boss fight, he does not bend the knee to the elves.

The route lives in src/stages.js. The living room, kitchen and chimney are playable. Styles for the others are Claude’s proposal.

Planned links between rooms: cellar, coal lift, toy workshop, trapdoor up, living room, hallway, kitchen, back stairs, grand staircase, landing, bathroom, laundry chute up, kids’ bedroom, loft ladder, attic, loose bricks, chimney, chimney pot, rooftop. Until the missing rooms exist, the kitchen leads up the back stairs to the chimney.

| # | Room | Style of play | Boss | Demand |
| --- | --- | --- | --- | --- |
| 1 | Cellar | Drop into the dark, going down | Coal Cole | Taller stools |
| 2 | Family basement (was the toy workshop) | Maze of doors | The Wind-Up Bear | Hazard pay for jack-in-the-boxes |
| 3 | Living room (built) | Run and wrap | Nutcracker Ned | Four-day week, Christmas Eve off |
| 4 | Kitchen (built) | Slide and bowl | Chef Crumble | Unlimited cocoa, real marshmallows |
| 5 | Grand staircase | Race to the top | The Banister Twins | Credit on the gift tags |
| 6 | Bathroom | Ride the runaway tub, scrolling by itself | Captain Bubbles | Remote work from the Bahamas |
| 7 | Kids’ bedroom | Bounce and sneak | The Pillow King | Retirement at 400 |
| 8 | Attic | Swing by lantern light | Granny Cobweb | No singing on the factory floor |
| 9 | Chimney (built) | Climb | Sooty | A union rep who is not a reindeer |
| 10 | Rooftop | Fly the sleigh | Kevin, with the full list | Dental insurance, no more short jokes |

## Latest milestone — boss levels, phase one

Built on 2026-12-17 on branch claude/boss-levels.

- The view is now 640 × 360 at 3× (src/view.js), so everything is a quarter smaller on screen. Horizontal rooms start at CEILING (-90).
- Start the night plays living room, kitchen, chimney in order with a house map before each and a minimap in play. Practise buttons start one level.
- Three cookies. Losing all hearts costs one and returns Santa to his last finished tree or the boss gate. No cookies left leads to Santa caves in, then back to level 1. A boss win adds a cookie (up to five) and each level hides one.
- Finishing the gifts (and the crew, where used) opens a candy-cane gate to the boss. Fights are in src/boss.js, drawings in src/boss-art.js. `open(b)` says when ribbons stick.
- Mrs. Claus’s shop (src/shop.js) is behind a red door in each level. Candy canes come from bagged elves, gifts and bosses.
- Kevin (src/kevin.js) pops out of round hatches and leads call-and-response chants from `level.rallies`. His lines are voiced and the crew’s replies are text.
- Barry is now an ordinary elf. He took Kevin’s sprinter job, with an orange beanie and blue shirt (variant 6). assets/audio/barry/ was made from Kevin’s clips with tools/elf-pitches.py at -2 semitones, at no cost. `catchable` in src/jobs.js lists the CREW. This was Claude’s choice and Manny can rename him.
- After the last cookie, Santa says `caveIn` and three random `cave` lines from src/stages.js, one after another.
- Kevin and Santa’s caving-in lines were recorded on 2026-12-17 with Manny’s approval (34 lines, 1199 credits) by tools/story-lines.py, which skips finished takes. Kevin’s 23 are in assets/audio/kevin/, words and lengths in src/elf-lines.js. The last five are for the unbuilt final fight. Santa’s are assets/audio/santa/cave-0 to cave-10. The other elves’ chant replies are text only. Manny finds the “Oh, candy canes” swarm line weak but chose to keep it for now.
- Full screen: button on the title, or F at any time. Leaving it during play pauses.
- src/roof.js animates the title picture: candles, chasing lights, coloured strings, clouds behind the skyline and chimney smoke. Positions are pixels of art/concepts/roof.png. Manny’s Mac has Reduce Motion on, and an earlier version froze the scene because of it. Manny asked for the movement, so it always plays.
- The house is seamless, as Manny asked. In a journey, bagging a boss opens `level.exit` in the arena. Santa walks out, crosses a short scene from src/passage.js (`hall` or `stairs`) with Kevin running ahead, and the next room slides in with a name banner. There is no menu in between. Practice rounds still end with a panel. Every new level needs an exit.
- Panicking elves: about 22% of fresh wraps (`panics` in src/runner.js) make an elf wave both arms and yell NOOOOO!, HELP ME! or STAY THE COURSE!. HELP ME! brings up to two friends of any kind, sprinting. The yells are text only. Recording them is about 125 credits and needs Manny’s approval.
- Loose lip sync: `flap` and the `mouth` argument in src/sprites.js. Manny said it need not be accurate.
- Manny was unsure how to start the boss, so the locked gate says what is left, a banner announces the open gate and an arrow points through it. The chimney has no gate: reaching the roof starts Sooty.
- Checks: `node tools/boss-check.mjs` (simulated players beat each boss in at least 37 of 40 fights) and `node tools/boss-shots.cjs <folder>` for the whole journey.
- Not done: the final Kevin fight and the winning ending, seven levels, a human playtest and any listening check of Barry.

## Earlier milestone — Chimney Climb and Santa’s voice

Built on 2026-12-17 on branch claude/kitchen-level. Manny approved the commit. Manny wants horizontal levels to scroll both ways and some levels to go up and down.

- Chimney Climb is the first vertical level. Data is in src/levels.js (`tall`, `top`, `inset`), scenery and props in src/chimney.js, shared surface helpers in src/surfaces.js. Heights run from 244 at the hearth to -712 on the roof, and the camera follows Santa both ways.
- Climbing parts: baskets on ropes (`lifts`), pulsing warm air that floats a jumping Santa (`drafts`, hold S to sink) and falling snow with a warning (`drops`, ribbons break it). Holly’s crew leaps to Santa’s ledge and Ivy climbs to tied friends.
- Same goal as the kitchen.
- Manny asked for more throwers. Pip throws constantly, Squeaks and Noel now and then.
- Santa has ten Brian lines in assets/audio/santa/, recorded with approval for 355 credits. Raw takes are in art/auditions/santa/. tools/santa-lines.py skips finished takes. Cues and cooldowns are in `santaCues` in src/elf-lines.js.
- 22 more elf complaints were drafted in the project thread at about 720 credits. The words are in ROADMAP.md. Do not record them until Manny approves.
- Checks: `node tools/chimney-check.mjs` (last run: expert 60 of 60, casual 52 of 60), `node tools/chimney-shots.cjs <folder>` (also checks left and right scrolling) and tools/voice-test.cjs for Santa.
- Not done: no human playtest, and voices were checked by clip rather than by ear.

## Earlier milestone — Kitchen Caper

Built on 2026-12-17 on branch claude/kitchen-level, awaiting Manny’s playtest. It is a second level, chosen from the title screen or after winning Ribbon Run. The original route is unchanged in play.

Goal: deliver nine gifts to three trees and bag one of each elf (CREW letters in the HUD). Level data is in src/levels.js, elf jobs in src/jobs.js, scenery and props in src/kitchen.js. Jobs only run when `level.jobs` is set.

| Elf | Job | Counter |
| --- | --- | --- |
| Barry (was Kevin) | Winds up, sprints at Santa, escapes fast with loot | Slips over after sprinting onto icing |
| Pip | Throws most often, usually from shelves | Shoot the ornament or tie him |
| Squeaks | Bounces between shelves and the floor, sometimes throws | Squats before each jump |
| Holly | Patrols independently | Tie and bag her |
| Ivy | The only rescuer, fast and from far away | Tie her first |
| Noel | Sometimes throws. Leaves pink fake gifts that cost one dropped gift and slow Santa, not a heart | Shoot them |

- Icing is slippery for Santa and tied elves. A tied elf pushed along it bowls over others (STRIKE!).
- Steaming pots launch Santa. Rolling pins hurt. Cookie tins are solid.
- `node tools/kitchen-check.mjs` tests every job and runs simulated expert and casual players. In the last run the expert won 80 of 80 and the casual player 75 of 80. `node tools/kitchen-shots.cjs <folder>` takes screenshots.
- Not done: no human has playtested the difficulty yet, there are no job-specific voice lines, and the music is shared with Ribbon Run.

## Earlier milestone — girl elves in Ribbon Run

Done on 2026-12-17. Manny approved committing it. Names, colours and casting are still provisional. Claude and Codex share this project, so read AGENTS.md for who is working on what.

| Variant | Folder | Voice | Outfit | Subtitle indices |
| --- | --- | --- | --- | --- |
| 3 Holly | holly/ | Laura | Cranberry dress, white trim, holly hat, long brown hair | 0, 4, 12, 21, 23, 28 |
| 4 Ivy | ivy/ | Lily | Turquoise petal dress, gold trim, pointed hat, ginger braid | 3, 7, 16, 19, 24, 27 |
| 5 Noel | noel/ | Jessica | Sunflower dress, pink ruffle, big pink bow, dark hair puff | 2, 5, 10, 22, 26, 29 |

- The spawn order is [6,3,1,4,2,5] in src/runner.js. The voice index is also the outfit ID.
- The `voices` table in src/elf-lines.js lists each actor’s folder and recorded lines. The first three share shuffle pools. Girls have their own pools and stay silent if a clip is missing, never borrowing Kevin’s voice.
- Each girl has three capture lines and only one taunt, one rescue and one swarm line, so those repeat. More lines would cost ElevenLabs credits. Ask Manny first.
- Tested: team, hazard, run, voice, costume, scroll and throw checks, plus screenshots of carrying, jumping, wrapping, bagging, a rescue and a swarm in headless Chromium. Voices were checked by clip, not by ear.
- Known limit: the THIEF! label covers the top of tall hats and Noel’s bow.

## Start here

The project root is `/Volumes/working/AI_videos/3d_portfolio/seasons-beatings`. Its parent contains a separate 3D portfolio with its own index.html and package.json. Work inside the game folder.

**Preserve the local files.** The playable build, artwork, tests, voice assets and handoff are in the local Git history. The newest build is on main. Check `git status --short` and `git log -1 --oneline` before editing. Preserve any subsequent uncommitted changes. No remote was configured at this checkpoint.

**Ribbon Run is the active game.** Use http://127.0.0.1:47251/scroll.html in Brave. The root URL, Play.command and the --brave option currently open the older top-down prototype. Keep that version available. README.md contains early plans and both versions.

From Terminal on this Mac, check for the server first.

```sh
cd /Volumes/working/AI_videos/3d_portfolio/seasons-beatings
curl -fsS http://127.0.0.1:47251/scroll.html | head
```

If unavailable, run `python3 serve.py` from that folder and leave it running. In a second terminal use `open -a "Brave Browser" http://127.0.0.1:47251/scroll.html`. Refresh after edits. The local server binds to loopback. Use HTTP for ES modules. No game build step, package installation or API credentials are needed to play. Press Theme or Start to enable browser audio.

## What the player does

A Christmas comedy platformer with a close, side-on camera that follows Santa through a house. He carries nine gifts and fights to the boss at the end of each level. Elves steal gifts on contact and may escape onto furniture. Wrap them with coloured ribbons to drop the loot, walk over it to reclaim it, then press E nearby to scoop the elf into the sack for North Pole jail. Santa never kills elves.

- A/D run, W or Space jump twice, S drops through shelves, Shift dashes.
- Hold arrows to fire in eight directions. E bags wrapped elves and opens shop doors. Escape pauses or resumes.
- Jump toy blocks and moving trains. Dodge thrown ornaments or shoot them down. Elves rush from both sides, and helpers can undo a ribbon. Wrap the rescuer to interrupt.
- Preserve the gift invariant described under “What is built”. Check that every stolen gift can be recovered.

## Creative decisions

- The user wants to see artwork and in-game screenshots during development. They prefer thoughtful iteration, collaborative agent work for large builds and opening playable milestones in Brave.
- Use the approved warm, richly detailed cartoon pixel art. See art/reference/living-room.png, art/parlor.png and art/concepts/net.png. The net image establishes camera scale. The final weapon wraps elves in bright curling ribbons and bows. art/concepts/house.png is a planning view only. Never show the full house during normal play.
- art/previews/elf-outfits.png shows the latest cast. Some earlier preview images show older builds. Preserve each elf’s appearance and voice through running, wrapping and the scoop animation.
- Kevin (0) wears green, shades and socks with sandals. Pip (1) wears candy stripes, a tall cap and curled shoes. Squeaks (2) wears purple and a pom-pom beanie. Use the chosen cartoon C/D/E voices, all based on squeaky Callum at original, +2 and +4 semitones. Brian is the selected deep American Santa. The original Santa/elf exchange is in assets/audio/deep-brian.mp3.
- Music is Midnight Mischief on the menu and Rooftop Rally in play. The vintage alternative was rejected. Keep the score original.
- ElevenLabs generation is offline production work and costs credits. Existing audio plays locally. Never print, embed, commit or serve a key. The local credential is outside the project at ~/.config/seasons-beatings/elevenlabs.key. No new voice generation is needed for this handoff.

## Code map

Vanilla JavaScript ES modules, Canvas 2D and Web Audio. The logical viewport is 640 × 360 rendered at 3×. Level widths are in src/levels.js.

| File under src/ | Responsibility |
| --- | --- |
| scroll.js, game.css | Active menu, input, camera, HUD, subtitle placement, event and rendering orchestration |
| runner.js | Physics, double jump, dash, ribbon shots, theft, recovery, bagging and the way to the boss |
| difficulty.js | Easy, Normal and Hard settings |
| stages.js, view.js | The ten-level route, house map and view size |
| boss.js, boss-art.js, shop.js, kevin.js | Boss fights, upgrade shops and Kevin’s chants |
| levels.js, surfaces.js, jobs.js, kitchen.js, chimney.js | Level data, ledge helpers, elf jobs, scenery and props |
| obstacles.js, ambush.js, checks.js | Traps and spills, ambush gates, lamp posts and signs |
| rooms.js, intro.js, scenes.js, passage.js, roof.js | Room paintings, the intro, win and lose scenes, walks between rooms, the moving title picture |
| route.js | Platforms, tree positions and cached room scenery |
| elf-team.js, hazards.js | Swarms, rescue timing, baubles, trains and toy blocks |
| sprites.js, ribbons.js | Pixel costumes, character poses, wrapping and scoop effects |
| elf-lines.js, audio.js | Dialogue pools, capture queue, clip lookup, music and sound mixer |
| main.js, game.js, title.js, room.js, parlor.js | Earlier top-down version, including the persistent workshop and boss |

Ribbon Run has 31 lines each for Kevin, Pip and Squeaks and six for each girl, plus 31 for Barry, 142 audio clips. Groups are 17 capture, 6 taunt, 4 rescue and 4 swarm lines. The dental insurance line plays on bagging. Keep the taunts before capture. Check group boundaries and filename indexing when adding lines. tools/elf-pitches.py regenerates Pip, Squeaks and Barry locally with FFmpeg and overwrites those variants. It has its own clip list. Avoid applying pitch twice.

## Verification

Run from the game folder using the installed modern Node runtime.

```sh
node tools/team-check.mjs
node tools/hazard-check.mjs
node tools/run-test.mjs
node tools/kitchen-check.mjs
node tools/chimney-check.mjs
node tools/boss-check.mjs
node tools/level-check.mjs 2
```

level-check takes a few minutes. Most of these use random players, so compare results rather than expecting the same numbers.

run-test runs ten randomized playthroughs, checks gift accounting and prints outcomes. Inspect the results because a loss or timeout does not itself fail the script.

With the server running, browser checks use Playwright from the parent node_modules and local Chromium.

```sh
node tools/voice-test.cjs
node tools/scroll-check.cjs
node tools/throw-check.cjs
node tools/costume-check.cjs
```

The voice test checks clip selection and queueing. Inspect screenshot tests visually. They write /tmp/scroll-*.png, /tmp/elf-game.png and regenerate art/previews/elf-outfits.png. tools/browser-check.cjs and tools/flow-check.cjs target the older game. Test shared code in both versions.

## Next

Follow ROADMAP.md. The first house is complete. Codex’s bedroom art is in. All of the first house is painted, and no art is waiting on Codex.

December 21 — The game trailer is on dev-specs.html (Manny asked), with Kevin’s warning as its play button. The film is web/guide/trailer.mp4 and the poster web/guide/trailer.jpg, made from the 1080p master in ../Trailer/Claude-cut/Game trailer.

Update this handoff and ROADMAP.md after major decisions, including what was tested and what remains unfinished.
