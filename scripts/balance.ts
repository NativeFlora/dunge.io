import { dailyShop, simulate, validateBuild } from '../src/sim';
import { BUDGET } from '../src/data';
import { mulberry32, shuffle } from '../src/rng';

const dates = ['2026-11-28', '2026-11-29', '2026-12-01', '2027-01-15'];
for (const date of dates) {
  const shop = dailyShop(date);
  const r = mulberry32(42);
  const res: { s: number; rooms: number; b: string }[] = [];
  for (let k = 0; k < 3000; k++) {
    const items: string[] = []; let g = BUDGET.gold;
    for (const m of shuffle(r, shop.items)) if (m.cost <= g && r() < 0.7) { items.push(m.id); g -= m.cost; }
    const skills: string[] = []; let x = BUDGET.xp;
    for (const m of shuffle(r, shop.skills)) if (m.cost <= x && r() < 0.7) { skills.push(m.id); x -= m.cost; }
    const b = { items, skills };
    if (validateBuild(date, b)) throw new Error('bad build');
    const a = simulate(date, b), c = simulate(date, b);
    if (a.score !== c.score || a.events.length !== c.events.length) throw new Error('nondeterministic');
    res.push({ s: a.score, rooms: a.rooms, b: [...items, '|', ...skills].join(' ') });
  }
  res.sort((a, b) => a.s - b.s);
  const q = (p: number) => res[Math.floor(p * (res.length - 1))].rooms;
  const empty = simulate(date, { items: [], skills: [] });
  console.log(date, 'rooms p10/50/90/max', q(0.1), q(0.5), q(0.9), q(1), '| empty build', empty.rooms, '| events', simulate(date, { items: [], skills: [] }).events.length);
  console.log('  best:', res[res.length - 1].b, res[res.length - 1].s);
  console.log('  worst:', res[0].b, res[0].s);
}
