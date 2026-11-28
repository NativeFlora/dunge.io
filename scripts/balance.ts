// Held-out check: different shopper seed from calibration. Reports clear rate, death rooms, replay determinism.
import { day, newRun, fight, replay, randomShopper, randomChoice, choose, finalScore } from '../src/sim';
import { DAILY_ROOMS } from '../src/data';
import { mulberry32 } from '../src/rng';

const dates = process.argv.slice(2).length ? process.argv.slice(2) : ['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02'];
for (const date of dates) {
  const r = mulberry32(12345);
  const d = day(date);
  let cleared = 0; const deaths = new Array(DAILY_ROOMS + 2).fill(0);
  const N = 5000;
  const scores = new Map<string, number>(); const sigs = new Set<string>();
  for (let k = 0; k < N; k++) {
    const run = newRun(date);
    while (!run.dead && run.room < DAILY_ROOMS) { randomShopper(run, r); fight(run, false); if (!run.dead) choose(run, randomChoice(r)); }
    if (!run.dead) cleared++; else deaths[run.room + 1]++;
    const sc = finalScore(run).total;
    scores.set(`${run.room}:${sc}`, (scores.get(`${run.room}:${sc}`) ?? 0) + 1);
    sigs.add(JSON.stringify([run.stages.map(st => [...st.items, ...st.skills].sort()), run.choices]));
    if (k < 200) {
      const v = replay(date, run.stages, run.choices, !run.dead);
      if (typeof v === 'string' || finalScore(v).total !== sc) throw new Error('replay mismatch ' + v);
    }
  }
  console.log(`${date} diff ${d.diff} boss ${d.bossName} (${d.boss.name})  clear ${(cleared / N * 100).toFixed(2)}%  deaths r1-5: ${deaths.slice(1, 6).map(x => (x / N * 100).toFixed(0) + '%').join(' ')}  distinct runs ${sigs.size}, distinct (room,score) ${scores.size}`);
}
