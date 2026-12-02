# Kebun Senja — Panen di Atas Langit

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Maranatha99/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Maranatha99/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Entry for make.fun bounty **best-gardening-game-20261201-2200** ("Make the best gardening game", $100 in USDC, 50 places paid). Use the referral code `s11m3687` on make.fun.

**Kebun Senja** is an original cozy gardening game on a city rooftop at golden hour. Plant 6 Indonesian crops — Kangkung, Bayam, Wortel, Cabai, Tomat, Labu — water the beds with your watering can, watch the soil carry its moisture between days, and sell the harvest when the season pays best.

## What is in the game

- **6 crops, 6 schedules** — Kangkung and Bayam pay in 2 days, Wortel in 3, Cabai in 4, Tomat in 5, Labu in 7. Every crop grows through 5 visible stages, from seed to a fruit-heavy bush.
- **Water and soil that carry between days** — a watered bed stays wet; a thirsty plant stalls. Water every day or every other day, your call.
- **4 seasons, 5 days each** — Kemarau, Hujan, Pancaroba, Panen Raya. The season's crops sell for 1.5x, so what you plant now is a real choice against what the season rewards.
- **Seed shop and harvest market** — buy seeds with coins, harvest into the basket, sell the whole harvest at once. Reach 500 coins for the Panen Raya celebration.
- **Feel** — planting, watering and harvesting answer at once; the day ends with a clean summary of what grew, what is thirsty and what is ready to pick.

## How to play

- Click a bed to plant the selected seed, water it with the watering can, or pick a mature crop.
- Click a seed row to pick it, or press **1–6**. **W** switches to the watering can. **Space** ends the day. **J** sells the whole harvest.
- Serve locally with `node serve.ts`, then open http://localhost:8080.

## Layout

- `game/index.html` — the page, one canvas.
- `game/src/config.js` — palette, crops, seasons, layout.
- `game/src/state.js` — the save shape and fresh start.
- `game/src/crops.js` — plant, water, grow overnight, harvest.
- `game/src/seasons.js` — the season calendar and sell prices.
- `game/src/shop.js` — buying seeds and selling the harvest.
- `game/src/input.js` — clicks and keys.
- `game/src/render.js` — everything drawn, plus hit-testing.
- `game/src/audio.js` — tiny WebAudio blips, no audio files.
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/main.js` — bootstrap and the game loop.
