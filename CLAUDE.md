# Season’s Beatings — Claude handoff

Updated 2026-12-17. Read the latest request and inspect the local working tree before editing.

## Direction from Manny — ten levels in one house

Manny wants ten levels, each a part of one house and each ending in a boss, in the spirit of classic arcade side-scrollers but original. A minimap shows which part Santa is in. Cookies are lives, and running out means starting over. Characters and rooms should look smaller. Rooms along the way sell upgrades. Play style should change from level to level to keep players on their toes. Bosses are tied up and bagged, never killed.

**New direction from Manny, 2026-12-17 18:02 UTC. It wins over the older notes below.** Nothing in it is built yet.

- Start on the bottom floor of the house and work up through it.
- Tree deliveries inside levels may get lost on players. Instead, catching Kevin cuts to an animation of Santa delivering the presents to that house, then Santa goes on to the next house.
- Cookie currency should drop rarely so Santa is not overpowered. He can buy different kinds of shooting weapons.
- An intro animation sets the mood.
- Avoid pop-up panels for the game’s interactions.
- The kids’ bedroom level shows the children asleep. Claude’s idea for play, not yet approved: a quiet level where noise makes them stir, and Santa stands still until they settle.

Claude’s proposal, waiting for Manny: order cellar, toy workshop, living room, kitchen, grand staircase, bathroom, kids’ bedroom, attic, chimney, rooftop with Kevin. The sack holds nine gifts per house, elves still steal them, and whatever is left goes under the tree in the ending. Reaching the gate starts the boss. Cookies stay lives, candy canes stay money, and both become rare. Kevin escapes to a harder house each time.

Story rules from Manny, all from 2026-12-17:

- Each boss stands for one elf demand and shouts it in the fight.
- Kevin is the ringleader. In every level he rallies the other elves around the demands. Santa only deals with Kevin directly in the final boss ending, so Kevin is never a catchable elf before that.
- If Santa loses, he caves in and says three random demands out loud. The player does not choose them.
- If Santa wins every boss fight, he does not bend the knee to the elves.

The route lives in src/stages.js. Levels 1, 2 and 9 are playable. Styles for the others are Claude’s proposal.

Planned links between rooms: living room, hallway, kitchen, trapdoor down, cellar, coal lift, toy workshop, service door, grand staircase, landing, bathroom, laundry chute up, kids’ bedroom, loft ladder, attic, loose bricks, chimney, chimney pot, rooftop. Until the missing rooms exist, the kitchen leads up the back stairs to the chimney.

| # | Room | Style of play | Boss | Demand |
| --- | --- | --- | --- | --- |
| 1 | Living room (built) | Run and deliver | Nutcracker Ned | Four-day week, Christmas Eve off |
| 2 | Kitchen (built) | Slide and bowl | Chef Crumble | Unlimited cocoa, real marshmallows |
| 3 | Cellar | Drop into the dark, going down | Coal Cole | Taller stools |
| 4 | Toy workshop | Maze of doors | The Wind-Up Bear | Hazard pay for jack-in-the-boxes |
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
- Panicking elves: about 40% of fresh wraps (`panics` in src/runner.js) make an elf wave both arms and yell NOOOOO!, HELP ME! or STAY THE COURSE!. HELP ME! brings up to two friends of any kind, sprinting. The yells are text only. Recording them is about 125 credits and needs Manny’s approval.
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
- 22 more elf complaints were drafted in the project thread at about 720 credits. Do not record them until Manny approves.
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
| Holly | Calls a swarm after a 1.15 second warning | Tie her to cancel it |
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

**Preserve the local files.** The playable build, artwork, tests, voice assets and handoff are included in the local Git history on main. Check `git status --short` and `git log -1 --oneline` before editing. Preserve any subsequent uncommitted changes. No remote was configured at this checkpoint.

**Ribbon Run is the active game.** Use http://127.0.0.1:47251/scroll.html in Brave. The root URL, Play.command and the --brave option currently open the older top-down prototype. Keep that version available. README.md contains early plans and both versions.

From Terminal on this Mac, check for the server first.

```sh
cd /Volumes/working/AI_videos/3d_portfolio/seasons-beatings
curl -fsS http://127.0.0.1:47251/scroll.html | head
```

If unavailable, run `python3 serve.py` from that folder and leave it running. In a second terminal use `open -a "Brave Browser" http://127.0.0.1:47251/scroll.html`. Refresh after edits. The local server binds to loopback. Use HTTP for ES modules. No game build step, package installation or API credentials are needed to play. Press Theme or Start to enable browser audio.

## What the player does

A Christmas comedy platformer with a close, side-on camera that follows Santa through a house. The five-room test route is intentionally short. Santa starts with nine gifts. Deliver three to each tree, including two on elevated shelves. Elves steal gifts on contact and may escape onto furniture. Wrap them with coloured ribbons to drop the loot, walk over it to reclaim it, then press E nearby to scoop the elf into the sack for North Pole jail. Santa never kills elves. Every third capture can restore a heart.

- A/D run, W or Space jump twice, S drops through shelves, Shift dashes.
- Hold arrows to fire in eight directions. E bags wrapped elves or delivers at trees. Escape pauses or resumes.
- Jump toy blocks and moving trains. Dodge thrown ornaments or shoot them down. Elves rush from both sides, and helpers can undo a ribbon. Wrap the rescuer to interrupt.
- Preserve the invariant that carried + delivered + dropped + held by thieves equals nine. Check that every stolen gift can be recovered.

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
| runner.js | Physics, double jump, dash, ribbon shots, theft, recovery, bagging and delivery |
| stages.js, view.js | The ten-level route, house map and view size |
| boss.js, boss-art.js, shop.js, kevin.js | Boss fights, upgrade shops and Kevin’s chants |
| levels.js, surfaces.js, jobs.js, kitchen.js, chimney.js | Level data, ledge helpers, elf jobs, scenery and props |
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
```

The last script runs ten randomized playthroughs, checks gift accounting and prints outcomes. Inspect the results because a loss or timeout does not itself fail the script.

With the server running, browser checks use Playwright from the parent node_modules and local Chromium.

```sh
node tools/voice-test.cjs
node tools/scroll-check.cjs
node tools/throw-check.cjs
node tools/costume-check.cjs
```

The voice test checks clip selection and queueing. Inspect screenshot tests visually. They write /tmp/scroll-*.png, /tmp/elf-game.png and regenerate art/previews/elf-outfits.png. tools/browser-check.cjs and tools/flow-check.cjs target the older game. Test shared code in both versions.

## Possible next milestones

Follow new user instructions first. These are design ideas, not completed features or instructions to implement everything immediately.

1. Playtest swarm difficulty, cue visibility and collisions. Check for obscured subtitles, stolen gifts on shelves and whether the controls remain clear.
2. Turn the short route into a longer house with genuinely different rooms, traversal challenges, checkpoints and secrets. Width, camera bounds, spawns, gift totals and tests are currently hardcoded across files.
3. Expand the short opening rhyme into a skippable storybook intro about Kevin’s elf rebellion, dental insurance and the Christmas deliveries. Keep the humour and non-lethal capture premise.
4. Adapt permanent Santa skills, weapon upgrades and family-thrown power-ups to the side-scroller. Those systems belong to the earlier prototype today. Consider a boss and a return to the sleigh after deliveries.

Update this handoff after major decisions, including what was tested and what remains unfinished.
