# dunge.io

Daily dungeon autobattler (the daily delve). Each UTC day seeds three classes to pick from, base stats, a shop (10 of 140 items, 10 of 140 skills, prices +/-30%), five rooms and a named room-5 boss.

- Start with 120 gold / 40 XP. Items (15-90g) and skills (6-36xp) are expensive and strong: a run affords a couple.
- Classes: Knight, Rogue, Mage, Cleric, Ranger, Berserker, Monk, Warlock, each with one strong ability. The title shows the day's three with their stat spreads and ability tooltips; pick one.
- HP does not refill between rooms; the Rest stat restores that much HP after each cleared room. MP refills fully between rooms.
- Each hero turn: cast the next affordable spell in the rotation, then make a weapon attack. Freeze/Blind leave a foe immune to both for 2 turns (bosses 3). Reflected damage (thorns, mirror, bash) is capped at 6% of the foe's max HP per hit.
- Interactions: items and skills apply statuses to foes (Burn, Chill, Shock, Poison, Bleed, Wet, Oil, Mark) that react with each other (Explosion, Steam, Thaw, Freeze, Conduct, Toxic smoke, Shatter). Mods also fire on triggers (battle start, each turn, hit, crit, cast, kill, hurt, block, dodge, reaction, low HP, room clear), include pets that act every turn, and keystones that bend rules (Piggy Bank, Glass Sword, Hourglass, Prism, Contagion Jar...). The shop marks items that combo with your build.
- Each room is one deterministic JRPG-style autobattle. No chance anywhere in combat: crit, evade and double strike are "every Nth" ratings.
- The starting shop is the only full shop and closes once you enter room 1. After each cleared room pick a free loot item, a purse of gold+XP, or skip for bonus score, then meet one of 30 NPCs (trader, teacher, nurse, smith, archmage, altar, pawnbroker, enchanter...) who sell items, skills, heals, upgrades, spells, effects and pets. The stop before the boss is always Mumble's shop: a cornered market with some shelves at +50%. Shopkeepers talk in Jump King-style bubbles.
- Kill the room-5 boss to conquer the day, then finish or continue into infinite mode.
- Score sums rooms, bosses, kills, damage dealt, pace, HP after each room, skip bonuses and unspent gold/XP/HP/MP, with odd weights so runs rarely tie. Cheaper builds score more.
- Daily board: the published artifact stores each player's ranked run in its db (`runs/<uid>`); every entry is re-simulated before it is shown. "Watch top run" replays the leader's purchases, fights and choices.

Look: cute and vibrant. Voxel-shaded loot sprites, chibi heroes and monsters, candy-coloured torchlit dungeon.

```
npm i
npm run build      # dist/index.html, single self-contained page
npm run typecheck
npm run balance    # held-out random builds: deaths per room, boss kill rate, replay determinism
npm run calibrate -- 2028-01-01 2028-12-31   # regenerate src/difficulty.ts
```

`?date=YYYY-MM-DD` plays any day. "Random delve" on the title starts an unranked run on a random calibrated day.

| File | Role |
| --- | --- |
| `src/rng.ts` | Seeded RNG, UTC date |
| `src/data.ts` | Classes, original 40+40 items/skills, spells, statuses, reactions, monsters, scoring weights |
| `src/content.ts` | The 100 + 100 interacting items/skills and new spells |
| `src/synergy.ts` | Which mods combo (shared statuses, reactions, keystones) |
| `src/shapes.ts`, `src/chibi.ts` | Pixel masks for new items/skills and chibi characters |
| `src/sim.ts` | Pure deterministic sim (`newRun`, `buy`, `sell`, `fight`, `replay`); will be shared with the leaderboard server for re-verification |
| `src/npc.ts` | The 30 NPCs, their offers, hidden boons, and the last shop |
| `src/difficulty.ts` | Generated per-room difficulty (calibrated 2026-11-20 to 2027-06-30). Random builds (buy random things until broke) lose ~29% in each of rooms 1-4 (~75% total), and the boss kills ~99% of the rest. Other dates use median defaults |
| `src/sprites.ts` | Pixel sprites with voxel shading for all 40 items and 40 skills (12x12 masks + palettes, drawn to canvas), plus minimalist class and monster sprites |
| `src/main.ts` | HTML screens (title, shop, reward choice, sprite battle scene, victory, results, replay) and input |
