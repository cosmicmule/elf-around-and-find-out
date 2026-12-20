# Season’s Beatings — agent guide

Read [CLAUDE.md](CLAUDE.md) first. It is the single handoff for every agent (Claude and Codex): what the game is, creative decisions, code map, checks and next steps. Keep project facts there, not here. Then read [ROADMAP.md](ROADMAP.md) for the build order, Manny’s decisions and what is waiting for approval.

## Sharing the folder

- Manny’s latest request wins over either document.
- Before editing, run `git status --short` and read the table below. Uncommitted changes you did not make belong to the other agent. Never discard, reformat or commit them.
- Add a row before starting and remove it when finished. Do not edit files another row lists. If you need one, ask Manny.
- Both agents may be in this same folder, so do not switch branches while a row from the other agent is open. Once work is committed, use one branch per agent, such as `claude/topic` or `codex/topic`.
- Commit, push or merge only when Manny asks.
- New ElevenLabs audio spends credits. Ask Manny first, and never print, copy or commit the key.
- Run the checks in CLAUDE.md, then update its handoff section with what changed, what was tested and what remains.

## Active work

| Agent | Task | Files |
| --- | --- | --- |
| none | | |

## Handover, 2026-12-17

Claude committed everything and has no work in progress, so every file is free. Manny may have Codex carry on until Claude is available again.

- Start a branch from `main`, such as `codex/weapons`. Pushing `claude/boss-levels` publishes the online game, so leave it alone unless Manny asks.
- Done 2026-12-18: living-room walls, cellar art and gingerbread UI. Claude has wired them in. New art requests go in ROADMAP.md.
- **Next for Codex (2026-12-19): “turn the toy workshop into the family basement” in ROADMAP.md.** The older list below is delivered.
- Next for Codex (2026-12-18): the toy workshop, then the grand staircase, then the bathroom, then the attic, then the rooftop and ending (bedroom art is delivered). Each has a “Codex task: art for …” section in ROADMAP.md.
- Next up: the buyable weapons, then the cellar. Ask Manny how the longer levels feel before changing the difficulty.
- Not approved: any new recording, merging into main, or publishing the game online.
- When you stop, remove your row above, update ROADMAP.md, and tell Manny what is and is not committed.
