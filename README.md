# Elf Around & Find Out!

**Tie ’em up. Bag ’em. Save Christmas.** A Christmas pixel-art platformer where Santa wraps mischievous elves in ribbon, rescues stolen presents and battles his way through a house full of holiday chaos.

> The active game is the side-scroller at /scroll.html. See [ROADMAP.md](ROADMAP.md) for where it is going and [CLAUDE.md](CLAUDE.md) for how it works. Most of this page describes the first top-down prototype.

Working title for a browser roguelike. Santa delivers presents to family homes while cheeky elves try to steal them.

![Approved pixel art direction](art/reference/living-room.png)

## First playable room

Use a fixed three-quarter overhead camera, warm pixel art, expressive sprites and gold-trimmed HUD panels. The picture above is a design reference. Build separate scenery, actors and interface elements so everything can move independently.

- Move Santa with WASD and fire snowballs independently with the arrow keys.
- Deliver gifts to the marked spot under the tree. Intercept fleeing thieves and recover dropped presents.
- Let a parent or child toss a glowing speed cookie into the room. Show its landing spot and make the speed change visible.
- Show health, XP and delivery progress. For the prototype, try five gifts and a quick restart.

## Progression

Connect homes into a run. Offer temporary weapon upgrades during each run. Keep a permanent Santa skill tree between runs with movement speed, firing rate and unique weapon unlocks. Try a gingerbread shotgun and a bouncing candy cane alongside the snowball blaster.

## Sound

Compose an original looping home screen theme and reactive combat music. Give pickups, shots, impacts and deliveries distinct sounds. Pair short voiced jokes with speech bubbles. Audition Santa, an elf, Dad, Mum, a child, Grandma and Barry. The first system voice demos were rejected.

Use tools/Connect-ElevenLabs.command locally to verify voice list access. Keep the key outside the game. Pre-generate dialogue during production and ship only approved audio clips. Never call ElevenLabs from the browser game.

## Voice casting

[Reference exchange](assets/audio/deep-brian.mp3) · ElevenLabs Eleven v3

- **Santa — Brian** (provisional), American, warm and deep. Voice ID `nPczCjzI2devNBz1zQrb`. Use the [Brian take](assets/audio/santa-brian.mp3) with this FFmpeg filter at 44.1 kHz:
  `aresample=44100,asetrate=39290,aresample=44100,atempo=42000/39290,highpass=f=65,equalizer=f=145:t=q:w=0.85:g=3,equalizer=f=3000:t=q:w=1:g=1.5,loudnorm=I=-17:TP=-2:LRA=7,aresample=44100`
- **Male elf — Callum** (approved), mischievous and squeaky. Voice ID `N2lVS1w4EtoT3dr4eOWO`. Keep the [approved elf clip](assets/audio/squeaky.mp3). For new lines use:
  `aresample=44100,asetrate=66075,aresample=44100,atempo=0.76,loudnorm=I=-17:TP=-2:LRA=7,aresample=44100`

## Play the three-house build

Double-click Play.command on macOS to start the Python 3 server in Terminal and open Brave. Keep Terminal running during play. Alternatively run `python3 serve.py` and visit http://127.0.0.1:47251/. Use the same browser profile and address to retain progress. The game uses Canvas 2D and Web Audio with local assets. No API key is needed to play.

Click Play theme to hear Midnight Mischief. Press Enter to begin. WASD moves, arrows fire, Space dashes, E delivers at the dotted gold circle. Escape pauses. Use 1–3 to pick upgrades. Every delivered gift earns one workshop star. Three palette variations of the parlor share a floor plan. The last house also requires defeating Barry.

With Playwright and its Chromium installed, run `node tools/browser-check.cjs` and `node tools/flow-check.cjs` while the server is running. The flow test uses an isolated profile and stages late-game states.

## Ribbon Run

Open http://127.0.0.1:47251/scroll.html with the same local server for the side-scrolling prototype. The original remains at /. Move with A/D, jump twice with Space or W, drop through ledges with S, dash with Shift, aim ribbons with arrows and use E to bag elves. Reclaim stolen gifts and fight through to the boss at the end of each level.
