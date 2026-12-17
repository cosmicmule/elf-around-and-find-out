# Season’s Beatings — agent guide

Read [CLAUDE.md](CLAUDE.md) first. It is the single handoff for every agent (Claude and Codex): what the game is, creative decisions, code map, checks and next steps. Keep project facts there, not here.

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
| Claude (branch claude/boss-levels) | Zoomed-out view, house map, cookie lives and bosses | src/ except main.js, game.js, title.js, room.js and parlor.js, scroll.html, tools/ |
