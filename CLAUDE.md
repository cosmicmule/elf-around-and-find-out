# Season’s Beatings — Claude handoff

Updated 2026-12-17. Read the latest request and inspect the local working tree before editing.

## Resume here first — girl elves in Ribbon Run

The user asked for girl elves wearing different coloured dresses with female voices. They then requested a Claude handoff because the five-hour limit was near. Continue this feature first. Kevin, Pip and Squeaks already work. At this checkpoint the new audio is on disk, **the girl sprites and runtime integration are still pending**. No changes to the live cast were made for this feature yet.

**Do not re-record these lines.** 18 new ElevenLabs clips have been generated locally (667 credits total). They are six distinct lines for each of three female cartoon voices. Names, colours and casting are provisional choices. No more credits are needed for this implementation. Files are under assets/audio/. Here are the zero-based subtitle indices in src/elf-lines.js, in order of three captures, one taunt, one rescue and one swarm call.

| Proposed variant | Folder | Voice | Dress idea | Indices |
| --- | --- | --- | --- | --- |
| 3 Holly | holly/ | Laura | Cranberry with white trim | 0, 4, 12, 21, 23, 28 |
| 4 Ivy | ivy/ | Lily | Turquoise with gold trim | 3, 7, 16, 19, 24, 27 |
| 5 Noel | noel/ | Jessica | Sunflower yellow with pink trim | 2, 5, 10, 22, 26, 29 |

1. In src/sprites.js extend wardrobe and elf() with three readable flared dress silhouettes, distinct hats, hair and winter shoes. Keep feet anchored and show the outfit while carrying, jumping, tied and shrinking into the sack. Match the chunky original pixel art. Show the user a lineup and gameplay screenshot during work.
2. In src/runner.js replace the three-voice spawn rotation with an interleaved order such as [0,3,1,4,2,5]. The voice index is also the outfit ID. src/scroll.js already passes it to elf() for both live and captured sprites.
3. In src/elf-lines.js define available subtitle IDs per voice. The original three each have all 31. Load only the available files for the new three using the current filename rule. Count 111 total clips, not 186. Resolve voice before choosing a line. Preserve the existing group shuffle for Kevin/Pip/Squeaks and use separate pools for the new actors. Never play Kevin as fallback for a girl elf. Skip missing clips gracefully. Keep subtitles, interruptions, queued scoops and music ducking working.
4. Update tools/voice-test.cjs for the sparse sets, all four event types and mixed-voice queued captures. Update tools/costume-check.cjs to render a 3×2 lineup with all six names. Run the checks below, inspect the screenshots and open scroll.html in Brave. Test the first room, a rescue, a swarm and bagging. Present progress and any remaining limits to the user.
5. Update this section after integration. No pending API calls. Do not launch a new campaign rewrite or replace the original three characters.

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
| route.js | Platforms, tree positions and cached room scenery |
| elf-team.js, hazards.js | Swarms, rescue timing, baubles, trains and toy blocks |
| sprites.js, ribbons.js | Pixel costumes, character poses, wrapping and scoop effects |
| elf-lines.js, audio.js | Dialogue pools, capture queue, clip lookup, music and sound mixer |
| main.js, game.js, title.js, room.js, parlor.js | Earlier top-down version, including the persistent workshop and boss |

Ribbon Run has 31 lines per elf, 93 audio clips. Groups are 17 capture, 6 taunt, 4 rescue and 4 swarm lines. The dental insurance line plays on bagging. Keep the taunts before capture. Check group boundaries and filename indexing when adding lines. tools/elf-pitches.py regenerates Pip and Squeaks locally with FFmpeg and overwrites those variants. It has its own clip list. Avoid applying pitch twice.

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
