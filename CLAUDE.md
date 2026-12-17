# Season’s Beatings — Claude handoff

Updated 2026-12-17. Read the latest request and inspect the local working tree before editing.

## Direction from Manny — ten levels in one house

Manny wants ten levels, each a part of one house and each ending in a boss, in the spirit of classic arcade side-scrollers but original. A minimap shows which part Santa is in. Cookies are lives, and running out means starting over. Bosses are tied up and bagged, never killed.

Proposed route, not yet approved for building: 1 living room (Nutcracker Ned), 2 kitchen (Chef Crumble), 3 cellar going down (Coal Cole), 4 toy workshop (the Wind-Up Bear), 5 grand staircase going up (the Banister Twins), 6 bathroom (Captain Bubbles), 7 kids’ bedroom (the Pillow King), 8 attic (Granny Cobweb), 9 chimney going up (Sooty), 10 rooftop (Barry, then a sleigh escape). Proposed first step: minimap, three cookies with checkpoints, and bosses for the three levels that exist.

## Latest milestone — Chimney Climb and Santa’s voice

Built on 2026-12-17 on branch claude/kitchen-level. Manny approved the commit. Manny wants horizontal levels to scroll both ways and some levels to go up and down.

- Chimney Climb is the first vertical level. Data is in src/levels.js (`tall`, `top`, `inset`), scenery and props in src/chimney.js, shared surface helpers in src/surfaces.js. Heights run from 244 at the hearth to -712 on the roof, and the camera follows Santa both ways.
- Climbing parts: baskets on ropes (`lifts`), pulsing warm air that floats a jumping Santa (`drafts`, hold S to sink) and falling snow with a warning (`drops`, ribbons break it). Holly’s crew leaps to Santa’s ledge and Ivy climbs to tied friends.
- Same goal as the kitchen. Titles chain Ribbon Run, kitchen, chimney.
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
| Kevin | Winds up, sprints at Santa, escapes fast with loot | Slips over after sprinting onto icing |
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

- The spawn order is [0,3,1,4,2,5] in src/runner.js. The voice index is also the outfit ID.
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

Vanilla JavaScript ES modules, Canvas 2D and Web Audio. The logical viewport is 480 × 270 rendered at 3×. The level is 2400 units wide.

| File under src/ | Responsibility |
| --- | --- |
| scroll.js, game.css | Active menu, input, camera, HUD, subtitle placement, event and rendering orchestration |
| runner.js | Physics, double jump, dash, ribbon shots, theft, recovery, bagging and delivery |
| levels.js, surfaces.js, jobs.js, kitchen.js, chimney.js | Level data, ledge helpers, elf jobs, scenery and props |
| route.js | Platforms, tree positions and cached room scenery |
| elf-team.js, hazards.js | Swarms, rescue timing, baubles, trains and toy blocks |
| sprites.js, ribbons.js | Pixel costumes, character poses, wrapping and scoop effects |
| elf-lines.js, audio.js | Dialogue pools, capture queue, clip lookup, music and sound mixer |
| main.js, game.js, title.js, room.js, parlor.js | Earlier top-down version, including the persistent workshop and boss |

Ribbon Run has 31 lines each for Kevin, Pip and Squeaks and six for each girl, 111 audio clips. Groups are 17 capture, 6 taunt, 4 rescue and 4 swarm lines. The dental insurance line plays on bagging. Keep the taunts before capture. Check group boundaries and filename indexing when adding lines. tools/elf-pitches.py regenerates Pip and Squeaks locally with FFmpeg and overwrites those variants. It has its own clip list. Avoid applying pitch twice.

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
3. Expand the short opening rhyme into a skippable storybook intro about Barry’s elf rebellion, dental insurance and the Christmas deliveries. Keep the humour and non-lethal capture premise.
4. Adapt permanent Santa skills, weapon upgrades and family-thrown power-ups to the side-scroller. Those systems belong to the earlier prototype today. Consider a boss and a return to the sleigh after deliveries.

Update this handoff after major decisions, including what was tested and what remains unfinished.
