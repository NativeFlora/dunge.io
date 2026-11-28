# dunge.io

Daily dungeon autobattler. Each UTC day seeds the hero's base stats, a shop (10 of 40 items, 10 of 40 skills, prices +/-30%), five rooms and a named room-5 boss.

- Start with 120 gold / 40 XP. Items (15-90g) and skills (6-36xp) are expensive and strong: a run affords a couple.
- Each room is one deterministic JRPG-style autobattle. No chance anywhere in combat: crit, evade and double strike are "every Nth" ratings.
- After each cleared room pick one: a free loot item, a purse of gold+XP, or skip for bonus score. Then the shop reopens.
- Kill the room-5 boss to conquer the day, then finish or continue into infinite mode.
- Score sums rooms, bosses, kills, damage dealt, pace, HP after each room, skip bonuses and unspent gold/XP/HP/MP, with odd weights so runs rarely tie. Cheaper builds score more.
- Daily board: the published artifact stores each player's ranked run in its db (`runs/<uid>`); every entry is re-simulated before it is shown. "Watch top run" replays the leader's purchases, fights and choices.

Rogue-style ASCII for now; voxel pixel art later.

```
npm i
npm run build      # dist/index.html, single self-contained page
npm run typecheck
npm run balance    # held-out random shoppers: clear rate, death rooms, replay determinism
npm run calibrate -- 2028-01-01 2028-12-31   # regenerate src/difficulty.ts
```

`?date=YYYY-MM-DD` plays any day.

| File | Role |
| --- | --- |
| `src/rng.ts` | Seeded RNG, UTC date |
| `src/data.ts` | Items, skills, monsters, ASCII sprites |
| `src/sim.ts` | Pure deterministic sim (`newRun`, `buy`, `sell`, `fight`, `replay`); will be shared with the leaderboard server for re-verification |
| `src/difficulty.ts` | Generated per-day difficulty so ~1.5% of random builds clear room 5 (dates outside fall back to 1.6) |
| `src/sprites.ts` | Pixel sprites with voxel shading for all 40 items and 40 skills (12x12 masks + palettes, drawn to canvas) |
| `src/main.ts` | ASCII renderer (title, box shop, battle scene, victory, tombstone) and input |
