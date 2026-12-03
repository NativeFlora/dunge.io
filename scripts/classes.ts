// Every class played by the same random shopper on the same days: reach-boss rate, clear rate and mean daily score.
// LICH='{"maxHp":-10,"mag":8}' overrides the Lich's stat line for tuning runs.
import { day, newRun, randomShopper, randomNpc, randomChoice, fight, choose, rise, finalScore } from '../src/sim';
import { CLASSES, DAILY_ROOMS } from '../src/data';
import { mulberry32 } from '../src/rng';

if (process.env.LICH) CLASSES.find(c => c.id === 'lich')!.stats = JSON.parse(process.env.LICH);
const N = +(process.env.SAMPLES ?? 300);
const dates = Array.from({ length: +(process.env.DAYS ?? 10) }, (_, k) => new Date(Date.UTC(2026, 10, 20 + k)).toISOString().slice(0, 10));
const only = process.argv.slice(2);
const rows: { id: string; boss: number; clear: number; score: number; rose: number }[] = [];
for (const c of CLASSES) {
  if (only.length && !only.includes(c.id)) continue;
  let boss = 0, clear = 0, score = 0, rose = 0, n = 0;
  for (const date of dates) {
    const r = mulberry32(777), d = day(date);
    for (let k = 0; k < N; k++) {
      const run = newRun(date, c.id, d);
      randomShopper(run, r);
      while (!run.dead && run.room < DAILY_ROOMS) {
        fight(run, false);
        if (run.dead && !process.env.NORISE && rise(run)) { rose++; randomShopper(run, r); }
        else if (!run.dead) { choose(run, randomChoice(r)); if (run.room < DAILY_ROOMS) randomNpc(run, r); }
      }
      n++; if (run.room >= DAILY_ROOMS - 1) boss++; if (!run.dead) clear++; score += finalScore(run).total;
    }
  }
  rows.push({ id: c.id, boss: boss / n * 100, clear: clear / n * 100, score: score / n, rose: rose / n * 100 });
}
rows.sort((a, b) => b.score - a.score);
for (const x of rows) console.log(`${x.id.padEnd(11)} boss ${x.boss.toFixed(1).padStart(5)}%  clear ${x.clear.toFixed(1).padStart(5)}%  score ${x.score.toFixed(0).padStart(6)}${x.rose ? `  rose ${x.rose.toFixed(0)}%` : ''}`);
