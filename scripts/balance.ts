import { day, newRun, buy, fight, replay, Run } from '../src/sim';
import { DAILY_ROOMS } from '../src/data';
import { mulberry32, shuffle, Rng } from '../src/rng';

function shopRandomly(run: Run, r: Rng) {
  const d = run.day;
  for (const m of shuffle(r, [...d.shop.items, ...d.shop.skills])) if (r() < 0.75) buy(run, m.id);
}

const dates = ['2026-11-28', '2026-11-29', '2026-12-01', '2027-01-15', '2027-03-03'];
for (const date of dates) {
  const r = mulberry32(7);
  const d = day(date);
  let cleared = 0; const reach: number[] = []; const deathRoom = new Array(30).fill(0);
  for (let k = 0; k < 2000; k++) {
    const run = newRun(date);
    while (!run.dead && run.room < 60) { shopRandomly(run, r); fight(run); }
    if (run.room >= DAILY_ROOMS) cleared++;
    reach.push(run.room); deathRoom[Math.min(29, run.room + 1)]++;
    const v = replay(date, run.stages.slice(0, run.room + 1));
    if (typeof v === 'string' || v.score !== run.score) throw new Error('replay mismatch ' + (typeof v === 'string' ? v : v.score + ' vs ' + run.score));
  }
  reach.sort((a, b) => a - b);
  const q = (p: number) => reach[Math.floor(p * (reach.length - 1))];
  console.log(`${date} boss=${d.bossName} (${d.boss.name}) base hp${d.base.maxHp} atk${d.base.atk} def${d.base.def} spd${d.base.spd}`);
  console.log(`  clear-5: ${(cleared / 20).toFixed(0)}%  rooms p10/50/90/max ${q(0.1)}/${q(0.5)}/${q(0.9)}/${q(1)}  deaths by room 1-6: ${deathRoom.slice(1, 7).join(' ')}`);
}
