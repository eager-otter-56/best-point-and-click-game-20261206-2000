[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/eager-otter-56/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/eager-otter-56/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# The Lighthouse Keeper's Night

A one-scene point-and-click game. Night is falling, a ship is creeping
toward the rocks, and the lighthouse lamp is dark. Oil the lamp, turn
the rusted crank, answer the captain's signal with the code from the
logbook — then light the lamp and bring the ship home.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). Everything is mouse and keyboard; there are no
downloads and no network requests.

- **Click a hotspot** to use it. The three hotspots — LENS LAMP,
  CRANK, LOGBOOK — always show a glowing ring and a label with their
  current state (DRY / READY, RUSTED / OILED / TURNED).
- **Click an inventory item** (Oil Can, Signal Code Card) to pick it
  up, then click a hotspot to use it there. Keys `1` and `2` pick the
  items; `Esc` closes the logbook.
- **Click the window** to hail the captain. He remembers what you
  have done: his signal changes after you oil the lamp, after you
  turn the crank, and after you answer him.
- **The puzzles, in story order:** oil the lamp (a dry lamp will not
  light) → oil the crank, then turn it (rust will not turn dry) →
  read the logbook, then flash the answer long-short-long with the
  code card → light the lamp. The lamp burns, the beam reaches the
  sea, the ship clears the rocks.

## Screenshots

The four shots in `screenshots/` are one playthrough, taken
deterministically with `?shot=cover|oil|signal|end&seed=1`:

1. `1-cover.png` — the lamp room, the keeper, all three hotspots, the
   captain's signal, the opening line.
2. `2-oil.png` — the oil can at the lamp, the oil streak, LENS LAMP
   now READY.
3. `3-signal.png` — the logbook open on the code page, the code card
   selected, the answer flashed back to the ship.
4. `4-lit.jpg` — the lamp lit, the beam over the sea, the ship past
   the rocks, 3/3.

## Files

- `game/index.html` — page skeleton, canvas 1280x720.
- `game/main.js` — boot, game loop, state machine, `?shot=` handling.
- `game/scene.js` — lamp room, night sea and ship (canvas vector art).
- `game/keeper.js` — the keeper, drawn and walked (lerp, two poses).
- `game/hotspots.js` — hotspot hit-testing, rings and state labels.
- `game/dialogue.js` — dialogue lines and the captain's memory.
- `game/puzzles.js` — the three-puzzle causality as a pure state
  machine (tested by `tests/logic.test.mjs`, run with
  `node tests/logic.test.mjs`).
- `game/inventory.js` — the inventory band and the objective counter.
- `game/audio.js` — synthesized WebAudio blips, fail-safe.
- `game/style.css` — the bands, cursor and type.
- `main.ts` — copies `game/` and `screenshots/` to the output
  directory and writes `dossier.json` with `buildDossier` from
  `vendor/makefun-game.ts` (the kit's copy, unchanged).

## License

MIT. See `LICENSE`.
