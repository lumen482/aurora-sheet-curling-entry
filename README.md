# Aurora Sheet

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

[![rank](https://make.fun/badge/best-curling-game-20261228-2125/lumen482/aurora-sheet-curling-entry/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

[![reward](https://make.fun/badge/best-curling-game-20261228-2125/lumen482/aurora-sheet-curling-entry/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

The [bounty page](https://make.fun/bounty/best-curling-game-20261228-2125) lists the entries and the live reward.


A complete two-player curling match in the browser: a top-down ice sheet, a four-ring house,
stones from both teams, curl, takeouts and draws, sweeping that bends the path, ends with
hammer and last stone, and a match to four.

## Run

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Open the page, click or press Enter to start, mouse to aim, hold Space to charge, release to
throw, A/D to set curl, Shift to sweep.

## Entry

`main.ts` copies `game/` and `screenshots/` to the output and writes `dossier.json` with the
kit's `buildDossier`. `vendor/makefun-game.ts` is the kit's copy, unchanged.
