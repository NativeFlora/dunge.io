# dunge.io

Daily dungeon autobattler. Each UTC day seeds the hero's base stats, a shop (10 of 40 items, 10 of 40 skills), five rooms and a named room-5 boss.

- Name your hero, see the day's stat spread (HP, MP, ATK, DEF, MAG, RES, SPD, CRIT, DODGE) and boss, then spend 100 gold / 30 XP. Prices swing up to 30% either way each day.
- Each room is one JRPG-style autobattle. Spell skills cast automatically using MP. Enemies have their own DEF/MAG/RES and abilities (bolts, heals, breath, drain, poison, regen, enrage).
- Clearing a room drops a little loot and the shop reopens.
- Kill the room-5 boss to conquer the day, then finish or continue into infinite mode.
- Score: 50 x room number per clear, 10 per kill (50 per boss), +500 per boss room.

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
| `src/main.ts` | ASCII renderer (title, box shop, battle scene, victory, tombstone) and input |
