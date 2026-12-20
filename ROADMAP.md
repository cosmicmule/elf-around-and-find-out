# Elf Around & Find Out! — roadmap

Updated December 17, 2026. Start with [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md). Manny’s latest instructions take precedence. The repository folder retains its original name.

## Level opening performance

Test both rows of Practice on iPad Safari, then play through the staircase into the bathroom and directly through Practice. Check the first few seconds, voices and tub movement. No changes to elf spawn timing.

## Loading screen — December 18

Manny wants the loading screen to look like the home page from the first frame. Keep just the moonlit village, title, “Tie ’em up. Bag ’em. Save Christmas.” and a looping candy-cane stripe where Play Game and Practice will appear. Keep all controls hidden and inactive during loading. No extra caption or percentage. The earlier elf and sack drop is an unused concept.

- The local scroll.html preloads art/boot-moonlit.png (384 × 216) and art/boot-wordmark.png (432 × 144), about 102 KB combined. Match the menu’s .landing layout if title sizing or positioning changes.
- The stripes indicate activity. The loader waits for menu initialization and the full-size moonlit.png and wordmark.png decode attempts, not every level or audio file. Crossfade in place over 350 ms, then reveal controls. Reduced motion skips the animation.
- Verified in Chromium with a delayed title image and reduced motion. Include scroll.html and both boot PNGs in the next build. Check the published URL with a cold cache after deployment.

## Current playable build

Touch + Controller release. The dev page includes touch and pairing screenshots in web/guide/. First play on a touchscreen opens an input chooser. Home and Pause offer Input options. Bluetooth pairing stays in OS settings, then the game tests the controller. Touch uses a movement stick, hold or drag to shoot, Jump, Dash, Swap and Use. Practice moved to Controls. Run tools/touch-check.mjs and tools/controller-check.mjs with GAME_URL set to the local scroll.html. Chromium simulated phone, tablet and controller checks passed. Verify Safari, physical pairing and thumb reach on devices before claiming mobile compatibility.

Controller + Gift Rescue release. Standard gamepad input, setup, menus and reconnect are included. Wrapping a thief restores the gift immediately. Escaped gifts cost 150 canes at the shop, once per room. Removed loose presents, decoys and the duplicate chimney sleigh. Browser controller simulation and thief checks passed locally. Physical phone and iPad testing remains.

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

## Art requests for Codex (Manny, 2026-12-18: Codex makes new art, Claude uses placeholders)

**For Codex: keep delivering PNGs into art/ as before, then run `node tools/shrink.cjs`. The game loads the small copies it makes in web/.**

**Status 2026-12-18 (Claude): everything Codex delivered for the first house is in the game, including the staircase, bathroom, kitchen, attic, rooftop and ending. No art request is open.**

Claude draws placeholders in code so features can ship. Codex replaces them with finished art in the approved style. Add each request here as it comes up.

| For | Placeholder now | What Codex should make | Where it is drawn |
| --- | --- | --- | --- |
| Candy-cane boomerang | A small striped hook drawn pixel by pixel (`cane()` in src/shop.js), spinning in flight | A spinning candy-cane boomerang sprite (about 8 frames, roughly 16 px across at game scale) and a matching shop icon | `cane()` in src/shop.js, used by src/scroll.js and the shop |
| Breaking arena shelves | Plain wooden planks with drawn cracks (`drawShelves` in src/obstacles.js) | Shelves that match Ned's parade hall and Crumble's bakery, in four wear stages plus falling pieces | `drawShelves` in src/obstacles.js |
| Snowball launcher | A white pixel snowball (`snow()` in src/shop.js) and a frost ring in src/hazards.js | A snowball sprite, a burst-and-frost effect and a shop icon of a little launcher | `snow()` in src/shop.js, the `frost` pop in src/hazards.js |
| Gumdrop popper | Coloured pixel gumdrops (`gum()` in src/shop.js) | Gumdrop sprites in four colours with a squash on each bounce, and a shop icon | `gum()` in src/shop.js |
| Festive UI frames | Plain dark navy boxes with gold borders | Gingerbread frames with icing and snow, see “Codex task: gingerbread UI frames” | src/game.css, src/scroll.js |
| Coal cellar (level 1) | Code drawings in src/cellar.js and `cole()` in src/boss-art.js | See “Codex task: art for the coal cellar” below for the full brief | src/cellar.js, src/boss-art.js, src/intro.js |
| Ned, Crumble and Sooty's new moves | Drawn in code in src/boss-art.js | Optional polish: toy soldier, rolling pin, embers, icing flood, soot cloud and little Sooty | src/boss-art.js |

## Santa's sleigh for the intro (done by Claude, 2026-12-19)

Manny's approved picture is art/reference/intro-sleigh-05.png. tools/cut-sleigh.cjs cuts it into moving layers in art/intro/ and src/santas-sleigh.js puts them together. The rooftop level, the winning picture and the ending still use the older sleigh. Nothing is needed from Codex.

## Codex task: Kevin's close-up in the intro (Manny, 2026-12-19)

Manny could not tell that the close-up was Kevin. Claude replaced the blown-up 1-pixel elf with the bigger drawing from art/rooftop/kevin.png, a name card and a megaphone that pops into his hand. That version works in the game now. A painted close-up would be better still, because the sheet is enlarged about five times here.

The scene is the second half of `straw` in src/intro.js, about 16 to 20 seconds into the story. Kevin says “That’s it. Where’s my megaphone?” and then has it.

- `art/intro/kevin-close.png`, RGBA, four frames of 1200 × 960 in a row (4800 × 960), drawn at a third of that size in game. Same style and pixel size as art/cellar/fall.png.
- Kevin from the belt up, three-quarter view facing right, filling most of the frame, with the whole hat and both ears inside it. Nothing cropped except at the belt. Keep his design exactly: green jacket with gold buttons, green cap with a red and white band and a gold bell, black sunglasses with blue glints, pointed ears, cocky half smile.
- Frame 0: fed up, mouth shut, shades on, one arm out for the megaphone. Frames 1 and 2: the same pose, mouth half open and wide open, for talking. Frame 3: red and gold megaphone raised beside his mouth, not covering the face.
- Head, hat and shades stay in exactly the same place in all four frames. Clear dark outline, no background, no text and no letterbox. Code draws the workshop, glow, name card and captions.
- Run `node tools/shrink.cjs` afterwards. The folder art/intro is new, so add `intro` to `folders` at the top of that file. Claude hooks up the picture.

## Codex task: gingerbread UI frames (Manny, 2026-12-18)

Manny finds the plain dark boxes dull and chose gingerbread frames with white icing piping, topped with snow, for the whole UI. Manny may bring Midjourney images as reference. Keep it original and in the game's warm cartoon pixel art.

- **Look.** Warm gingerbread (#b8793f with darker #8d5130 edges), thick white icing piping along the border with little loops at the corners, a lumpy snow cap on top with two or three short icicles, an occasional red or green gumdrop or holly berry stud. The inside of each frame is a dark cocoa brown (about #2a1418) so cream and gold text stays readable.
- **Pieces, as 9-slice PNGs at 2× game scale** (game is 640 × 360): a small HUD counter frame (inner area about 60 × 18 game px), a wide banner frame for the level title card (about 230 × 46), a subtitle and speech frame (stretches sideways, 16 px tall inside), the boss-bar frame (about 335 × 16 inside, with a candy-cane stripe fill and a dark empty track), a button in normal, hover and pressed states, a pause and settings panel frame, and the minimap frame. Each 9-slice needs corners that do not stretch and edges that repeat cleanly.
- **Icons, 16 × 16 game px:** heart (red glass ornament, full and empty), cookie, candy cane, gift, bagged elf, pause (a little present).
- **Where they go:** the HUD and panels are HTML and CSS in src/scroll.js and src/game.css, so Claude can apply the frames with CSS `border-image`. The in-canvas boss bar and banners are drawn in src/scroll.js. Put files in art/ui/.

### Delivered by Codex — UI

Wired into the game by Claude on 2026-12-18.

All 18 files in `art/ui/` are RGBA PNGs. Dimensions below are source pixels. Display at half size for 640 × 360. Each frame is a single 9-slice, including the cocoa center. Slice top/right/bottom/left at **30/28/26/28** source px. CSS example `border-image: url(...) 30 28 26 28 fill / 15px 14px 13px 14px / 0 round` at game scale. Keep corners fixed. For the usable interior allow 20 px left/right, 26 top and 18 bottom in source units, with extra clearance at the corner studs.

| Frame | PNG size | Interior in game units |
| --- | --- | --- |
| hud.png | 160 × 80 | 60 × 18 |
| banner.png | 500 × 136 | 230 × 46 |
| speech.png | 280 × 76 | 120 × 16 |
| boss.png | 710 × 76 | 335 × 16 |
| button.png, button-hover.png, button-pressed.png | 212 × 92 each | 86 × 24 |
| panel.png | 660 × 416 | 310 × 186 |
| minimap.png | 316 × 184 | 138 × 70 |

`boss-track.png` and `boss-fill.png` are 670 × 32 each. Draw at (20,26) inside boss.png. Clip the striped fill to progress from the left. Both are single strips, not frames. Icons are single 32 × 32 images, rendered at 16 × 16 each. Files are `heart.png`, `heart-empty.png`, `cookie.png`, `cane.png`, `gift.png`, `elf.png` (bagged) and `pause.png`. No runtime wiring in this pass.

## Codex task: art for the coal cellar, level 1 (Manny, 2026-12-18)

Manny asked for detailed notes on what each cellar asset should look like. The cellar is playable now with code placeholders in src/cellar.js and src/boss-art.js. Do these after the living-room paintings unless Manny says otherwise. Keep everything original, in the approved warm, richly detailed cartoon pixel art (see art/reference/living-room.png, art/parlor.png and the chimney paintings) and at the same camera scale as art/concepts/net.png. Santa is about 46 px tall in game, elves about 30 px.

**Mood.** A cosy-spooky Christmas cellar at midnight, not a horror cellar. Cold blue-violet stone, warm amber pools from lamp posts and the boiler, coal dust hanging in the air, old pickle jars, a forgotten sled and tangled fairy lights nobody has used in years. It should feel like the first step into the house: a little scary, a little funny. The game draws its own darkness on top (a circle of light around Santa), so paint the room fairly bright and readable. The game darkens it.

**1. Cellar shaft painting** (replaces `drawCellar` in src/cellar.js)
- One tall painting, 960 × 2968 px (2× the 480 × 1484 game area, from y = -1240 at the top to the floor at 244). Name it art/rooms/cellar.png. If one file is too big, split it into four stacked 960 × 742 pieces, cellar-1.png (top) to cellar-4.png (floor).
- Top quarter: the coal chute Santa crashed down (left, around x 60 to 130 in game units) with a heap of soot under it, a dusty storage loft with crates, an old wooden sled and a box of tangled Christmas lights.
- Second quarter: pantry shelves of pickle and jam jars, cobwebs with tiny frost on them, a hanging bare bulb (unlit), barrels.
- Third quarter: the boiler room. A big riveted iron boiler on the right (about x 380 to 470, y -600 to -440) with a glowing fire door, pipes and gauges, and the steam vent that pushes Santa up (x 396 to 432, y -560 to -440). A rope-and-pulley coal lift basket hangs around x 200 to 264, y -620 to -500.
- Bottom quarter: Coal Cole's den. Heaps of coal against both walls, a scuffed workbench far too tall for an elf with a sad little stool beside it (the joke behind his demand, "stools tall enough to reach the workbench"), a hand-painted sign reading "COLE'S COAL. NO SANTAS", and the cellar stairs up on the right (x about 380 to 430) that lead to the toy workshop.
- Leave the ledge rows plain, because the game draws the wooden ledges itself. The ledge positions are the `platforms` list of `cellar` in src/levels.js. Keep the area just above each ledge clear of busy detail so elves read well.
- Side walls: rough brick pillars at the edges (x 10 to 28 and 452 to 470), stone blocks in between, a few arches.

**2. Cellar ledges** (replaces `ledge()` in src/cellar.js)
- Old wooden planks on iron brackets, dark oak with a warm top edge. Three kinds: sound (normal), crumbling (cracked, coal dust leaking, used for `crumble` ledges) and the three boss-floor shelves, which wear out in four stages (fine, cracked, splitting, broken pieces), same rules as the other arenas.
- Tile pieces 16 px high at game scale (32 px at 2×): left end, middle (repeatable), right end, bracket.

**3. Coal Cole, the boss** (replaces `cole()` in src/boss-art.js)
- A grumpy, round lump of coal elf, about 40 px wide and 62 px tall in game (80 × 124 px at 2×). Coal body with faceted shiny highlights, glowing ember-orange eyes, a soot moustache, stubby legs, a dented yellow miner's helmet with a working headlamp, and a coal shovel nearly as tall as he is. Short and stubborn. Funny, not frightening.
- Poses, each 2 to 4 frames: `ready` (shovel on shoulder, glaring), `throw` (scoops and flings coal), `dive` (jumps into his coal pile), `burrow` (only a moving lump of coal with the helmet lamp poking out, about 16 px tall), `pop` (bursts out of the pile, coal flying), `dizzy` (eyes spinning, helmet crooked), `tied` (wrapped in ribbons like the other bosses) and a shouting mouth for his demand.
- His coal pile: a heap about 50 px wide that he sinks into and rises from.
- Coal lump projectile: 10 × 8 px, three variations, with one tiny ember fleck. A falling-coal warning: a dusty shimmer on the ceiling.

**4. Coal lift and steam vent** (now drawn by `drawClimb` in src/chimney.js, which the chimney also uses)
- A cellar version of the basket lift: a riveted iron coal bucket on chains, 64 × 18 px. A floor grate for the steam vent, 36 px wide, with steam wisps (4 frames).

**5. Intro ending** (the `fall` scene in src/intro.js, now a flat coal heap)
- One 640 × 360 frame (1280 × 720 at 2×): Santa lands bottom-first in a coal heap at the foot of the chute, a big puff of soot, his hat askew, the sack landing beside him, the dark cellar behind lit only by the light from the chute. Caption: "THUMP. Straight down the coal chute, into the cellar."

**6. Title card and house map**
- The level banner already says "1 · CELLAR". Optional: a small coal-cellar icon for the house map box.

When finished, tell Claude which files exist so `drawCellar`, `ledge`, `cole` and the intro can load them, keeping the code drawings as loading fallbacks.

### Delivered by Codex — cellar

Wired into the game by Claude on 2026-12-18.

The full RGB wall `art/rooms/cellar.png` is 960 × 2968. Draw at (0,−1240), 480 × 1484 game px, behind gameplay. Keep the darkness pass, moving platforms, signs and collision geometry in code. The wall has a blank sign for the demand text. The painted boiler is decorative and sits lower than the vent. Anchor steam to the draft coordinates, independently of the artwork.

All rows and columns below are zero-based. All remaining files are in `art/cellar/`. Sizes are source pixels. Use nearest-neighbor at half size with no gutters. Sprite files are transparent RGBA.

| File | Size | Frame layout |
| --- | --- | --- |
| cole.png | 768 × 1280 | 4 columns × 8 rows of 192 × 160. Rows in order ready, throw, dive, burrow, pop, dizzy, tied, shout. Play each left to right. Use shout for the demand. Right-facing, mirror around foot anchor (96,154) within each frame. Draw the full cell at 96 × 80 game px offset (−48,−77) from feet. Extra space is for shovel, debris and stars. Retain the current hitbox. Dive and pop include the sink motion, so avoid doubling it. |
| ledges.png | 128 × 192 | 4 columns × 6 rows of 32 × 32. Columns left end, repeatable middle, right end, bracket. Rows sound, crumble, then boss wear 0–3 (intact, cracked, splitting, fragments). All three boss shelves share the four stages. Draw bracket below planks. |
| pile.png | 100 × 40 | Single heap, bottom center. Skip the extra heap when baked into Cole's burrow. |
| lumps.png | 60 × 16 | Three 20 × 16 projectile variants across. |
| warning.png | 192 × 32 | Four 48 × 32 ceiling dust frames across. |
| lift.png | 128 × 36 | Single bucket, top edge at lift surface. |
| chain.png | 12 × 24 | Single repeating vertical chain tile. |
| grate.png | 72 × 16 | Single grate, centered on vent. |
| steam.png | 288 × 128 | Four 72 × 128 translucent wisp frames across. Bottom align to grate. |
| map.png | 32 × 32 | One coal icon for the house map. |
| fall.png | 1280 × 720 RGB | Single intro ending. Draw the THUMP caption separately. |
| exit.png | 1280 × 720 RGB | Single departure keyframe after Cole is bagged. Santa climbs the right stairs through the red door toward the living room. Use after the cellar animation, before entering the parlor. |

These are art files only. Claude handles loading, animation timing and transitions with the current drawings as fallbacks.

## Codex task: paint the rest of the living room (Manny, 2026-12-18)

Manny says level 1 looks uneven. Only the front hall and library are full paintings (art/rooms/hall.png, library.png), and the fireside room uses crops of art/parlor.png. The seven stretches after it are drawn in code and look flat beside them. Manny chose Codex to paint them, because Codex made the existing paintings. Claude has not started this, and no file is reserved.

**What to paint.** One painting per 480-wide stretch, named as below. Each is 1536 × 1024 PNG, RGB, in the same warm, richly detailed cartoon pixel-art style and lighting as art/rooms/hall.png and library.png. Show the wall from the ceiling down to the floor line only, with no characters, no Santa, no elves, no text and no rug or floor in the bottom strip. The game draws the floor, ledges, hazards and the dark grain on top.

| Index | File in art/rooms/ | Room | Keep from the code version (src/rooms.js) | Walkable ledges in this stretch (x from the stretch’s left edge, y in game units) |
| --- | --- | --- | --- | --- |
| 3 | music.png | Music room | Purple striped wall, grand piano under a tall window, gramophone, cello, gold records | x50 y187 w100, x190 y137 w100, x320 y187 w92. Spilled cocoa on the floor at x50 to 134 |
| 4 | dining.png | Dining room | Chandelier, long feast table with roast, pudding, jelly and candles, snowman portrait | x50 y187 w100, x190 y137 w100, x320 y187 w92 |
| 5 | garden.png | Winter garden | Iron-ribbed glasshouse, night snow outside, orange trees, hanging baskets, snow-capped fountain | x104, x190 and x276 at y222 (stepping stones, the middle one crumbles), x150 y150 w110, x392 y187 w74. Ice pond on the floor from x88 to 380 |
| 6 | gallery.png | Portrait gallery | Family pets, a snow day and a family Christmas photo, velvet ropes, a bust, suits of armour | x60 y187 w90, x190 y130 w120, x350 y187 w90 |
| 7 | games.png | Games room | Dartboard, ELVES 364 / SANTA 1 scoreboard, pennants, billiard table, cue rack | x40 y180 w84, x170 y126 w110, x330 y180 w90 |
| 8 | wrapping.png | Wrapping room | Rolls of paper on pegs, ribbon spools, wrapping bench, scissors, parcel mountains | x60 y187 w70, x160 and x250 y140 w60 (both crumble), x350 y187 w90. Glue spill from x160 to 272 |
| 9 | barracks.png | Elf barracks | Flags, bunks with blankets, drums, popgun rack, polished boots | x40 y187 w90, x180 y137 w130, x360 y187 w80 |

Optional, if Manny agrees: 10, parade.png, for Ned’s arena. Its right half is plain wallpaper today (see art/previews or `node tools/level-map.cjs`).

**How to fit them.** Game y runs from -90 at the top of the painting to 244 at the floor, so the image maps 1536 px across to 480 and 1024 px down to 334. A game height y sits at about `(y + 90) × 3.07` px from the top of the image, and x at `x × 3.2` px. So y187 is about 850 px down, y137 about 700 and y222 about 960. The ledges are drawn as wooden shelves on top. Do not paint furniture tops, mantels or sills at other heights that look like something to stand on. Keep the middle of the picture, where Santa and the elves run, a little darker and calmer than the edges.

**Code.** In src/rooms.js, add the names to the preload list (`for(const name of ['hall','library','pantry'])`) and to `wall()`: for parlorRooms, `['hall','library',null,'music','dining','garden','gallery','games','wrapping','barracks'][i]`. The drawn rooms stay as the fallback while loading. Then check that the level looks right with `node tools/level-map.cjs <folder>` and in play, run the checks in CLAUDE.md, and show Manny before committing.

### Delivered by Codex — living-room walls

Wired into the game by Claude on 2026-12-18.

Seven single-frame RGB PNGs, all 1536 × 1024. In index order these are `art/rooms/music.png` (3), `art/rooms/dining.png` (4), `art/rooms/garden.png` (5), `art/rooms/gallery.png` (6), `art/rooms/games.png` (7), `art/rooms/wrapping.png` (8) and `art/rooms/barracks.png` (9). Each source rectangle is (0,0,1536,1024). Draw at (480 × index,−90) with destination size 480 × 334. Use the same mapping as hall and library.

No lettering is baked in. Use source rectangle (610,250,335,135) in games.png for the score, approximately (191,−8,105,44) in room-local game units. The gallery portraits are part of the wallpaper. Leave floor, ledges and hazards to the renderer. Claude still needs to wire the preload list and wall mapping above and check the playable overlays. No gameplay code changed.

### Level 2 wall update — Ribbon Run, December 18

Wired into src/rooms.js by Claude on 2026-12-18.

Two single-frame RGB paintings are ready for Claude to connect in src/rooms.js. Retain the existing procedural fallbacks, shading, tree, floor and shelves.

- Preload `art/rooms/fireside.png` (1536 × 1024) and map parlorRooms index 2 to fireside. Draw the full image at local (0, −90), 480 × 334. The game adds the tree at local x432.
- Preload `art/rooms/parade.png` (2048 × 1024) once. Return that same image from wall() for parlorRooms indices 10 and 11 so both caches refresh. In room(), draw source (0, 0, 1536, 1024) to local (0, −90, 480, 334) for 10 and (1536, 0, 512, 1024) to (0, −90, 160, 334) for 11. This covers world x4800–5440. Check the join at x5280 and soldier visibility behind Ned in play.
- Next background candidates in Kitchen Caper are the great range, breakfast corner, scullery, cold store, chocolate works, cookie factory, tea room and Crumble’s arena. The pantry already has a painting.

## Codex task: a new red-nosed reindeer for Santa's sleigh (done 2026-12-19)

**Delivered by Codex and in the game.** `santasRig`, `drawReindeer` and `hitch` in src/sleigh.js draw it. Not committed yet.

Santa's rooftop sleigh is now Manny's painted one (art/reference/intro-sleigh-05.png). The reindeer in front of it is still the older, flatter drawing cut out of `art/rooftop/rig.png`, so the two do not match. Kevin keeps the old sleigh and the old reindeer. Do not change `rig.png` or `rig-front.png`.

- **File:** `art/rooftop/reindeer.png`, RGBA, 2400 × 270. Eight cells of 300 × 270 in a row, at three times game size. Hard pixel edges, transparent background, 6 px clear round every cell, no shadow.
- **Look:** as rich as the sleigh. Warm brown fur with light from the upper left, cream chest, muzzle and tail, a few pale spots, branching antlers, one round glowing red nose. A red leather harness with gold buckles, small gold bells and a sprig of holly, in the same red and gold as the sleigh. Friendly and determined. An original character: not a copy of any film, song or greeting-card reindeer, and no name on the collar.
- **Cells 0 to 5:** one full gallop, facing right, legs stretching and gathering in a seamless loop. Keep the body within 6 px of the same height. The game adds the bobbing.
- **Cells 6 and 7:** standing on the roof with all four hooves on row 258. The second is the same pose with the head a little lower and the ears back, as a breath.
- **Harness point:** the rope joins the harness at pixel (30, 145) in every cell. The game draws the rope. The nose centre is at (264, 72) in cells 0 to 6, because the game adds a glow there.
- **Placement:** the reindeer covers about 100 × 90 game units, and its hooves stand level with the sleigh's runners.

Then run `node tools/shrink.cjs`. Claude hooks it up in `santasRig` in src/sleigh.js.

## Codex task: repaint the top of the home gym (done 2026-12-19, checked in the game)

Manny noticed that the top of `art/rooms/basement-1.png` looks stretched. The game draws the picture at exactly one third of its size both ways, so the stretching is in the picture itself.

**What is wrong.** From y 0 to about 400, the garland, bows, pine cones, bulbs, braces and sign frame look pulled taller by roughly a third, and their pixels are bigger and softer than in the rest of the picture. The side bows are about 135 wide and 180 high. The same bows in `basement-rec.png` are a little wider than they are high. The orange exercise ball is squashed the other way (about 127 × 88) and should be round.

**What to deliver.** The same file, `art/rooms/basement-1.png`, RGB PNG, 1920 × 1002, then run `node tools/shrink.cjs`.

- Paint the top 400 px again at its true size. Do not enlarge or stretch existing art. Match the pixel size, bow shape and sharpness of `basement-rec.png` and `basement-7.png`.
- Keep the dark blue sign where it is: frame about x 622 to 1205, y 155 to 362. The game writes on it, centred on x 921, between y 240 and 345.
- The space saved above and beside the sign is plain green boards and timber. A thinner garland is fine.
- Make the ball round, about 120 across, resting on the panelling line at y 668.
- Leave everything else where it is: mirror, weights, mats, bike, towels, rope board and panelling. The punchbag (1350, 252) and the bike wheel (1521, 564) are separate sprites, so keep plain wall at the punchbag.
- No words, letters, numbers, people, elves or Santa.

## Codex task: turn the toy workshop into the family basement (Manny, 2026-12-19) — START HERE

Manny said most homes have no toy workshop. Level 2 is now the family's finished basement, which the elves have taken over for the strike. Santa comes up from the coal cellar, walks through the garage, and the maze starts in the recreation room (Manny’s nine-room brief of 2026-12-19). It ends at the stairs to the living room. The maze, paw prints, ledges and the Wind-Up Bear stay. Four rooms need a new wall, and the basement needs new props. The level is playable now from Practice > Basement with temporary walls (`art/rooms/standin-*.png`, made by `tools/stand-ins.cjs`) and code-drawn props. Use the temporary walls as a layout guide, not as a style guide. Do not paint over them: save the new files under the names below.

**Changed on 2026-12-19 after the first version of this brief:** the garage is still `basement-0.png` but is now only a walk-through scene, so any work on it still counts. The first room is the new `basement-rec.png`. Things that move are now separate sprites (part B2), so leave their places on the walls empty.

**Keep as they are:** workshop-2 (sweet cupboard), workshop-3 (model trains), workshop-4 (dollhouse), workshop-5 (craft corner), workshop-8 (toy theatre), `bear.png`, `box.png`, `paw.png`, `candy.png`. Do not overwrite or delete any workshop file. The old four walls stay as the fallback.

**Mood.** A real family home at Christmas, loved and a bit messy, where elves have been having too much fun. Match workshop-2, workshop-4 and workshop-5 closely, because they are the rooms next door: warm, richly detailed cartoon pixel art, crisp pixels, timber beams, garlands and red bows at the top, dark wainscot panelling at the bottom. No pipes with gauges, cogs, warning stripes or anything that says factory. No words, letters or numbers anywhere (the game writes them). No people, elves or Santa, including in framed pictures. Keep every brand, game and toy original: plain toy bricks, not a known make, and invented arcade cabinets.

**A. Five walls**, RGB PNG, 1920 × 1002 each, drawn at 640 × 334 in the game, from the ceiling to the floor line.

- Top 30 px: a ceiling beam covers it. Fairy lights hang down to about y 70.
- The small house map covers x 1620 to 1910, y 100 to 270.
- Left and right 54 px: thick timber posts cover them. Keep nothing important there.
- y 668 to 1002: plain, dark wainscot or cupboard fronts, as in the rooms next door. Elves, doors, ledges and signs stand in front of it. Keep it calm and low in contrast.
- Windows, if any, are small, high basement windows with snow piled against the glass.
- Paint the blank sign large, flat and empty. The game writes on it.
- Things that move are separate sprites, listed in B2 with their places. Paint plain wall there.
- Family photographs show holidays, weddings, birthdays, the children and the pets. `stairs-1`, `stairs-2` and `gallery` have the family’s faces. Never Santa.
- Keep clutter down: one big idea per wall, quiet wallpaper between the things.

| File | Room | Look | Blank sign (x, y, width, height) | Keep clear |
| --- | --- | --- | --- | --- |
| `art/rooms/basement-0.png` | Garage (walk-through scene, no maze, no elves) | Santa walks from left to right across it. The floor line is y 750, with concrete floor below it to the bottom edge. No timber posts, ceiling beam or map cover it. A big panelled garage door, shut, with small frosted windows and a little snow blown in under it. The front of a vintage family car with a tree tied to its roof, half under a dust sheet, at the left. A pegboard of tools, a workbench, paint tins, boxes of Christmas lights, a child's bike, a snow shovel, a wooden sledge. Cool slate blue with warm amber light. No number plates, badges or brand shapes | None | The right-hand 160 px: the lit basement doorway is drawn there. A lamp glow falls at the top middle, so paint a hanging lamp at about (960, 80) |
| `art/rooms/basement-rec.png` | Recreation room, the first room of the maze | Three invented arcade cabinets side by side, a worn brown sofa with a Christmas blanket, a small table with a board game, an old-fashioned popcorn cart, a shelf of board games, strings of Christmas lights and a row of five framed family photographs. Deep green wallpaper, warm lamps. Furniture stands on the panelling line at y 668 | Cream board, (690, 140, 540, 130) | Kevin's hatch, a circle of radius 90 around (1176, 810). A door stands in front of x 870 to 1020, y 470 to 680. Arcade screens are lit by the game: leave three dark, flat screens of 102 × 90 at (99, 387), (249, 387) and (399, 387). Popcorn case, dark and empty glass: (1419, 426, 102, 120) |
| `art/rooms/basement-1.png` | Home gym | Big wall mirror showing only an empty room, weight racks, a punchbag hanging from a beam, yoga mats, skipping ropes, an exercise ball, a vintage exercise bike hung with tinsel, towels. Cool blue-green with warm bulbs. Do not paint a treadmill, the game draws two | Dark board, (640, 170, 640, 180) | Doors stand in front of x 1110 to 1260, y 330 to 540 and x 1650 to 1800, y 470 to 680 |
| `art/rooms/basement-6.png` | Laundry room | Three big front-loading dryers with round glass doors and colourful tumbling clothes, stacked baskets, a mountain of odd socks, shelves of plain soap boxes and bottles, an ironing board, a warm bare bulb. Soft cream, mint and coral. No washing lines and no row of hanging boots, the bathroom has those | Cream enamel sign, (670, 160, 580, 130) | The big steam iron drops through the middle, so keep x 930 to 1170 simple. Doors stand in front of x 780 to 930, y 330 to 540, x 1530 to 1680, y 330 to 540, and x 1190 to 1330, y 470 to 680 |
| `art/rooms/basement-7.png` | Family playroom | Walls of toy bricks, half-built brick towers, a ball pit, a toy kitchen, a car track looping round the wall, open toy chests with springs poking out, one small glowing arcade cabinet, children's drawings of snowmen and trees. Bright primary colours, kept dark enough for elves to read | Chalkboard in a brick frame, (540, 170, 840, 340) | A ledge crosses x 870 to 1200, y 680 |

**B2. Moving scenery**, RGBA PNG in `art/workshop/`, three times game size, hard pixels, dark outline, 3 px clear round every cell. “Place” is the top left of one cell on the 1920 × 1002 wall.

| File | Size | What | Place |
| --- | --- | --- | --- |
| `punchbag.png` | 96 × 279 | Red leather punchbag on a short chain with a tired cartoon face patch. It swings from the top middle | basement-1, (1350, 252) |
| `bike-wheel.png` | 90 × 90 | Front wheel of the exercise bike, exactly centred, no shadow. Paint the bike without it | basement-1, (1521, 564) |
| `drum.png` | 8 cells of 102 × 102 | Clothes tumbling behind round dryer glass, one turn, seamless. Round picture, transparent corners | basement-6, circles centred on (165, 582), (351, 582) and (537, 582). Paint the machines with dark round windows there |
| `popcorn.png` | 6 cells of 102 × 120 | Popcorn jumping in its glass case, seamless loop | basement-rec, (1419, 426) |
| `race-car.png` | 3 cells of 60 × 42 | Toy race cars facing right: red, blue, yellow. Also fired from the ramp | basement-7 track, and the ledge at (390, 831) |
| `ramp.png` | 2 cells of 138 × 99 | A stunt ramp rising to the right with a starting lamp: green, then red. Bottom edge stands on a ledge | drawn by the game |
| `race-track.png` | 618 × 102 | An oval toy race track seen from slightly above. Cars drive along its middle line | basement-7, (648, 567) |
| `village.png` | 5 cells of 108 × 120 | Snowy miniature houses with lit windows, all different, bottom edge on the snow | in front of workshop-3, bottoms at y 666 |
| `village-tree.png` | 72 × 120 | A miniature Christmas tree with lights | same |
| `tunnel.png` | 210 × 126 | A snowy hill with a tunnel mouth on its right. The game mirrors it for the other end | same, left edge at x 120 |
| `railway.png` | 5 cells of 90 × 75 | Model engine facing right, three different wagons, then a plain coach. Wheels on the bottom edge | same |
| `crossing.png` | 3 cells of 48 × 96 | Level-crossing post without its arm: dark, left lamp lit, right lamp lit | same |
| `cookies.png` | 3 cells of 168 × 72 | Plates of Christmas cookies, some bitten | workshop-2, plates on y 666 |

**B. Props**, RGBA PNG with hard pixels and a dark outline, in `art/workshop/`. All are painted at three times their size in the game, except where it says otherwise. Leave at least 3 px clear at the edges of every cell.

| File | Size | What |
| --- | --- | --- |
| `treadmill.png` | 4 cells of 36 × 14 in a row, painted at game size | Black rubber running belt. Tiles sideways. Arrows move right 3 px per frame, exactly like `belt.png` |
| `treadmill-rail.png` | 126 × 216 | The upright, handrail and small screen. The runner faces right, so the post is on the right and the handrail points left. Bottom edge is the floor. Screen blank |
| `weights.png` | 2 cells of 126 × 138 | A rack of round weights, resting and rattling. Bottom edge is the floor |
| `weight.png` | 78 × 78 | One round weight seen from the side. It rolls, so centre it exactly and leave out any shadow |
| `dryer.png` | 3 cells of 108 × 108 | A small dryer facing the player: running, shaking with a red light, door thrown open on the right. Bottom edge stands on a ledge |
| `socks.png` | 4 cells of 48 × 48 | Four odd socks flying, each a different colour and pattern, toes to the right |
| `iron.png` | 180 × 120 | A giant steam iron with a flat bottom edge, hung from above by its handle at the middle of the top |
| `suds.png` | 960 × 78 | Blue detergent with white foam on top. Repeats sideways without a seam. The surface is about 12 px from the top |
| `brick.png` | 3 cells of 84 × 72 | Plain toy bricks with round studs: red, yellow, blue |
| `home-doors.png` | 11 cells of 138 × 210, floor on the last row | Real house doors to replace the toy-block ones: cream panelled wood with a brass knob and a small Christmas wreath. One per picture, shown on a hanging wooden plaque, in this order: star, train, drum, duck, ball, kite, moon, horse, bear. Then the open dark doorway, then the same doorway with a jack-in-the-box hanging out on its spring. Every picture must read at a glance, because players match them |
| `home-ledge.png` | 96 × 20, painted at game size | A wooden wall shelf with a 16 px end on each side and a 64 px middle that repeats in steps of 16 |

**C. Order.** The five walls first (`basement-rec.png` before the others), then `home-doors.png`, then B2, then B. A wall replaces its temporary one by itself as soon as it is saved and `node tools/shrink.cjs` has run, with its sign written on. Claude will wire in B and B2.

**D. Check before handing over.** Right sizes and colour types, no lettering, the keep-clear areas, seamless suds, belt and ledge, and that each wall sits well beside workshop-2 to workshop-5. Look at each wall in Practice > Basement. Add a “Delivered by Codex” section below with any change to these layouts. Leave code, commits and pushes to Claude.

### Delivered by Codex — Family Basement, December 19

Five RGB walls in **art/rooms/** at 1920 × 1002 each, with matching AVIF files in **web/art/rooms/**. Use basement-0.png for the garage passage, basement-rec.png for maze room 0, basement-1.png for the gym, basement-6.png for laundry and basement-7.png for the playroom. The socks sit beside the dryers to keep the iron path clear. Family photos follow the specific recreation room brief.

All 24 RGBA strips in **art/workshop/** have lossless WebP copies in **web/art/workshop/**. Read left to right in the order above. Placement follows B2. Use 3× sources except treadmill and home-ledge at 1×. The three repeating pieces intentionally touch their tiling edges. The belt advances 3 pixels per frame, suds match at the seam and shelf pixels 16–79 repeat every 16 pixels. Door cells display at 46 × 70.

| File | PNG pixels | Frames × cell pixels |
| --- | --- | --- |
| `home-doors.png` | 1518 × 210 | 11 × (138 × 210) |
| `punchbag.png` | 96 × 279 | 1 × (96 × 279) |
| `bike-wheel.png` | 90 × 90 | 1 × (90 × 90) |
| `drum.png` | 816 × 102 | 8 × (102 × 102) |
| `popcorn.png` | 612 × 120 | 6 × (102 × 120) |
| `race-car.png` | 180 × 42 | 3 × (60 × 42) |
| `ramp.png` | 276 × 99 | 2 × (138 × 99) |
| `race-track.png` | 618 × 102 | 1 × (618 × 102) |
| `village.png` | 540 × 120 | 5 × (108 × 120) |
| `village-tree.png` | 72 × 120 | 1 × (72 × 120) |
| `tunnel.png` | 210 × 126 | 1 × (210 × 126) |
| `railway.png` | 450 × 75 | 5 × (90 × 75) |
| `crossing.png` | 144 × 96 | 3 × (48 × 96) |
| `cookies.png` | 504 × 72 | 3 × (168 × 72) |
| `treadmill.png` | 144 × 14 | 4 × (36 × 14) |
| `treadmill-rail.png` | 126 × 216 | 1 × (126 × 216) |
| `weights.png` | 252 × 138 | 2 × (126 × 138) |
| `weight.png` | 78 × 78 | 1 × (78 × 78) |
| `dryer.png` | 324 × 108 | 3 × (108 × 108) |
| `socks.png` | 192 × 48 | 4 × (48 × 48) |
| `iron.png` | 180 × 120 | 1 × (180 × 120) |
| `suds.png` | 960 × 78 | 1 × (960 × 78) |
| `brick.png` | 252 × 72 | 3 × (84 × 72) |
| `home-ledge.png` | 96 × 20 | 1 × (96 × 20) |

Checked sprite bounds, formats, repeat seams, Practice rooms 0, 1, 6 and 7, and the garage renderer. Basement and maze checks passed. Claude’s integration is in progress. Check the remaining rooms and moving hazards through a full playthrough before publishing.

## Codex task: art for the toy workshop (done, kept for its layouts)

The level is built and playable from Practice > Workshop. Everything below replaces placeholder drawings. Match art/rooms/*.png and art/workshop.png: warm, richly detailed cartoon pixel art, crisp pixels, no text anywhere (the game draws all words), no characters in the walls, darker and calmer than the sprites. Keep it original.

**A. Nine room walls**, RGB PNG, 1920 × 1002 each, `art/rooms/workshop-0.png` to `workshop-8.png`. Each fills one 640 × 334 screen at 3×, from ceiling to floor line. The bottom edge is the floor. The game draws the floor, ledges, doors, the toy-block side walls (54 px at the left and right), the ceiling beam (top 30 px) and fairy lights, so keep nothing important there. Keep the lower third plain, because elves, doors and ledges stand in front of it. The minimap covers x 1620 to 1910, y 100 to 270. Every room needs its own colours and mood:

| File | Room | Look |
| --- | --- | --- |
| 0 | Mail room | Dark red boards, a huge wall of pigeonholes stuffed with letters, sacks, a frosty arched window. Blank red plaque at about x 990 to 1350, y 95 to 175 |
| 1 | Conveyor hall | Deep green tiles, big brass and iron cogs, copper pipes, a toy train in a display case. Blank dark board at x 1410 to 1800, y 530 to 600 |
| 2 | Sweet cupboard | Raspberry stripes, three long shelves of glowing sweet jars. Blank cream card at the top middle |
| 3 | Train yard | A painted night mural with snowy peaks and stars, rails along the bottom, signals, a big engine in a frame. Blank green plate top left |
| 4 | Doll house | Lilac wallpaper behind the open front of a giant doll's house: red roof, six small furnished rooms |
| 5 | Mrs. Claus's corner | Green panelling, lamp glow, patchwork quilt, wool baskets, shelves of toys, a snowy window. The cosy, quiet room |
| 6 | Paint shop | Pale boards covered in drips and splats of bright paint, rows of pots, brushes and tools |
| 7 | Testing lab | Slate-blue tiles, black and yellow warning stripes, jack-in-the-box diagrams without words. Blank dark board at x 180 to 810, y 90 to 310 and blank red sign at x 180 to 840, y 420 to 500 |
| 8 | The bear's stage | A grand toy theatre inside the workshop: red curtains, footlights, toy shelves at the sides. Blank dark board at x 560 to 1360, y 200 to 500 |

**B. The Wind-Up Bear**, `art/workshop/bear.png`, RGBA, 96 × 96 cells, facing right, feet on row 90, about 78 px tall. A tin-and-plush bear with a drum major's hat, red bow tie, brass cymbals and a big brass key in his back that must read clearly from the side. Rows of 8 columns, spare cells empty:

1. march (6) with the key turning
2. cymbals: wide (2), crash (2), recover (2)
3. throwing a box (4)
4. winding up on the spot (2), spinning blur (4)
5. run down: slumped, eyes shut, key still (4)
6. angry march with red eyes (6)
7. shouting (2), tied in bright ribbons (2)

**C. Props**, RGBA, in `art/workshop/`:

- `doors.png`: 11 cells of 46 × 70, floor on the last row. One round-topped toy-block door for each picture in this order: star, train, drum, duck, ball, kite, moon, horse, bear. Then the open dark doorway, then the same doorway with a jack-in-the-box hanging out on its spring.
- `box.png`: 4 cells of 32 × 64, bottom aligned: box flying, box shaking, jack half out, jack fully out.
- `ledge.png`: 96 × 20, toy-block shelf with 16 px ends and a middle that repeats.
- `belt.png`: 4 cells of 36 × 14, a conveyor belt that tiles sideways, with arrows moving right.
- `paw.png`: 16 × 14, a cream bear paw print with a dark outline.
- `candy.png`: 22 × 18, a striped tub of candy canes.

Add a “Delivered by Codex” section with file sizes and any change to these layouts. Claude will wire it in.

**Wired in by Claude on 2026-12-18.** All nine walls and seven sprite files match the sizes above.

### Delivered by Codex — toy workshop

16 PNGs, roughly 24 MiB. Ready for Claude to integrate. Load walls on approach as for the bedroom. The drawing fallback currently contains the lettering, so draw it separately for painted walls.

- `art/rooms/workshop-0.png` through `art/rooms/workshop-8.png` in A order, each a single 1920 × 1002 RGB frame. Draw full frame at room-local (0, −90), 640 × 334.
- Approximate safe lettering rectangles in source pixels (x, y, width, height) differ from the targets above. Mail (870,170,320,65), conveyor (1490,500,290,85), sweets (690,140,535,48), train (290,215,285,80), lab upper (575,240,620,245), lab lower (590,570,590,55), theatre (640,320,640,190). Check these with the HUD and ledges. Convert with x/3 and y/3 − 90.
- `art/workshop/bear.png` 768 × 672 RGBA. 8 columns × 7 rows, 96 × 96 cells, right-facing, anchor (48,90). Rows 0–6 use 6,6,4,6,4,6,4 frames per B. Last row 0–1 shout and 2–3 tied. Release the box on throw frame 3 (zero based). Spare cells transparent.
- Single-row RGBA strips in `art/workshop/`: `doors.png` 506 × 70 (11 × 46 × 70 in C order), `box.png` 128 × 64 (4 × 32 × 64), `belt.png` 144 × 14 (4 × 36 × 14, arrows advance right 3 px per frame). Single RGBA props `ledge.png` 96 × 20 (16/64/16), `paw.png` 16 × 14 and `candy.png` 22 × 18.
- Verified dimensions, color types, frame occupancy, shelf seam and all belt transitions. Gameplay hookup and Practice review pending.

## Kitchen art delivered by Codex on December 18

Keep pantry.png at index 0. art/rooms/kitchen-1.png through kitchen-7.png are 1536×1024 at (480i,−90), 480×334. In order these are Great Range, Breakfast Corner, Scullery, Cold Store, Chocolate Works, Cookie Factory and Tea Room. art/rooms/kitchen-8.png is Crumble’s bakery, 2048×1024 at (3840,−90), 640×334. For 480-wide chunks split the source at x 1536, drawing widths 480 and 160 at world x 3840 and 4320.

## Codex task: art for the grand staircase

The level is built and playable from Practice > Staircase. Everything below replaces placeholder drawings. Match art/rooms/gallery.png: warm, detailed cartoon pixel art, lit by lamps.

**A. Five walls**, RGB PNG, 1920 wide, `art/rooms/stairs-0.png` to `stairs-4.png`, bottom to top. They stack into one tall stairwell, so end each wall with a carved wooden beam at its top edge. Paint walls only. Code draws the stairs, landings, railings, lamps and garlands on top, so do not paint any of those. The outer 240 px on each side is thick, dark house wall. The playable stairwell is x 240 to 1680. Keep contrast low behind the stairs so elves and shots read clearly.

| File | Height | Scene |
| --- | --- | --- |
| stairs-0 | 918 | Front hall. Deep green damask paper, a tall snowy window, coats and wreaths, the bottom of a huge chandelier rope |
| stairs-1 | 900 | Portrait landing. Crimson paper, family beach trip, wedding and first bike ride in gilt frames, one crooked |
| stairs-2 | 1440 | The long gallery. Navy paper, winter landscapes, a tall clock, a birthday with Grandma |
| stairs-3 | 1350 | The quiet upper floor. Plum paper, two round stained-glass windows, children's drawings pinned up |
| stairs-4 | 816 | The glass dome. Curved brass ribs over a starry night with a big moon. This is the boss arena, so keep the middle calm |

**B. The Banister Twins**, `art/stairs/twins.png`, RGBA, 96 × 96 cells, facing left, feet on row 90, about 78 px tall. Two lanky, cheeky elves in matching outfits, one red and one green. Columns are frames and the red twin has rows 0 to 5, the green twin rows 6 to 11.

| Row | Frames | Action |
| --- | --- | --- |
| 0 | 4 | Idle on the banister post, smirking |
| 1 | 4 | Throw a gift tag |
| 2 | 2 | Wobble before sliding |
| 3 | 4 | Slide, sitting back with striped legs out in front |
| 4 | 4 | Dizzy, sitting on the floor after bumping heads |
| 5 | 2 | Tied in ribbon |

**C. Props**, RGBA, in `art/stairs/`: `cocoa.png`, 640 × 96, a surface of hot cocoa with foam that repeats sideways; `marshmallows.png`, four 32 × 32 marshmallows; `tag.png`, one 40 × 24 gift tag; `chute.png`, two 96 × 96 frames of a wooden toy chute, still and rattling; `frame.png`, one 72 × 60 falling picture frame.

### Delivered by Codex on December 18

11 PNGs. Stack art/rooms/stairs-4.png through stairs-0.png top down, each 1920 wide with heights 816, 1350, 1440, 900, 918. Source offsets 0, 816, 2166, 3606, 4506. Draw at x −80, width 640, starting at y −1538, −1266, −816, −336, −36 respectively. Load these five instead of a joined stairs.png.

In art/stairs/, twins.png is 384×1152, 4×12 cells of 96×96 facing left, anchor (48,90). Red then green, each with 4/4/2/4/4/2 frames per row. cocoa.png 640×96 tiles horizontally, marshmallows.png 128×32 has four 32×32 frames, tag.png 40×24, chute.png 192×96 has two 96×96 frames, frame.png 72×60.

## Codex task: art for the flooded bathroom

The level is built and playable from Practice > Bathroom. Everything below replaces placeholder drawings. Match art/rooms/*.png and art/workshop.png: warm, detailed cartoon pixel art.

**A. Nine walls**, RGB PNG, 1920 × 1002 each, `art/rooms/bathroom-0.png` to `bathroom-8.png`. Each fills one 640 × 334 screen at 3×, from the ceiling to the water. Code draws the water over the bottom 12 px, and also the tub, shelves, taps, towel rails and signs, so do not paint those. Keep the band from y 500 to 900 low in contrast, because Santa and the elves ride there.

| File | Scene |
| --- | --- |
| 0 | Teal tiles, two grand basins with round brass mirrors, a snowy window, a towel marked HO HO |
| 1 | Wash day. Pink tiles, lines of elf stockings and tiny shirts, an old washing machine |
| 2 | Blue tiles, a giant shelf of bottles and toothbrushes, a jar marked S. + MRS. C. |
| 3 | The sauna. Cedar planks, a stove with glowing stones, benches |
| 4 | Mrs. Claus's linen cupboard. Green tiles, shelves of folded towels. Leave x 740 to 1260 plain below y 560 for her door |
| 5 | Duck Academy. Yellow tiles, shelves of rubber ducks in hats |
| 6 | Behind the wall. Copper and steel pipes, red valves, gauges, a DO NOT TURN sign |
| 7 | The great shower room. Brass shower heads and a board reading CAPTAIN BUBBLES, WORKING FROM THE BATH |
| 8 | The boss arena, the captain's cabin at the stern of a bathtub pirate ship. Plank walls, a great arched window over the snowy moonlit valley (match art/moonlit.png), striped shower curtains tied back like sails, a ship's wheel, lanterns, a chest of rubber ducks, and a desk with a laptop showing a beach. Keep the middle calm. Manny did not like the earlier beach mural |

**Captain’s cabin option delivered by Codex.** `art/rooms/bathroom-8.png` is one 1920 × 1002 RGB frame. Use the full image at (5120, −90), 640 × 334. Hooked up by Claude on 2026-12-18 via painted[8] in src/bathroom.js. The drawn cabin stays as the loading fallback.

**B. Captain Bubbles**, `art/bathroom/bubbles.png`, RGBA, 96 × 96 cells, facing left, feet on row 90, about 78 px tall. An elf captain with a blue coat, an eye patch, a pink shower cap, a beard of soap foam and a long scrubbing brush.

| Row | Frames | Action |
| --- | --- | --- |
| 0 | 4 | Standing, foam fizzing |
| 1 | 4 | Floating, knees up. Code draws the bubble round the captain |
| 2 | 2 | Falling |
| 3 | 4 | Dizzy, soap in the eyes |
| 4 | 6 | Sliding down the plughole feet first, waving |
| 7 | 2 | Only the snorkel and the top of the shower cap above the water |
| 5 | 4 | Riding a giant rubber duck. Use 144 × 96 cells in a second file, `art/bathroom/duck-ride.png` |
| 6 | 2 | Tied in ribbon |

**C. Props**, RGBA, in `art/bathroom/`: `tub.png`, 440 × 160, a white enamel tub with brass trim seen from the side, with no water; `duck.png`, two 144 × 108 frames of a rubber duck an elf can sit in; `water.png`, 640 × 96, foamy water that repeats sideways; `tap.png`, 160 × 130; `rail.png`, 90 × 160, a brass towel rail with a red towel; `soap.png`, 90 × 48; `roll.png`, 66 × 66, a loo roll trailing paper.

### Delivered by Codex on December 18

17 new PNGs. art/rooms/bathroom-0.png through bathroom-7.png are 1920×1002 each. Draw at (640i,−90), 640×334. Keep room 8. Place lettering on room 7 board near source (960,300).

In art/bathroom/, bubbles.png is 576×768, 6×8 cells of 96×96 facing left, anchor (48,90), counts 4/4/2/4/6/0/2/2. Zero-based row 5 is deliberately empty. Use duck-ride.png 576×96 with four 144×96 combined rider and duck frames. tub.png 440×160, duck.png 288×108 with two 144×108 frames, water.png 640×96 horizontal tile, tap.png 160×130, rail.png 90×160, soap.png 90×48, roll.png 66×66.

## Codex task: art for the kids’ bedroom

The level is built and playable from Practice > Bedroom. Everything below replaces placeholder drawings in src/bedroom.js, src/sleep.js and src/boss-art.js. Match art/rooms/bathroom-8.png: warm, detailed cartoon pixel art, but at night, lit by moonlight and night-lights.

**A. Nine walls**, RGB PNG, 1920 × 1002 each, `art/rooms/bedroom-0.png` to `bedroom-8.png`. Each fills one 640 × 334 screen at 3×, from the ceiling to the floor line. Code draws the floorboards, beds, children, shelves, wardrobes, lava rug and signs, so do not paint those. Keep the band from y 450 to 950 low in contrast, because Santa, the elves and the beds are there. Paint no children in the walls.

| File | Scene |
| --- | --- |
| 0 | The landing. Family pictures, a snowy window, a bedroom door with a SHH! WE ARE ASLEEP sign |
| 1 | The space room. Planets, a cardboard rocket, stars on navy wallpaper |
| 2 | The train room. A toy train track round the top of the wall, shelves of bears and balls, a snowy window |
| 3 | THE RUG IS LAVA. Crayon volcanoes drawn all over dark red wallpaper |
| 4 | A giant doll's house with lit rooms and a NO ELVES sign on the roof |
| 5 | The dinosaur room. Jungle wallpaper and a huge friendly long-necked dinosaur in a nightcap, labelled NIGHT NIGHT, DEREK |
| 6 | The reading corner. Bookshelves, a tall lamp, a big bear. Leave x 300 to 420 plain below y 600 for Mrs. Claus's door |
| 7 | Glow-in-the-dark stars, a moon lamp and two bunk beds |
| 8 | The boss arena, the greatest pillow fort ever built. A tent of quilts, bunting, heaps of pillows and a padded throne. Keep the middle calm |

**B. Beds and children**, RGBA, in `art/bedroom/`. `bed.png`, 450 × 270, a wooden child's bed from the side with a white pillow on the left and no quilt. `quilts.png`, eight 300 × 72 quilts in a column. `children.png`, 96 × 96 cells, eight rows, one for each child (mixed hair and skin tones, in ordinary long-sleeved pyjamas). Columns 0 and 1 are asleep on the pillow, head only. Columns 2 and 3 are stirring. Columns 4 and 5 are sitting up, half awake, looking round. Keep them sweet and simple.

**C. The Pillow King**, `art/bedroom/king.png`, RGBA, 128 × 128 cells, facing left, feet on row 120, about 100 px tall. A very round old elf in star pyjamas with a cardboard crown, a white moustache, pink slippers and a patchwork quilt for a cape.

| Row | Frames | Action |
| --- | --- | --- |
| 0 | 4 | Throwing a pillow |
| 1 | 2 | Crouching to jump |
| 2 | 2 | Belly flop in the air |
| 3 | 4 | Asleep standing up, snore bubble |
| 4 | 4 | Shaking feathers out of the quilt |
| 5 | 2 | Tied in ribbon |

**D. Props**, RGBA, in `art/bedroom/`: `wardrobe.png`, 162 × 450, a tall wooden wardrobe; `cushion.png`, four 180 × 90 floor cushions in a row; `squeaky.png`, two 72 × 96 frames of a rubber duck, normal and squashed; `pillow.png`, 72 × 48; `feather.png`, 84 × 48; `lava.png`, 320 × 78, a red and orange rug that looks like lava and repeats sideways.

### Bedroom delivery by Codex — 19 PNGs, wired in by Claude on 2026-12-18

- Walls in `art/rooms/`: `bedroom-0.png`, `bedroom-1.png`, `bedroom-2.png`, `bedroom-3.png`, `bedroom-4.png`, `bedroom-5.png`, `bedroom-6.png`, `bedroom-7.png`, `bedroom-8.png`. Each is a single 1920 × 1002 RGB frame in the order above. Draw at (640 × index, −90), 640 × 334. Room 0 has family pets in the portraits. Draw signs and bunk beds in code. The landing plaque is centered at local (587, 57), the dollhouse plaque near (320, −54). Verify the shop door and HUD overlays. Consider fetching these walls when approaching the bedroom to avoid roughly 22 MiB at startup.
- All sprites below are RGBA in `art/bedroom/`, no gutters. Use nearest-neighbor. Draw `bed.png` (450 × 270) first. Mattress top y148. For a layer preview in source pixels draw one child at (50,39) and its quilt at (116,135) relative to the bed. Adjust for gameplay. `children.png` is 576 × 768, 6 × 8 cells of 96 × 96. Use columns 0–1 asleep, 2–3 stirring, 4–5 sitting. Match row to `quilts.png` (300 × 576, eight 300 × 72 rows).
- `king.png` is 512 × 768, 4 × 6 cells of 128 × 128. Left facing, anchor (64,120). Use 4/2/2/4/4/2 frames by row per C, skipping transparent trailing cells. The first three throw frames include the held pillow. Release on the fourth.
- `wardrobe.png` 162 × 450, `pillow.png` 72 × 48, `feather.png` 84 × 48 and `lava.png` 320 × 78 are singles. Tile lava horizontally. `cushion.png` 720 × 90 has four 180 × 90 color variants. `squeaky.png` 144 × 96 has two 72 × 96 frames, normal then compressed.
- Verified all dimensions, color types, cell occupancy, matching rug edges and a composite bed preview. Connected in bedroom.js, pics.js, sleep.js, obstacles.js and boss-art.js. Bunk beds were left out so they do not cover the painted shelves.

## Codex task: art for the attic

The level is built and playable from Practice > Attic. Everything below replaces placeholder drawings in src/attic.js, src/ropes.js, src/obstacles.js and src/boss-art.js. Same size and style rules as the kids’ bedroom: warm, detailed cartoon pixel art at night. Code lays darkness over the walls and cuts light around Santa and the lanterns, so paint the walls at normal brightness, as if lit by a warm lamp.

**A. Nine walls**, RGB PNG, 1920 × 1002, `art/rooms/attic-0.png` to `attic-8.png`, drawn at (640 × index, −90), 640 × 334. Code draws the floorboards, pits of fluff, shelves, ropes, lanterns, cobweb curtains, spiders and signs. Round moonlit windows sit at world x 300, 960, 1290, 2420, 3060 and 4760, y 0, 44 px radius. Please paint them in those places. Keep y 450 to 950 low in contrast.

| File | Scene |
| --- | --- |
| 0 | Trunks, hat boxes and old coats |
| 1 | Last summer’s things and a brass telescope at the window |
| 2 | Old toys, with a big rocking horse |
| 3 | WRONG HOLIDAYS: pumpkins, a giant Easter bunny, painted eggs |
| 4 | Grandfather clocks that all disagree, and a large gear |
| 5 | The dress-up corner: dressmaker’s dummies, capes and a tall mirror. Leave x 80 to 180 plain below y 600 for Mrs. Claus’s door |
| 6 | The music room nobody may use: piano, gramophone, a crossed-out NO SINGING sign |
| 7 | Heaps of yarn, and more and more cobwebs |
| 8 | The boss arena, Granny’s parlour: one huge web, yarn shelves at both sides and a QUIET PLEASE banner. Keep the middle calm |

**B. Granny Cobweb**, `art/attic/granny.png`, RGBA, 128 × 128 cells, facing left, feet on row 120, about 90 px tall. A tiny, very old, cross elf with a white bun full of knitting needles, round spectacles, a web-patterned shawl, a purple dress and spider slippers.

| Row | Frames | Action |
| --- | --- | --- |
| 0 | 4 | Knitting and rolling yarn |
| 1 | 3 | Spitting a web |
| 2 | 2 | Climbing her thread |
| 3 | 2 | Swinging on the thread |
| 4 | 4 | Tangled in pink yarn, dizzy |
| 5 | 2 | Hands over her ears |
| 6 | 2 | Tied in ribbon |

**C. Props**, RGBA, in `art/attic/`: `lantern.png`, two 66 × 120 frames with a gold ring below, unlit and lit; `web.png`, two 132 × 222 frames of a cobweb curtain, whole and torn; `spider.png`, four 96 × 84 frames of a friendly purple wind-up spider in a red hat; `yarn.png`, three 54 × 54 balls; `bell.png`, two 96 × 108 frames of a sleigh bell, bright and cobwebbed; `fluff.png`, 320 × 78, pink loft insulation that repeats sideways.

### Delivered by Codex on December 18

16 PNGs. art/rooms/attic-0.png through attic-8.png are 1920×1002 each at (640i,−90), 640×334. Windows already painted at world x 300, 960, 1290, 2420, 3060, 4760 and y 0. Check the split across rooms 1 and 2. Keep signs and interactive webs separate.

In art/attic/, granny.png is 512×896, 4×7 cells of 128×128 facing left, anchor (64,120), counts 4/3/2/2/4/2/2. Horizontal strips are lantern.png 132×120 (2), web.png 264×222 (2), spider.png 384×84 (4), yarn.png 162×54 (3), bell.png 192×108 (2). fluff.png 320×78 tiles horizontally.

## Codex task: art for the rooftop and the ending

Playable from Practice > Rooftop. The first two thirds are a flight, then Santa walks on Kevin’s roof. Placeholders are in src/rooftop.js, src/sleigh.js, src/boss-art.js and src/ending.js. The far background is art/skyline.png and may stay.

**A. Roofs**, RGBA, in `art/rooftop/`: `homes.png`, four 720 × 500 snowy house tops in a row with lit windows and coloured lights, flat bottom edge; `ridge.png`, 960 × 90, Kevin’s snowy roof ridge, repeats sideways, walking line on row 6; `chimney.png`, 132 × 460, snow on top; `lights.png`, 48 × 600, a hanging string of lights; `rocket.png`, two 60 × 120 frames of a toy firework and its launch tube; `list.png`, 528 × 432, a blank laminated clipboard (code writes the ten demands).

**B. The sleigh**, `art/rooftop/rig.png`, RGBA, six 560 × 260 frames facing right: an empty red and gold sleigh and one red-nosed reindeer galloping. Leave the seat clear, since code draws Santa or Kevin in it. `rig-front.png` is the same frames with only the near side of the sleigh, drawn over the rider.

**C. Toy planes**, `art/rooftop/planes.png`, RGBA, 4 colours × 2 propeller frames, 192 × 120 cells, facing left, cockpit open and empty. `parachute.png`, four 168 × 168 wrapping-paper parachutes. `balloon.png`, 280 × 420, Kevin’s red and cream striped balloon with a basket.

**D. Kevin as the boss**, `art/rooftop/kevin.png`, RGBA, 128 × 128 cells, facing left, feet on row 120, about 100 px tall. Keep his design exactly: green outfit, sunglasses, socks with sandals.

| Row | Frames | Action |
| --- | --- | --- |
| 0 | 4 | Running |
| 1 | 3 | Throwing a laminated sheet |
| 2 | 3 | Shouting through the megaphone |
| 3 | 2 | Riding, seated, holding reins |
| 4 | 4 | Dizzy after the crash |
| 5 | 2 | Tied in ribbon |

**E. The ending**, RGB, 1920 × 1080, in `art/ending/`: `tree.png`, a living room on Christmas morning with a large tree centred at x 1212, floor line y 906, nothing under the tree; `town.png`, the whole town dark except one glowing house near (774, 852).

### Delivered by Codex on December 18

12 PNGs in art/rooftop/. homes.png 2880×500 (four 720×500 houses), ridge.png 960×90 horizontal tile at y 6, chimney.png 132×460, lights.png 48×600, rocket.png 120×120 (two 60×120 frames), list.png 528×432 blank with text area x 42–486 and y 62–390.

rig.png and rig-front.png each 3360×260, six 560×260 frames facing right. Draw back, rider, then matching front with identical transform. Preview used Kevin at (44,41) within the frame, feet near (108,161). Mirror Kevin for rightward travel. Optional rider y offsets 0,2,3,1,−2,−3. kevin.png 512×768, 4×6 cells of 128×128 facing left, anchor (64,120), counts 4/3/3/2/4/2. planes.png 384×480, 2×4 cells of 192×120 facing left in red, green, blue, purple rows. parachute.png 672×168 (four 168×168 frames), balloon.png 280×420.

Two ending paintings, art/ending/tree.png and art/ending/town.png, each 1920×1080 at 640×360. Tree base near source (1212,906), lit house near (774,852). Check alignment in game. Skip duplicate fallback scenery and retain animated gifts, captions and effects.

## Harder fights (December 18, committed)

Manny asked for exploding ornaments with area damage, boss special moves, smarter bosses and elves, and that tied elves get freed by others. Built as described in CLAUDE.md. Open: whether candy drops should fall to about 3 per elf, and how the new fights feel in person.

## Build order (Manny)

1. ~~Intro, no pop-ups, new level goal, longer and harder levels.~~ Done.
2. **Buyable weapons — in progress.** The Ribbon Fan covers the three-way shot. Remaining weapon designs from the agreed list include
   - ~~a snowball launcher that freezes elves~~ — built 2026-12-18
   - ~~a candy-cane boomerang~~ — built 2026-12-18 (see below)
   - ~~bouncing gumdrops~~ — built 2026-12-18
   - ~~a three-way tinsel blaster~~ — covered by the Ribbon Fan

   **Suggested first prototype.** Implement the candy-cane boomerang. It should return toward Santa, wrap on either leg, and drop a stolen gift just once. Test the return path around ledges and boss vulnerability windows. Preserve free ribbons and decide whether weapons replace or combine with the Fan before expanding the shop.

   **Candy-cane boomerang, built 2026-12-18.** 45 candy in every shop (the shop now has six slots, `spots` in src/shop.js). Q swaps between it and the free ribbons, and the HUD shows which is held. It flies out about 140 px in the aimed direction, slows, then homes back to Santa (`BOOM` and `fly()` in src/runner.js). It ties every elf it touches on each leg. Against a boss (changed after Manny found it terrible, 2026-12-18): if the boss is open it latches on and spins round him for 0.6 s, wrapping every 0.1 s (about 6 wraps a throw). Manny then found it too slow, so it now flies out about 150 px and back in about 0.7 s; if he is guarded it bounces off and comes straight home without wasting anything. One in the air at a time. It does not shoot down ornaments, bombs or arrows; that stays the ribbon's job. The Fan only affects ribbons. Tested in power-check and boss-check. Defaults Claude chose that Manny may want to change: the Q key, the price and that it passes through walls.

   **Timed weapons (Manny, 2026-12-18).** Everything bought except the cookie lasts 30 seconds of play, used or not (Manny cut weapons from three minutes, then asked for the same cap on all items) (`ITEM_TIME` in src/runner.js, `gear.clock`), shown in the HUD, then it is gone and Santa is back to ribbons. The clock only runs while that weapon is in hand, which is Claude's reading. It can be bought again.

   **Snowball launcher and gumdrop popper, built 2026-12-18.** Each room's shop sells one weapon (`weapon` in src/levels.js: living room boomerang, kitchen snowballs, chimney gumdrops), so the cupboard keeps six slots. All cost 45, and Q cycles through ribbons and every weapon owned. The snowball lobs in an arc and bursts on the floor, an elf or a boss, freezing every elf within about 30 px. The gumdrop bounces four times along floors and shelves and ties every elf it touches. Both count once against a boss. Code: `launch`, `lobbed`, `LOB` in src/runner.js. Tests in power-check. Next on the build order: the cellar.

   Start in `goods` in src/shop.js and the firing block in `step` in src/runner.js. Keep the ribbon blaster as the free weapon. Anything that stops an elf must go through `wrap`, so stolen gifts drop. Decide how Santa switches weapons (a key, shown on a wooden sign) and how each one counts against a boss (`open` in src/boss.js). Weapons live in `trip.gear`, so they last for the night.
3. **The cellar, built 2026-12-18 as the new first level (placeholder art).** Santa crashes down the coal chute at the end of the intro and works down through the dark to Coal Cole on the floor. Level data `cellar` in src/levels.js (`tall`, `down`, `dark`, `start`), scenery and darkness in src/cellar.js, Cole in src/boss.js and src/boss-art.js. The control signs moved here from the living room. It is short (about 11 to 27 seconds for the simulated player against 40 to 60 for the living room), so it may want more height after Manny plays it. Art brief: “Codex task: art for the coal cellar”.
4. **Built 2026-12-18 with placeholder art**: toy workshop (level 2), grand staircase (level 5), bathroom (level 6), kids’ bedroom (level 7) and attic (level 8). The bathroom boss room has Codex’s painting.
5. **Built 2026-12-18 with placeholder art: rooftop and Kevin** (level 10). The sleigh flight, then Kevin himself with his recorded lines.
6. **Built 2026-12-18: the delivery ending** (src/ending.js). The gifts Santa saved go under the tree, and Kevin escapes to the next house. The town map and the other seven houses are not built.

## Mobile and tablet support after game completion

**Deferred by Manny, December 19, 2026.** Claude, wait until the full game is finished before starting this work. Keep the existing desktop controls and use the same game systems on all devices.

1. **Mock up controls first.** Compare landscape layouts on a phone and an iPad. Try dual sticks alongside optional auto-aim with immediate manual override. Test thumb reach, fatigue and whether controls cover Santa, enemies or hazards.
2. **Touch and controller input.** Use the left stick for movement and dropping through ledges, the right stick for directional ribbon fire, a large double-jump button and a smaller dash button. Keep auto-bagging. Add a contextual boss/shop action, tap-to-cycle weapon icon and top-right pause. Support simultaneous touches and Bluetooth gamepads.
3. **Layout.** Recommend landscape in portrait mode. Offer fullscreen where available, respect screen cutouts and home indicators, and allow adjustable, translucent controls that fade when idle. Make every menu usable without a keyboard.
4. **Performance.** Profile the existing current-and-next-level loader and audio memory. Adapt render resolution and particle count for slower devices. Target 60 FPS with a 30 FPS fallback that preserves gameplay timing.
5. **Install and offline play.** Add a web app manifest, icons and a service worker for the game. Offer a download of all required assets, show when offline play is ready and test updates without losing progress.
6. **Case study.** Make the sprite sheets in dev-specs.html swipeable, retain accessible buttons, enlarge audio controls and adapt tables for narrow screens. Keep the standalone HTML usable offline.

**Verification** — On iPhone, iPad, Android phone and tablet, check rotation, multitouch, audio after interruption, controller reconnection and offline relaunch. Complete a run through the ending without a keyboard and recheck desktop input.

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

## Later houses (Manny, 2026-12-18, future plan, not for building now)

Finish and playtest the ten levels of this first house before adding more. Manny agreed that about ten levels per house is right before it feels stale, which is roughly an hour to an hour and a half of play. After that, Kevin escapes to a new house, and each house is its own theme, such as a beach house or a mansion. Every house gets its own:

- power-ups and shop stock, so weapons and upgrades are house-specific
- Santa outfit, and new looks for the elves where it fits
- music and sound effects
- hazards, rooms and possibly new elf types

Choosing houses (Manny's idea, 2026-12-18): an overhead neighbourhood map where the player picks which house to enter next. Hovering over a house shows what it rewards. Clearing a house could unlock an ability tied to its design that helps in the others, for example a beach house giving a swim or surf move.

Manny's answers (2026-12-18):
- Houses can be played in any order. An ability earned in house X makes house Y easier, so a player who skips X faces Y without that help. The order the player picks is the difficulty curve, with no separate scaling.
- Each house should test something different, not just tougher elves and bosses. For example, one house could be about harder jumps.

Planned houses after this one (Manny liked all seven, 2026-12-18). Each has its own challenge, and clearing it unlocks an ability that helps in the others:

| House | Challenge | Ability unlocked |
| --- | --- | --- |
| Treehouse mansion | Precise jumps on swaying branches, rope swings, collapsing bridges | Double jump (Santa already has one, so this needs to become a triple jump or something else) |
| Ice palace | Slippery floors, sliding puzzles, cracking ice | Ice boots for grip |
| Haunted Victorian | Darkness where Santa's lantern lights only a small circle, fake walls | Lantern that reveals secrets |
| Clockwork tower | Gears and platforms that move on a beat | Slow time for a few seconds |
| Beach house | Rising tides, floating platforms, a water timer | Swimming |
| Skyscraper penthouse | Vertical climbs, elevators, wind gusts, window-washer platforms | Glide with Santa's coat, which helps on the treehouse jumps |
| Toy factory home | Conveyor belts and machines that turn obstacles into platforms | Ribbon grapple |

Level counts (Manny agreed, 2026-12-18): this first house keeps its ten levels, because it teaches the game and tells the main story. Each later house has 4 or 5 levels: introduce its challenge, build on it, twist it, then a boss. That is about 40 levels in all.

Story (Manny, 2026-12-18): each house is a standalone chapter of the Christmas story about one thing that makes Christmas magic possible. Claude's proposal, not yet approved: in each house Kevin's crew has stolen or jammed that piece of magic, and bagging the boss puts it back.

| House | Christmas magic (proposed) | Chapter idea |
| --- | --- | --- |
| This house | The gifts under the tree | The walkout itself. Santa saves the presents and stands up to the demands |
| Treehouse mansion | The Christmas tree and its star | The elves have pinched the star, and every tree in town has gone dark |
| Ice palace | The first snowfall | The snow machine is frozen solid, so there is no white Christmas |
| Haunted Victorian | Believing | Kids are starting to stop believing, and the house's spooks feed on the doubt |
| Clockwork tower | Time, Santa's one long night | The elves wound the clock wrong, so the night will end before the sleigh is done |
| Beach house | Letters to Santa | The letters have washed out to sea in bottles and must be fished back |
| Skyscraper penthouse | The reindeer's flight | The reindeer are grounded by a strike-sympathy sit-in on the roof |
| Toy factory home | The toys, made with care | The machines are churning out joke toys, and the real ones are locked away |

Town map progress (Manny's idea, 2026-12-18): the overhead map shows progress. The town starts dark, with a big unlit tree in the square. Each finished house lights its windows and adds its piece of magic to the tree as a new string of lights or ornament (snow on its branches after the ice palace, the star on top after the treehouse). When every house is done, the whole tree shines, which could lead into the final ending.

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

src/runner.js and src/obstacles.js assume the floor is at 244. A tall level climbs to an arena at the top unless it has `down:true`, like the cellar, where the arena is the floor at 244, `start` places Santa at the top and a low ceiling keeps him on the floor during the boss.

## Codex task: peppermint shield and the thieves' hatch (optional polish, December 19)

Both are drawn in code today and work as they are. Transparent PNG, same pixel-art style and outline (#24152a) as the elves, no text, no shadows on the ground.

| File | Size | Layout |
| --- | --- | --- |
| art/ui/shield.png | 384 × 96 | Four 96 × 96 cells: whole, one crack, two cracks, three cracks. A round red and white peppermint with a gold boss in the middle, seen slightly from the side, filling about 80 of the 96 pixels and centred. Drawn at about 18 × 24 in the game. |
| art/ui/hatch.png | 384 × 128 | Three 128 × 128 cells: shut, half open, open. A round brass hatch with wooden shutters, like Kevin's big hatches and the same size. The open cell has a dark empty inside, because the game draws Kevin there. Centred, 100 pixels across. |
