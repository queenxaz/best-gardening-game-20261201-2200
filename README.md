# Sunnybrook Hollow — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/queenxaz/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/queenxaz/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game that runs offline in a desktop browser
from static files. Till the soil, plant seeds, keep them watered, and
harvest the glow — across four seasons, each with its own star crop that
pays double.

## How to play

- **Hoe [1]** — till wild grass into plantable soil; pull weeds.
- **Seeds [2]** — plant the selected seed on tilled soil. Click a seed in
  the Seed Shop to buy one (and select it). Keys Q/W/E/R/T/Y pick a seed.
- **Watering Can [3]** — click a plot to soak it. Crops only grow while
  their soil is moist; moisture carries between days and dries out in sun.
  Rain waters everything for free.
- **Basket [4]** — click a ripe, glowing crop to harvest it into your
  basket, then sell the basket for coins.

**End Day** (or Space) advances to the next day: crops grow, weather
changes, weeds sprout and grubs visit. A season lasts 10 days; the
season summary pays a bonus for every star crop harvested. After four
seasons the year ends with your final score.

Watch out for weeds (they choke growth — hoe them out) and grubs
(click to shoo them away). Planting in season grows faster; planting the
season's star crop pays double when sold. Earn XP to level up and unlock
new seeds: Pip Pea, Amber Carrot, Ember Chili, Honey Melon, Star Berry,
and Moon Gourd.

## Controls

- Mouse: click plots, seeds, tools and buttons
- 1–4: select tool · Q/W/E/R/T/Y: select seed
- Space: end day · P / Esc: pause · M: mute the garden tune

## Running it

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) or open `game/index.html` through a local server.
No network requests, no build step, no external assets — all art is drawn
in code and all sounds are synthesized with WebAudio.

## Entry

Built for the make.fun bounty "Make the best gardening game"
(`best-gardening-game-20261201-2200`). `main.ts` copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` with the vendored
`vendor/makefun-game.ts` library. MIT licensed.
