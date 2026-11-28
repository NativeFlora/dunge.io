# dunge.io

Daily dungeon autobattler. Each UTC day seeds the hero's base stats, a shop (10 of 40 items, 10 of 40 skills), five rooms and a named room-5 boss.

- Name your hero, see the day's stat spread and boss, then spend 40 gold / 14 XP.
- Each room is one JRPG-style autobattle. Clearing it pays gold and XP, and the shop reopens.
- Kill the room-5 boss to conquer the day, then finish or continue into infinite mode.
- Score: 50 x room number per clear, 10 per kill (50 per boss), +500 per boss room.

Rogue-style ASCII for now; voxel pixel art later.

```
npm i
npm run build      # dist/index.html, single self-contained page
npm run typecheck
npm run balance    # 2000 random shoppers x 5 dates, checks clear rate and replay determinism
```

`?date=YYYY-MM-DD` plays any day.

| File | Role |
| --- | --- |
| `src/rng.ts` | Seeded RNG, UTC date |
| `src/data.ts` | Items, skills, monsters, ASCII sprites |
| `src/sim.ts` | Pure deterministic sim (`newRun`, `buy`, `sell`, `fight`, `replay`); will be shared with the leaderboard server for re-verification |
| `src/main.ts` | ASCII renderer (title, box shop, battle scene, victory, tombstone) and input |
