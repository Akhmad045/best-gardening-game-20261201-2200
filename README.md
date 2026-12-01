[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Akhmad045/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Akhmad045/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Tansy & Thyme — A Four-Season Kitchen Garden

A gardening game for the [make.fun "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

You inherit a walled kitchen garden — 12 beds, 8 crops, 4 seasons, 28 days. Plant a seed, water it,
harvest it ripe, sell the basket, fill market orders, and reach 300 coins by the Harvest Festival
on Day 28. In-season crops grow twice as fast as out-of-season ones, so the calendar is the
strategy: quick lettuce in spring, tomatoes in the summer sun, pumpkins for the autumn festival —
and the rare Moonpetal, which blooms only under cold autumn and winter moons. Water carries between
days, so a soaked bed keeps growing; a bed left dry stalls, then wilts. Rain waters every bed for
free. Bees visit flowering crops and hurry them along; weeds and aphids slow a bed down until you
clear them.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server, e.g. `node serve.ts`). No network, no build step, no libraries — vanilla JavaScript canvas, a hand-written garden simulation, and procedural WebAudio sounds.

| Action | Key | What it does |
| --- | --- | --- |
| Tools | 1–4 | Trowel (plant), Watering Can, Harvest Basket, Shovel |
| Seeds | 5–0, -, = | Pick a seed packet (or click it) — the trowel plants it |
| Buy seeds | B | Buy 3 more of the selected seed |
| Sell basket | V | Sell everything in the basket at market price |
| End the day | Space or Enter | Grow the garden overnight, deal new market orders |
| Pond | Click | Refill the watering can (6 waters, free) |
| Pause | P or Esc | Pause the game |
| Mute | M | Silence the garden |

## The rules

- **Plant:** click a bed with the trowel to plant the selected seed. Seeds cost coins; a packet of 3 costs three times one seed.
- **Water:** the can holds 6 waters and refills free at the pond (and every morning). A watered bed grows overnight and dries by one; a dry bed stalls, and after 2 dry days the plant wilts — water it to revive it, at the cost of a little growth.
- **Grow:** each crop ripens on its own schedule — lettuce 2 days, pea and carrot 3, kale and tomato 4, sunflower 5, pumpkin 6, Moonpetal 7. In-season crops grow at full speed; out-of-season at half speed. Bees on a flowering crop add speed; weeds and aphids halve it.
- **Harvest:** click a ripe crop with the basket. Ripe crops glow gold and wait in the bed until picked.
- **Sell & deliver:** sell the basket at market price (V), or click a market order to deliver it from the basket for a 1.5× bonus.
- **Festival:** Day 28 ends with the Harvest Festival. Reach 300 coins to earn the title Master Gardener.

## The code

One job per file, named for what it does, under `game/src/`: `config` (tuning, palette, layout),
`random` (seeded RNG), `input` (keyboard + pointer), `audio` (procedural WebAudio), `crops` (the 8
crops: seasons, schedules, prices), `calendar` (the 28-day year and weather), `beds` (plant, water,
harvest, weeds, aphids, wilt), `economy` (coins, seeds, basket, market orders), `world` (rules,
days, bees, events), `render` (canvas drawing, plants at every stage, HUD), `shots` (staged
screenshot scenes), `main` (boot + loop). The four screenshots are real renders of the game's own
code (`?shot=start|play|harvest|end&seed=1`), taken with Playwright's bundled Chromium.

Referral: `4g7knchf`
