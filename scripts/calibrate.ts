// Calibrates one difficulty curve per boss (each boss brings its own themed minions), shared by every day that
// boss appears. Nothing is solved per day: each curve is tuned on a pooled sample of random builds from many days,
// so the average strength of the game's items, skills, spells, classes and monsters is what makes a winning line
// extremely likely on any given day.
// Rooms 1-4 each kill ~29% of the random builds that reach them (~75% gone before the boss).
// The boss's damage (index 5) is tuned so ~4% of ALL random builds beat it; if even max damage can't, its toughness (index 4) rises.
// Usage: node calibrate.js 2026-12-01 2027-05-31   -> writes src/difficulty.ts (sampled from those days)
//        node calibrate.js check 2027-06-01 2027-07-30 -> share of (day, class) pairs with a winning line, no writes
import { writeFileSync } from 'fs';
import { day, newRun, randomRun, randomShopper, randomNpc, randomChoice, fight, choose, cloneRun, Run } from '../src/sim';
import { DAILY_ROOMS, BOSSES } from '../src/data';
import { DIFF_BASE } from '../src/difficulty';
import { mulberry32, hashStr } from '../src/rng';

export const REACH = +(process.env.REACH ?? 0.25); // share of random builds that reach the boss
/** Rooms ramp up: room 1 is a warm-up, room 4 the hardest. Each room's share of the total risk (log survival). */
const RAMP = [1, 2, 2.5, 3];
export const ROOM_KILL = RAMP.map(w => 1 - Math.pow(REACH, w / RAMP.reduce((a, b) => a + b, 0)));
export const CLEAR = +(process.env.CLEAR ?? 0.04); // share of all random builds that beat the boss
const BOSS_HIT_CAP = +(process.env.HITCAP ?? 6);
const N = +(process.env.SAMPLES ?? 60); // random builds per sample day

const dates = (from: string, to: string) => {
  const out: string[] = [];
  for (let t = Date.parse(from); t <= Date.parse(to); t += 864e5) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
};

/** Share of the population that survives the current room with diff[k] = m. */
function survive(pop: Run[], diff: number[], k: number, m: number): number {
  diff[k] = m;
  let ok = 0;
  for (const run of pop) { const c = cloneRun(run); fight(c, false); if (!c.dead) ok++; }
  return ok / pop.length;
}
function bisect(pop: Run[], diff: number[], k: number, target: number, lo = 0.02, hi = 60): number {
  for (let i = 0; i < 16; i++) {
    const mid = Math.sqrt(lo * hi); // geometric: multipliers span orders of magnitude
    if (survive(pop, diff, k, mid) > target) lo = mid; else hi = mid;
  }
  return Math.round(hi * 1000) / 1000;
}
export function calibrate(days: string[]): { diff: number[]; reach: number[] } {
  const diff = [1, 1, 1, 1, DIFF_BASE[4], 1]; // one array shared by every run, so a bisection moves all days at once
  let pop: Run[] = [];
  const rngs = new Map<string, () => number>();
  for (const date of days) {
    const r = mulberry32(hashStr(date + ':calib')); rngs.set(date, r);
    const d = day(date, diff);
    for (let k = 0; k < N; k++) { const run = randomRun(date, r, d); run.day.diff = diff; randomShopper(run, r); pop.push(run); }
  }
  const total = pop.length, reach: number[] = [];
  for (let n = 1; n <= DAILY_ROOMS; n++) {
    reach.push(pop.length);
    if (n < DAILY_ROOMS) diff[n - 1] = bisect(pop, diff, n - 1, 1 - ROOM_KILL[n - 1]);
    else {
      const t = Math.min(1, CLEAR * total / pop.length);
      diff[5] = bisect(pop, diff, 5, t, 0.02, BOSS_HIT_CAP);
      if (diff[5] >= BOSS_HIT_CAP) diff[4] = bisect(pop, diff, 4, t, diff[4], 200); // past the cap a boss gets tougher, not harder-hitting: one-shot bosses leave no winning line
    }
    const next: Run[] = [];
    for (const run of pop) {
      const r = rngs.get(run.day.date)!;
      fight(run, false);
      if (!run.dead) { if (n < DAILY_ROOMS) { choose(run, randomChoice(r)); randomNpc(run, r); } next.push(run); }
    }
    pop = next;
    if (!pop.length) break;
  }
  reach.push(pop.length);
  return { diff, reach };
}

/** Random lines played as one class until one beats all 5 rooms. Returns the tries it took, or 0 if none in the budget. */
export function winnable(date: string, cls: string, budget = 3000): number {
  const d = day(date);
  const r = mulberry32(hashStr(`${date}:${cls}:solve`));
  for (let k = 1; k <= budget; k++) {
    const run = newRun(date, cls, d);
    randomShopper(run, r);
    while (!run.dead && run.room < DAILY_ROOMS) {
      fight(run, false);
      if (!run.dead) { choose(run, randomChoice(r)); if (run.room < DAILY_ROOMS) randomNpc(run, r); }
    }
    if (!run.dead) return k;
  }
  return 0;
}

const args = process.argv.slice(2);
if (args[0] === 'check') {
  // a check only measures: it never changes the curve or any day
  let ok = 0, all = 0, okDays = 0;
  const ds = dates(args[1], args[2] ?? args[1]);
  for (const date of ds) {
    const tries = day(date).classes.map(c => winnable(date, c.id));
    all += tries.length; ok += tries.filter(t => t > 0).length;
    if (tries.some(t => t > 0)) okDays++;
    process.stdout.write(`${date} solve ${tries.join('/')}\n`);
  }
  process.stdout.write(`days with a winning line: ${okDays}/${ds.length} (${(100 * okDays / ds.length).toFixed(1)}%), day+class pairs: ${ok}/${all} (${(100 * ok / all).toFixed(1)}%)\n`);
} else if (args[0]) {
  const ds = dates(args[0], args[1] ?? args[0]);
  const out: string[] = [];
  for (const b of BOSSES) {
    const mine = ds.filter(date => day(date).boss.name === b.name);
    const { diff, reach } = calibrate(mine);
    process.stdout.write(`${b.name}: ${mine.length} days x ${N} builds: ${diff.join(' ')}  reach ${reach.join(' ')}\n`);
    out.push(`  '${b.name}': [${diff.join(', ')}],`);
  }
  writeFileSync('src/difficulty.ts', `// Generated by scripts/calibrate.ts from ${ds[0]} to ${ds[ds.length - 1]} (${N} random builds a day).
// One curve per boss, shared by every day it appears: monster multipliers for rooms 1-4, boss toughness, boss damage.
export const DIFF_BASE = [6.89, 5.37, 3.12, 3.6, 5.45, 9.62];
export const DIFF: Record<string, number[]> = {
${out.join('\n')}
};
`);
}
