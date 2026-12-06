# The Last Lighthouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ty-kepo/point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ty-kepo/point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click rescue in one stormy night. You are **Wirya**, keeper of the
last lighthouse on Tanjung Jati. Your lamp is dead — burnt wick, empty tank,
rusted crank — and the passenger ship *Arunika* is running blind for the reef.
Her captain is your daughter. Mend the light, turn it on the water, and ring
the fog bell so she can steer by its voice.

## How to play

- **Click** a glowing hotspot: Wirya walks there and uses it. Double-click to hurry.
- **Click an object** in your pockets, then click where to use it.
- **Look / Take / Use / Talk** buttons change what a click means; right-click examines.
- **Keys:** ← → walk · Tab picks a hotspot · Enter uses it · 1–4 change rooms · H hint · M mute.
- The ship only nears the rocks when you solve something — there is no losing to a timer.
- Stuck? The **Hint** button always knows the next step, in three shades of explicit.

The rescue is a chain of story logic: a stool reaches the matches, a key by the
pier door opens the drawer with the spare wick, the can fills at the barrel,
and the lamp wants wick, oil and flame in that order — then its rusted crank
wants the dregs. Captain Sari remembers what you did: ring the bell early and
she will steer by it; light the lamp and she will tell you what she sees.

## Run it

Static files, no build step, no network. Serve `game/` with any static server:

```
node serve.ts        # then open http://localhost:8080
```

Hand-in program (copies `game/` + `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — the shell and HUD (goal banner, ship pips, verbs, pockets, dialogue).
- `game/src/state.js` — game state, items, the rescue plan and tiered hints.
- `game/src/rooms.js` — the four rooms and every hotspot's place and natural verb.
- `game/src/puzzles.js` — the chain of cause and effect; every wrong move answers in story terms.
- `game/src/dialogue.js` — Wirya's asides and Captain Sari's radio calls, which track your deeds.
- `game/src/paint.js` — the painted scenes: storm, sea, reef, the Arunika, four rooms.
- `game/src/keeper.js` — Wirya's lantern-lit silhouette and his walk.
- `game/src/hud.js`, `game/src/input.js`, `game/src/sound.js` — HUD rendering, mouse/keyboard, synthesized sound.
- `game/src/shots.js` — screenshot presets (`?shot=cover|kamar|gudang|end`).
- `main.ts` — the hand-in program. `serve.ts` — a local static server for play-testing.

All art is drawn with canvas code and all sound is synthesized with WebAudio;
the game loads nothing from the network.

## License

MIT — see `LICENSE`.
