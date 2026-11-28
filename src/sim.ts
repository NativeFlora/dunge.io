import { BASE, BOSSES, ITEMS, MONSTERS, SHOP_SIZE, SKILLS, BUDGET, Mod, Stats, Flag, MonsterType } from './data';
import { hashStr, mulberry32, rint, shuffle, Rng } from './rng';

export interface Build { items: string[]; skills: string[] }

export interface Shop { items: Mod[]; skills: Mod[] }

export function dailyShop(date: string): Shop {
  const r = mulberry32(hashStr(date + ':shop'));
  const items = shuffle(r, ITEMS).slice(0, SHOP_SIZE.items).sort((a, b) => a.cost - b.cost);
  const skills = shuffle(r, SKILLS).slice(0, SHOP_SIZE.skills).sort((a, b) => a.cost - b.cost);
  return { items, skills };
}

export function validateBuild(date: string, b: Build): string | null {
  const shop = dailyShop(date);
  const iset = new Set(shop.items.map(m => m.id));
  const sset = new Set(shop.skills.map(m => m.id));
  if (new Set(b.items).size !== b.items.length || new Set(b.skills).size !== b.skills.length) return 'duplicate';
  if (!b.items.every(i => iset.has(i)) || !b.skills.every(s => sset.has(s))) return 'not in shop';
  const gold = b.items.reduce((s, i) => s + ITEMS.find(m => m.id === i)!.cost, 0);
  const xp = b.skills.reduce((s, i) => s + SKILLS.find(m => m.id === i)!.cost, 0);
  if (gold > BUDGET.gold) return 'over gold';
  if (xp > BUDGET.xp) return 'over xp';
  return null;
}

export function heroStats(b: Build): { stats: Stats; flags: Set<Flag> } {
  const stats = { ...BASE };
  const flags = new Set<Flag>();
  const mods = [...b.items.map(i => ITEMS.find(m => m.id === i)!), ...b.skills.map(s => SKILLS.find(m => m.id === s)!)];
  for (const m of mods) {
    for (const [k, v] of Object.entries(m.stats ?? {})) (stats as any)[k] += v as number;
    m.flags?.forEach(f => flags.add(f));
  }
  stats.spd = Math.max(1, stats.spd);
  stats.dodge = Math.min(0.6, stats.dodge);
  return { stats, flags };
}

export interface Foe { ch: string; name: string; hp: number; maxHp: number; atk: number; def: number; spd: number; boss: boolean; art: string[] }

export function roomFoes(date: string, n: number): Foe[] {
  const r = mulberry32(hashStr(`${date}:room:${n}`));
  const mult = 1 + 0.07 * (n - 1) + 0.0025 * (n - 1) ** 2;
  const mk = (t: MonsterType, boss: boolean, m: number): Foe => {
    const hp = Math.round(t.hp * m);
    return { ch: t.ch, name: t.name, hp, maxHp: hp, atk: Math.round(t.atk * (1 + (m - 1) * 0.6)), def: Math.round(t.def * (1 + (m - 1) * 0.5)), spd: t.spd, boss, art: t.art };
  };
  const pool = MONSTERS.filter(t => t.minRoom <= n);
  const top = pool.slice(-4);
  const foes: Foe[] = [];
  if (n % 5 === 0) {
    const bp = BOSSES.filter(t => t.minRoom <= n);
    foes.push(mk(bp[bp.length - 1], true, mult * 0.7));
    if (n >= 15) foes.push(mk(top[rint(r, 0, top.length - 1)], false, mult * 0.6));
  } else {
    const count = Math.min(4, 1 + Math.floor(n / 6) + (r() < 0.35 ? 1 : 0));
    for (let i = 0; i < count; i++) foes.push(mk(top[rint(r, 0, top.length - 1)], false, mult * 0.75));
  }
  return foes;
}

export type EvKind = 'room' | 'hit' | 'crit' | 'miss' | 'heal' | 'kill' | 'clear' | 'death' | 'revive' | 'spell' | 'block';

export interface Ev {
  kind: EvKind;
  msg: string;
  room: number;
  hp: number;            // hero hp after event
  maxHp: number;
  foes: number[];        // foe hp after event
  actor: number;         // -1 hero, else foe index
  target: number;        // -1 hero, -2 all foes, else foe index
  amt: number;
}

export interface RunResult {
  date: string; build: Build; rooms: number; kills: number; score: number;
  events: Ev[]; roomFoes: Foe[][]; killer: string;
}

const MAX_ROOMS = 200;
const MAX_TICKS = 4000;

export function simulate(date: string, build: Build): RunResult {
  const { stats: s, flags } = heroStats(build);
  const r: Rng = mulberry32(hashStr(`${date}:combat:${build.items.join(',')}|${build.skills.join(',')}`));
  const events: Ev[] = [];
  const allFoes: Foe[][] = [];
  let hp = s.maxHp, kills = 0, cleared = 0, killer = '';
  let potions = s.potions, revives = s.revives;
  let attacks = 0;

  for (let n = 1; n <= MAX_ROOMS; n++) {
    const foes = roomFoes(date, n);
    allFoes.push(foes.map(f => ({ ...f })));
    const ev = (kind: EvKind, msg: string, actor = -1, target = -1, amt = 0) =>
      events.push({ kind, msg, room: n, hp: Math.max(0, Math.round(hp)), maxHp: s.maxHp, foes: foes.map(f => Math.max(0, f.hp)), actor, target, amt });
    ev('room', n % 5 === 0 ? `Room ${n}. The ${foes[0].name} blocks your path!` : `Room ${n}. ${cap(list(foes.map(f => f.name)))} attack!`);

    let wind = flags.has('secondWind'), stand = flags.has('lastStand'), ward = flags.has('ward') ? 2 : 0;
    const alive = () => foes.filter(f => f.hp > 0).length;
    const dead = new Set<number>();
    const reap = () => foes.forEach((f, i) => {
      if (f.hp <= 0 && !dead.has(i)) { dead.add(i); kills++; ev('kill', `The ${f.name} is defeated!`, -1, i); }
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
      attacks++;
      let atk = s.atk;
      if (s.rage > 0 && hp < s.maxHp * 0.5) atk *= 1 + s.rage;
      let dmg = atk * (0.85 + 0.3 * r());
      const crit = r() < s.crit;
      if (crit) dmg *= s.critMult;
      const power = flags.has('powerStrike') && attacks % 3 === 0;
      if (power) dmg *= 2.5;
      dmg = Math.max(1, Math.round(dmg - f.def));
      f.hp -= dmg;
      if (s.execute > 0 && f.hp > 0 && f.hp < f.maxHp * s.execute) f.hp = 0;
      ev(crit || power ? 'crit' : 'hit', `${power ? 'Power strike! ' : ''}You ${crit ? 'critically ' : ''}hit the ${f.name} for ${dmg}.`, -1, ti, dmg);
      if (s.splash > 0) {
        const sp = Math.max(1, Math.round(dmg * s.splash));
        foes.forEach((o, i) => { if (i !== ti && o.hp > 0) o.hp -= sp; });
        if (foes.some((o, i) => i !== ti && !dead.has(i))) ev('spell', `The blow carries! (${sp} to others)`, -1, -2, sp);
      }
      if (s.lifesteal > 0) heroHeal(dmg * s.lifesteal, 'You drain life.');
      reap();
    };

    const foeAttack = (i: number) => {
      const f = foes[i];
      if (ward > 0) { ward--; ev('block', `Your ward absorbs the ${f.name}'s blow.`, i, -1); return; }
      if (r() < s.dodge) { ev('miss', `You dodge the ${f.name}.`, i, -1); return; }
      const dmg = Math.max(1, Math.round(f.atk * (0.85 + 0.3 * r()) - s.def));
      hp -= dmg;
      if (hp <= 0 && stand) { stand = false; hp = 1; }
      ev('hit', `The ${f.name} hits you for ${dmg}.`, i, -1, dmg);
      if (s.thorns > 0 && f.hp > 0) {
        const t = Math.max(1, Math.round(dmg * s.thorns));
        f.hp -= t;
        ev('hit', `Thorns strike the ${f.name} for ${t}.`, -1, i, t);
        reap();
      }
      if (hp > 0 && hp < s.maxHp * 0.3 && potions > 0) { potions--; heroHeal(s.maxHp * 0.5, 'You quaff a healing potion.'); }
      if (hp > 0 && hp < s.maxHp * 0.25 && wind) { wind = false; heroHeal(s.maxHp * 0.3, 'You catch your second wind.'); }
      if (hp <= 0 && revives > 0) {
        revives--; hp = s.maxHp * 0.5;
        ev('revive', 'A holy light restores you!', -1, -1, Math.round(hp));
      }
    };

    // speed-gauge turn order; hero wins ties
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
      killer = fi >= 0 ? foes[fi].name : 'exhaustion';
      hp = 0;
      ev('death', `You were slain by the ${killer} in room ${n}.`);
      break;
    }
    cleared = n;
    ev('clear', `Victory! Room ${n} cleared.`);
    heroHeal(s.maxHp * s.restHeal, 'You rest and recover.');
  }

  return { date, build, rooms: cleared, kills, score: cleared * 100 + kills * 10, events, roomFoes: allFoes, killer };
}

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

function list(names: string[]): string {
  const c = new Map<string, number>();
  names.forEach(n => c.set(n, (c.get(n) ?? 0) + 1));
  const parts = [...c].map(([n, k]) => (k > 1 ? `${k} ${n}s` : `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`));
  return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0];
}
