// Held-out check with a different shopper seed: where random builds die, clear rate, replay determinism.
import { day, replay, randomPlay, finalScore } from '../src/sim';
import { DAILY_ROOMS } from '../src/data';
import { mulberry32 } from '../src/rng';

const dates = process.argv.slice(2).length ? process.argv.slice(2) : ['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02'];
for (const date of dates) {
  const r = mulberry32(12345);
  const d = day(date);
  let cleared = 0; const deaths = new Array(DAILY_ROOMS + 2).fill(0);
  const N = +(process.env.SAMPLES ?? 5000);
  const scores = new Set<string>();
  for (let k = 0; k < N; k++) {
    const run = randomPlay(date, r, d);
    if (!run.dead) cleared++; else deaths[run.room + 1]++;
    const sc = finalScore(run).total;
    scores.add(`${run.room}:${sc}`);
    if (k < 100) {
      const v = replay(date, run.cls, run.stages, run.choices, !run.dead);
      if (typeof v === 'string' || finalScore(v).total !== sc) throw new Error('replay mismatch ' + v);
    }
  }
  const reach4 = N - deaths.slice(1, 5).reduce((a, b) => a + b, 0);
  console.log(`${date} diff [${d.diff.join(', ')}]  deaths r1-5: ${deaths.slice(1, 6).map(x => (x / N * 100).toFixed(0) + '%').join(' ')}  reach boss ${(reach4 / N * 100).toFixed(1)}%  boss kills ${reach4 ? ((1 - cleared / reach4) * 100).toFixed(1) : '-'}%  clear ${(cleared / N * 100).toFixed(2)}%  distinct (room,score) ${scores.size}`);
}
