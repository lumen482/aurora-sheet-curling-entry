# Aurora Sheet — design

## What it is

A complete two-player curling match in the browser: one ice sheet, a four-ring house, stones
from two teams, curl, draws, takeouts, sweeping that bends a stone's path, ends with hammer
and last stone, and a match to four. The starter in the kit was a block-dodger; this is an
original game built for the "Make the best curling game" bounty.

## Physics

- The sheet is a fixed 1280x720 logical space. The hack is at the bottom centre, the house
  near the top. Stones are 17 px discs with equal mass.
- A stone slides with friction deceleration (`STONE.friction`, 26 px/s²). Sweeping while the
  stone is moving scales friction to 72% and paints a visible brush trail; this is the only
  mechanical advantage the player has besides aim and power.
- Curl is a sideways acceleration (`STONE.curl`, 15 px/s²) that grows with speed, so a stone
  bends more as it slides. The player sets curl with A/D; the AI sets it randomly per shot.
- Stones collide with equal-mass elastic resolution: the normal velocity components are
  exchanged and overlaps are separated. A stone that stops before the hog line, or that leaves
  the sheet, is removed. The back line is out of play; the hog line is the minimum crossing.
- An end is scored by counting a team's stones closer to the button than every stone of the
  other team (the standard "closest stone" rule). The hammer alternates each end; the team
  without the hammer throws first. Three ends, first to four points, ends the match.

## Controls

Mouse to aim, hold Space to charge power, release to throw, A/D to set curl, Shift to sweep,
Enter/click to start or restart, R to restart after the match.

## AI

On its turn the AI looks for an opponent stone in the house. With 62% probability it takes the
closest one out with a hard shot; otherwise it draws toward the button with a little curl and
variable weight. It is a heuristic, not a learned policy — the point is a complete, readable
match, not a strong opponent.

## Screenshot modes

`?shot=start|play|end|over&seed=N` renders deterministic states for the dossier:
the title, a mid-end with both teams, a moving stone and a brush trail, an end-over card, and
the final score. The game itself is the same code; the modes only build a position.

## Files

- `game/index.html` — canvas shell and controls.
- `game/src/config.js` — dimensions, stone physics, palette, match length.
- `game/src/rng.js` — seeded PRNG for reproducible shot modes.
- `game/src/sheet.js` — stone integration, collisions, hog/back-line removal, scoring.
- `game/src/input.js` — keyboard/pointer bindings, charge and release handling.
- `game/src/game.js` — turns, throws, AI, ends, match state, shot modes.
- `game/src/render.js` — ice, house, stones, brush, HUD, title/end/over screens.
- `game/src/main.js` — bootstrap and loop.
- `main.ts` — copies `game/` and `screenshots/` and writes `dossier.json` with the kit's
  `buildDossier`; `vendor/makefun-game.ts` is the kit's copy, unchanged.

## Run

```sh
node serve.ts     # or any static server for game/
```

Open `game/index.html`, click or press Enter, and play.