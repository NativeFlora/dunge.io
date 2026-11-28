import {
  BASE, BOSSES, ITEMS, MONSTERS, SHOP_SIZE, SKILLS, BUDGET, DAILY_ROOMS, BOSS_NAMES, BOSS_EPITHETS, reward,
  Mod, Stats, Flag, MonsterType,
} from './data';
import { hashStr, mulberry32, rint, shuffle, Rng } from './rng';

export interface Build { items: string[]; skills: string[] }
export interface Shop { items: Mod[]; skills: Mod[] }
export interface Day { date: string; shop: Shop; base: Stats; boss: MonsterType; bossName: string }

const modById = (id: string) => ITEMS.find(m => m.id === id) ?? SKILLS.find(m => m.id === id)!;

export function day(date: string): Day {
  const r = mulberry32(hashStr(date + ':day'));
  const items = shuffle(r, ITEMS).slice(0, SHOP_SIZE.items).sort((a, b) => a.cost - b.cost);
  const skills = shuffle(r, SKILLS).slice(0, SHOP_SIZE.skills).sort((a, b) => a.cost - b.cost);
  const base: Stats = {
    ...BASE,
    maxHp: rint(r, 36, 46), atk: rint(r, 5, 7), def: rint(r, 0, 2), spd: rint(r, 8, 12),
    crit: rint(r, 3, 8) / 100, dodge: rint(r, 0, 5) / 100,
  };
  const boss = BOSSES[rint(r, 0, BOSSES.length - 1)];
  const bossName = `${BOSS_NAMES[rint(r, 0, BOSS_NAMES.length - 1)]} ${BOSS_EPITHETS[rint(r, 0, BOSS_EPITHETS.length - 1)]}`;
  return { date, shop: { items, skills }, base, boss, bossName };
}

export function heroStats(d: Day, owned: Build): { stats: Stats; flags: Set<Flag> } {
  const stats = { ...d.base };
  const flags = new Set<Flag>();
  for (const m of [...owned.items, ...owned.skills].map(modById)) {
    for (const [k, v] of Object.entries(m.stats ?? {})) (stats as any)[k] += v as number;
    m.flags?.forEach(f => flags.add(f));
  }
  stats.spd = Math.max(1, stats.spd);
  stats.dodge = Math.min(0.6, stats.dodge);
  stats.crit = Math.min(0.8, stats.crit);
  return { stats, flags };
}

export interface Foe { ch: string; name: string; hp: number; maxHp: number; atk: number; def: number; spd: number; boss: boolean; art: string[] }

const BOSS_THREAT = 1250;

export function roomFoes(d: Day, n: number): Foe[] {
  const r = mulberry32(hashStr(`${d.date}:room:${n}`));
  const mult = 1 + 0.3 * (n - 1) + 0.006 * (n - 1) ** 2;
  const mk = (t: MonsterType, boss: boolean, m: number, name = t.name): Foe => {
    // bosses are normalised to equal threat (hp x atk) so no daily boss is a freebie
    const norm = boss ? Math.sqrt(BOSS_THREAT / (t.hp * t.atk)) : 1;
    const hp = Math.round(t.hp * m * norm);
    return { ch: t.ch, name, hp, maxHp: hp, atk: Math.round(t.atk * norm * (1 + (m - 1) * 0.6)), def: Math.round(t.def * (1 + (m - 1) * 0.5)), spd: t.spd, boss, art: t.art };
  };
  // monster pool unlocks ~2 types per daily room, then the rest during infinite mode
  const tier = n <= DAILY_ROOMS ? n * 2 + 1 : DAILY_ROOMS * 2 + 1 + Math.floor((n - DAILY_ROOMS) / 2);
  const pool = MONSTERS.slice(0, Math.min(MONSTERS.length, tier));
  const top = pool.slice(-4);
  const foes: Foe[] = [];
  if (n % DAILY_ROOMS === 0) {
    const boss = n === DAILY_ROOMS ? d.boss : BOSSES[rint(r, 0, BOSSES.length - 1)];
    foes.push(mk(boss, true, mult * 0.62, n === DAILY_ROOMS ? d.bossName : `${boss.name} lord`));
    if (n > DAILY_ROOMS) foes.push(mk(top[rint(r, 0, top.length - 1)], false, mult * 0.5));
  } else {
    const count = Math.min(4, (n <= 2 ? 1 : 2) + Math.floor(n / 8) + (r() < 0.4 ? 1 : 0));
    for (let i = 0; i < count; i++) foes.push(mk(top[rint(r, 0, top.length - 1)], false, mult * 0.72));
  }
  return foes;
}

export type EvKind = 'room' | 'hit' | 'crit' | 'miss' | 'heal' | 'kill' | 'clear' | 'death' | 'revive' | 'spell' | 'block';

export interface Ev {
  kind: EvKind; msg: string; room: number;
  hp: number; maxHp: number; foes: number[];
  actor: number;   // -1 hero, else foe index
  target: number;  // -1 hero, -2 all foes, else foe index
  amt: number;
}

export interface Run {
  day: Day;
  owned: Build;
  stages: Build[];       // purchases made before each room (index = room - 1)
  gold: number; xp: number;
  lost: number;          // hp lost (hp = maxHp - lost)
  potionsUsed: number; revivesUsed: number;
  room: number;          // rooms cleared
  kills: number; score: number;
  dead: boolean; killer: string;
  attacks: number;
}

export function newRun(date: string): Run {
  return {
    day: day(date), owned: { items: [], skills: [] }, stages: [{ items: [], skills: [] }],
    gold: BUDGET.gold, xp: BUDGET.xp, lost: 0, potionsUsed: 0, revivesUsed: 0,
    room: 0, kills: 0, score: 0, dead: false, killer: '', attacks: 0,
  };
}

const kindOf = (id: string): 'items' | 'skills' => (ITEMS.some(m => m.id === id) ? 'items' : 'skills');

/** Buy an item/skill from today's shop. Returns false if not allowed. */
export function buy(run: Run, id: string): boolean {
  const k = kindOf(id), m = modById(id);
  const inShop = run.day.shop[k].some(x => x.id === id);
  const wallet = k === 'items' ? 'gold' : 'xp';
  if (!inShop || run.owned[k].includes(id) || run[wallet] < m.cost || run.dead) return false;
  run[wallet] -= m.cost;
  run.owned[k].push(id);
  run.stages[run.room][k].push(id);
  return true;
}

/** Undo a purchase made during the current shop visit. */
export function sell(run: Run, id: string): boolean {
  const k = kindOf(id), m = modById(id);
  const stage = run.stages[run.room][k];
  if (!stage.includes(id)) return false;
  // can't sell a consumable into negative stock
  const { stats } = heroStats(run.day, run.owned);
  if ((m.stats?.potions ?? 0) > stats.potions - run.potionsUsed || (m.stats?.revives ?? 0) > stats.revives - run.revivesUsed) return false;
  stage.splice(stage.indexOf(id), 1);
  run.owned[k].splice(run.owned[k].indexOf(id), 1);
  run[k === 'items' ? 'gold' : 'xp'] += m.cost;
  run.lost = Math.min(run.lost, heroStats(run.day, run.owned).stats.maxHp - 1);
  return true;
}

export const hpOf = (run: Run) => Math.max(0, heroStats(run.day, run.owned).stats.maxHp - run.lost);

const MAX_TICKS = 4000;

/** Fight the next room. Mutates run, returns events for playback. */
export function fight(run: Run): { events: Ev[]; foes: Foe[] } {
  const n = run.room + 1;
  const { stats: s, flags } = heroStats(run.day, run.owned);
  const r: Rng = mulberry32(hashStr(`${run.day.date}:combat:${n}:${run.owned.items.join(',')}|${run.owned.skills.join(',')}:${run.lost}`));
  const events: Ev[] = [];
  const foes = roomFoes(run.day, n);
  const start = foes.map(f => ({ ...f }));
  let hp = s.maxHp - run.lost;
  const ev = (kind: EvKind, msg: string, actor = -1, target = -1, amt = 0) =>
    events.push({ kind, msg, room: n, hp: Math.max(0, Math.round(hp)), maxHp: s.maxHp, foes: foes.map(f => Math.max(0, f.hp)), actor, target, amt });
  ev('room', foes[0].boss ? `Room ${n}. ${foes[0].name} the ${bossType(foes[0])} blocks your path!` : `Room ${n}. ${cap(list(foes.map(f => f.name)))} attack${foes.length > 1 ? '' : 's'}!`);

  let wind = flags.has('secondWind'), stand = flags.has('lastStand'), ward = flags.has('ward') ? 2 : 0;
  const alive = () => foes.filter(f => f.hp > 0).length;
  const dead = new Set<number>();
  const reap = () => foes.forEach((f, i) => {
    if (f.hp <= 0 && !dead.has(i)) { dead.add(i); run.kills++; run.score += f.boss ? 50 : 10; ev('kill', `${f.boss ? f.name : 'The ' + f.name} is defeated!`, -1, i); }
  });
  const heroHeal = (amt: number, why: string) => {
    const before = hp;
    hp = Math.min(s.maxHp, hp + amt);
    const got = Math.round(hp - before);
    if (got > 0) ev('heal', why, -1, -1, got);
  };
  const blast = (dmg: number, msg: string) => {
    foes.forEach(f => { if (f.hp > 0) f.hp -= dmg; });
    ev('spell', msg, -1, -2, dmg);
    reap();
  };
  if (s.opener > 0) blast(s.opener, `Opening volley! (${s.opener} to all)`);
  if (flags.has('fireball') && alive()) { const d = Math.round(6 + s.atk * 1.2 + n); blast(d, `You cast fireball! (${d} to all)`); }

  const strike = () => {
    let ti = -1;
    foes.forEach((f, i) => { if (f.hp > 0 && (ti < 0 || f.hp < foes[ti].hp)) ti = i; });
    if (ti < 0) return;
    const f = foes[ti];
    run.attacks++;
    let atk = s.atk;
    if (s.rage > 0 && hp < s.maxHp * 0.5) atk *= 1 + s.rage;
    let dmg = atk * (0.85 + 0.3 * r());
    const crit = r() < s.crit;
    if (crit) dmg *= s.critMult;
    const power = flags.has('powerStrike') && run.attacks % 3 === 0;
    if (power) dmg *= 2.5;
    dmg = Math.max(1, Math.round(dmg - f.def));
    f.hp -= dmg;
    if (s.execute > 0 && f.hp > 0 && f.hp < f.maxHp * s.execute) f.hp = 0;
    ev(crit || power ? 'crit' : 'hit', `${power ? 'Power strike! ' : ''}You ${crit ? 'critically ' : ''}hit ${the(f)} for ${dmg}.`, -1, ti, dmg);
    if (s.splash > 0) {
      const sp = Math.max(1, Math.round(dmg * s.splash));
      const others = foes.map((o, i) => i).filter(i => i !== ti && foes[i].hp > 0);
      others.forEach(i => (foes[i].hp -= sp));
      if (others.length) ev('spell', `The blow carries! (${sp} to others)`, -1, -2, sp);
    }
    if (s.lifesteal > 0) heroHeal(dmg * s.lifesteal, 'You drain life.');
    reap();
  };

  const foeAttack = (i: number) => {
    const f = foes[i];
    if (ward > 0) { ward--; ev('block', `Your ward absorbs ${the(f)}'s blow.`, i, -1); return; }
    if (r() < s.dodge) { ev('miss', `You dodge ${the(f)}.`, i, -1); return; }
    const dmg = Math.max(1, Math.round(f.atk * (0.85 + 0.3 * r()) - s.def));
    hp -= dmg;
    const saved = hp <= 0 && stand;
    if (saved) { stand = false; hp = 1; }
    ev('hit', `${cap(the(f))} hits you for ${dmg}.${saved ? ' You refuse to fall!' : ''}`, i, -1, dmg);
    if (s.thorns > 0 && f.hp > 0) {
      const t = Math.max(1, Math.round(dmg * s.thorns));
      f.hp -= t;
      ev('hit', `Thorns strike ${the(f)} for ${t}.`, -1, i, t);
      reap();
    }
    if (hp > 0 && hp < s.maxHp * 0.3 && run.potionsUsed < s.potions) { run.potionsUsed++; heroHeal(s.maxHp * 0.5, 'You quaff a healing potion.'); }
    if (hp > 0 && hp < s.maxHp * 0.25 && wind) { wind = false; heroHeal(s.maxHp * 0.3, 'You catch your second wind.'); }
    if (hp <= 0 && run.revivesUsed < s.revives) {
      run.revivesUsed++; hp = s.maxHp * 0.5;
      ev('revive', 'A holy light restores you!', -1, -1, Math.round(hp));
    }
  };

  let hg = flags.has('firstStrike') ? 100 : 0;
  const fg = foes.map(() => 0);
  let ticks = 0;
  while (hp > 0 && alive() > 0 && ticks++ < MAX_TICKS) {
    hg += s.spd;
    foes.forEach((f, i) => { if (f.hp > 0) fg[i] += f.spd; });
    while (hg >= 100 && hp > 0 && alive() > 0) {
      hg -= 100;
      strike();
      if (s.double > 0 && alive() && r() < s.double) strike();
      if (s.regen > 0) heroHeal(s.regen, '');
    }
    for (let i = 0; i < foes.length && hp > 0; i++) {
      while (foes[i].hp > 0 && fg[i] >= 100 && hp > 0) { fg[i] -= 100; foeAttack(i); }
    }
  }

  if (hp <= 0 || alive() > 0) {
    const fi = foes.findIndex(f => f.hp > 0);
    run.killer = fi >= 0 ? the(foes[fi]) : 'exhaustion';
    run.dead = true; hp = 0;
    ev('death', `You were slain by ${fi >= 0 ? the(foes[fi]) : 'exhaustion'} in room ${n}.`);
  } else {
    run.room = n;
    run.score += 50 * n + (n % DAILY_ROOMS === 0 ? 500 : 0);
    const rw = reward(n);
    run.gold += rw.gold; run.xp += rw.xp;
    ev('clear', `Victory! Room ${n} cleared. +${rw.gold} gold, +${rw.xp} xp.`);
    heroHeal(s.maxHp * s.restHeal, 'You rest and recover.');
  }
  run.lost = Math.round(s.maxHp - hp);
  run.stages.push({ items: [], skills: [] });
  return { events, foes: start };
}

/** Server-side verification: replay purchase stages and return the final run. */
export function replay(date: string, stages: Build[]): Run | string {
  const run = newRun(date);
  for (let i = 0; i < stages.length; i++) {
    for (const id of [...stages[i].items, ...stages[i].skills]) if (!buy(run, id)) return `illegal purchase ${id} before room ${i + 1}`;
    fight(run);
    if (run.dead) break;
  }
  return run;
}

function bossType(f: Foe) { return BOSSES.find(b => b.ch === f.ch)?.name ?? 'monster'; }
const the = (f: Foe) => (f.boss ? f.name : `the ${f.name}`);
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);
function list(names: string[]): string {
  const c = new Map<string, number>();
  names.forEach(n => c.set(n, (c.get(n) ?? 0) + 1));
  const parts = [...c].map(([n, k]) => (k > 1 ? `${k} ${n}s` : `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`));
  return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0];
}
