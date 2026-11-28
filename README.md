# dunge.io

Daily dungeon autobattler. Each UTC day seeds a shop (10 of 40 items, 10 of 40 skills) and a dungeon. Spend 60 gold and 24 XP on a build, then watch your hero fight one battle per room until death. Score = rooms cleared x 100 + kills x 10.

Rogue-style ASCII for now; voxel pixel art later.

```
npm i
npm run build      # dist/index.html, single self-contained page
npm run typecheck
npm run balance    # 3000 random builds x 4 dates, also checks determinism
```

`?date=YYYY-MM-DD` plays any day.

| File | Role |
| --- | --- |
| `src/rng.ts` | Seeded RNG, UTC date |
| `src/data.ts` | Items, skills, monsters, ASCII sprites |
| `src/sim.ts` | Pure deterministic sim; will be shared with the leaderboard server for re-verification |
| `src/main.ts` | ASCII renderer (shop, JRPG battle scene, tombstone) and input |
