// A "competent" player for class comparisons. It can't see the future, but it knows the game: every shop, stranger and
// reward decision tries candidate builds against practice dungeons with the same boss theme (plus the next room's foes,
// which the game shows) and takes the one that goes furthest. That rewards builds whose pieces work together.
// Usage: npm run skilled [class ...]   env: SAMPLES (runs per day), DAYS, K (shop candidates), LICH='{"maxHp":-10}'
import { day, withClass, newRun, randomShopper, randomNpc, fight, choose, rise, cloneRun, finalScore, Run, Day, Choice } from '../src/sim';
import { CLASSES, DAILY_ROOMS, SCORE } from '../src/data';
import { mulberry32, hashStr } from '../src/rng';

if (process.env.LICH) CLASSES.find(c => c.id === 'lich')!.stats = JSON.parse(process.env.LICH);
const N = +(process.env.SAMPLES ?? 12), K = +(process.env.K ?? 40), AHEAD = 2;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const dates = Array.from({ length: +(process.env.DAYS ?? 10) }, (_, k) => iso(Date.UTC(2026, 10, 20 + k)));

/** Two other days with the same boss: the dungeon as a player who has seen this theme before imagines it. */
const practiceCache = new Map<string, Day[]>();
function practice(d: Day): Day[] {
  const key = d.boss.name + ':' + d.date;
  if (!practiceCache.has(key)) {
    const out: Day[] = []; let t = Date.parse(d.date) + 864e5 * 400;
    while (out.length < 2) { const p = day(iso(t)); if (p.boss.name === d.boss.name) out.push(p); t += 864e5; }
    practiceCache.set(key, out);
  }
  return practiceCache.get(key)!;
}
/** How far this hero gets through the next AHEAD rooms, averaged over today's (next room only) and the practice days. */
function value(run: Run): number {
  const ctx: [Day, number][] = [[run.day, 1], ...practice(run.day).map(p => [{ ...run.day, date: p.date, boss: p.boss, diff: p.diff }, AHEAD] as [Day, number])];
  let v = 0;
  for (const [d, rooms] of ctx) {
    const c = cloneRun(run); c.day = d as Day;
    for (let k = 0; k < rooms && c.room < DAILY_ROOMS; k++) {
      fight(c, false);
      if (c.dead) break;
      const max = c.lost; // fraction of HP left after each cleared room
      v += 1 + 0.5 * Math.max(0, 1 - max / 60);
      choose(c, 'skip');
    }
  }
  return v / ctx.length + run.gold * SCORE.gold / 20000; // unspent gold is score too
}
function best(cands: Run[]): Run {
  let top = cands[0], tv = -1;
  for (const c of cands) { const v = value(c); if (v > tv) { tv = v; top = c; } }
  return top;
}
function shop(run: Run, r: () => number): Run {
  const cands = [cloneRun(run)];
  for (let k = 0; k < K; k++) {
    const c = cloneRun(run);
    // a random bundle, sometimes holding some money back
    randomShopper(c, r);
    cands.push(c);
  }
  return best(cands);
}
function stop(run: Run, r: () => number): Run {
  const cands = [cloneRun(run)];
  for (let k = 0; k < 10; k++) { const c = cloneRun(run); randomNpc(c, r); cands.push(c); }
  return best(cands);
}
function reward(run: Run): Run {
  const cands = (['loot', 'purse', 'heal'] as Choice[]).map(ch => { const c = cloneRun(run); choose(c, ch); return c; });
  return best(cands);
}
export function skilledPlay(date: string, cls: string, seed: number): { run: Run; rose: boolean } {
  const r = mulberry32(seed);
  let run = shop(newRun(date, cls), r), rose = false;
  while (!run.dead && run.room < DAILY_ROOMS) {
    fight(run, false);
    if (run.dead && !process.env.NORISE && rise(run)) { rose = true; run = shop(run, r); }
    else if (!run.dead) { run = reward(run); if (run.room < DAILY_ROOMS) run = stop(run, r); }
  }
  return { run, rose };
}

const only = process.argv.slice(2);
const rows: { id: string; boss: number; clear: number; score: number; rose: number }[] = [];
for (const c of CLASSES) {
  if (only.length && !only.includes(c.id)) continue;
  let boss = 0, clear = 0, score = 0, rose = 0, n = 0;
  for (const date of dates) for (let k = 0; k < N; k++) {
    const p = skilledPlay(date, c.id, hashStr(`${date}:${c.id}:${k}`));
    n++; if (p.rose) rose++; if (p.run.room >= DAILY_ROOMS - 1) boss++; if (!p.run.dead) clear++; score += finalScore(p.run).total;
  }
  rows.push({ id: c.id, boss: boss / n * 100, clear: clear / n * 100, score: score / n, rose: rose / n * 100 });
  if (only.length) process.stderr.write('.');
}
rows.sort((a, b) => b.score - a.score);
for (const x of rows) console.log(`${x.id.padEnd(11)} boss ${x.boss.toFixed(1).padStart(5)}%  clear ${x.clear.toFixed(1).padStart(5)}%  score ${x.score.toFixed(0).padStart(6)}${x.rose ? `  rose ${x.rose.toFixed(0)}%` : ''}`);
