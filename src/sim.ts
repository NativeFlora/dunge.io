import {
  BASE, BOSSES, ITEMS, MONSTERS, SHOP_SIZE, SKILLS, BUDGET, DAILY_ROOMS, BOSS_NAMES, BOSS_EPITHETS, PRICE_SWING, SPELLS, SCORE,
  CLASSES, purse, skipBonus, every, Mod, Stats, Flag, MonsterType, Ability, Spell, HeroClass,
} from './data';
import { DIFFICULTY } from './difficulty';
import { hashStr, mulberry32, rint, shuffle, Rng } from './rng';

export interface Build { items: string[]; skills: string[] }
export interface Shop { items: Mod[]; skills: Mod[] }
export interface Day {
  date: string; shop: Shop; price: Record<string, number>; base: Stats;
  boss: MonsterType; bossName: string; diff: number; cls: HeroClass;
}

export const DEFAULT_DIFF = 1.6;
export const modById = (id: string) => ITEMS.find(m => m.id === id) ?? SKILLS.find(m => m.id === id)!;

export function day(date: string, diff?: number): Day {
  const r = mulberry32(hashStr(date + ':day'));
  const items = shuffle(r, ITEMS).slice(0, SHOP_SIZE.items).sort((a, b) => a.cost - b.cost);
  const skills = shuffle(r, SKILLS).slice(0, SHOP_SIZE.skills).sort((a, b) => a.cost - b.cost);
  const price: Record<string, number> = {};
  for (const m of [...items, ...skills]) price[m.id] = Math.max(1, Math.round(m.cost * (1 + PRICE_SWING * (2 * r() - 1))));
  items.sort((a, b) => price[a.id] - price[b.id]);
  skills.sort((a, b) => price[a.id] - price[b.id]);
  const base: Stats = {
    ...BASE,
    maxHp: rint(r, 36, 46), maxMp: rint(r, 10, 20), atk: rint(r, 5, 7), def: rint(r, 0, 2),
    mag: rint(r, 3, 7), res: rint(r, 0, 2), spd: rint(r, 8, 12),
    crit: rint(r, 0, 1), evade: rint(r, 0, 1),
  };
  const boss = BOSSES[rint(r, 0, BOSSES.length - 1)];
  const bossName = `${BOSS_NAMES[rint(r, 0, BOSS_NAMES.length - 1)]} ${BOSS_EPITHETS[rint(r, 0, BOSS_EPITHETS.length - 1)]}`;
  const cls = CLASSES[rint(r, 0, CLASSES.length - 1)];
  base.rest = rint(r, 2, 6);
  for (const [k, v] of Object.entries(cls.stats)) (base as any)[k] += v as number;
  return { date, shop: { items, skills }, price, base, boss, bossName, cls, diff: diff ?? DIFFICULTY[date] ?? DEFAULT_DIFF };
}

export function heroStats(d: Day, owned: Build): { stats: Stats; flags: Set<Flag> } {
  const stats = { ...d.base };
  const flags = new Set<Flag>();
  if (d.cls.id === 'mage') flags.add('sp:missile');
  for (const m of [...owned.items, ...owned.skills].map(modById)) {
    for (const [k, v] of Object.entries(m.stats ?? {})) (stats as any)[k] += v as number;
    m.flags?.forEach(f => flags.add(f));
  }
  stats.spd = Math.max(1, stats.spd);
  return { stats, flags };
}

export interface Foe {
  ch: string; name: string; hp: number; maxHp: number; atk: number; def: number; mag: number; res: number; spd: number;
  abil: Ability[]; boss: boolean; art: string[]; kind: string;
}

const BOSS_THREAT = 1250;

export function roomFoes(d: Day, n: number): Foe[] {
  const r = mulberry32(hashStr(`${d.date}:room:${n}`));
  const k = 1 + (d.diff - 1) * Math.min(1, n / DAILY_ROOMS);
  const mult = (1 + 0.3 * (n - 1) + 0.006 * (n - 1) ** 2) * k;
  const mk = (t: MonsterType, boss: boolean, m: number, name = t.name): Foe => {
    const norm = boss ? Math.sqrt(BOSS_THREAT / (t.hp * t.atk)) : 1;
    const hp = Math.round(t.hp * m * norm);
    const grow = 1 + (m - 1) * 0.6;
    return {
      ch: t.ch, name, hp, maxHp: hp, atk: Math.round(t.atk * norm * grow), def: Math.round(t.def * (1 + (m - 1) * 0.5)),
      mag: Math.round(t.mag * norm * grow), res: Math.round(t.res * (1 + (m - 1) * 0.5)), spd: t.spd, abil: t.abil, boss, art: t.art, kind: t.name,
    };
  };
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

export type EvKind = 'room' | 'hit' | 'crit' | 'miss' | 'heal' | 'kill' | 'clear' | 'death' | 'revive' | 'spell' | 'block' | 'cast' | 'fheal' | 'shield';

export interface Ev {
  kind: EvKind; msg: string; room: number;
  hp: number; maxHp: number; mp: number; maxMp: number; foes: number[];
  actor: number;   // -1 hero, else foe index
  target: number;  // -1 hero, -2 all foes, else foe index
  amt: number;
  magic?: boolean;
}

export type Choice = 'loot' | 'purse' | 'skip';

export interface Points { rooms: number; boss: number; kills: number; damage: number; pace: number; vitality: number; skips: number }

export interface Run {
  day: Day;
  owned: Build;
  stages: Build[];       // purchases made before each room (index = room - 1)
  choices: Choice[];     // reward picked after each cleared room
  pending: boolean;      // a cleared room's reward has not been picked yet
  pts: Points;
  gold: number; xp: number;
  lost: number; mpLost: number;
  potionsUsed: number; revivesUsed: number;
  room: number; kills: number;
  dead: boolean; killer: string;
  attacks: number;
}

export function newRun(date: string, d = day(date)): Run {
  return {
    day: d, owned: { items: [], skills: [] }, stages: [{ items: [], skills: [] }], choices: [], pending: false,
    pts: { rooms: 0, boss: 0, kills: 0, damage: 0, pace: 0, vitality: 0, skips: 0 },
    gold: BUDGET.gold, xp: BUDGET.xp, lost: 0, mpLost: 0, potionsUsed: 0, revivesUsed: 0,
    room: 0, kills: 0, dead: false, killer: '', attacks: 0,
  };
}

const kindOf = (id: string): 'items' | 'skills' => (ITEMS.some(m => m.id === id) ? 'items' : 'skills');

export function buy(run: Run, id: string): boolean {
  const k = kindOf(id), cost = run.day.price[id];
  const wallet = k === 'items' ? 'gold' : 'xp';
  if (cost === undefined || run.owned[k].includes(id) || run[wallet] < cost || run.dead || run.pending) return false;
  run[wallet] -= cost;
  run.owned[k].push(id);
  run.stages[run.room][k].push(id);
  return true;
}

export function sell(run: Run, id: string): boolean {
  const k = kindOf(id), m = modById(id);
  const stage = run.stages[run.room][k];
  if (!stage.includes(id) || run.pending) return false;
  const { stats } = heroStats(run.day, run.owned);
  if ((m.stats?.potions ?? 0) > stats.potions - run.potionsUsed || (m.stats?.revives ?? 0) > stats.revives - run.revivesUsed) return false;
  stage.splice(stage.indexOf(id), 1);
  run.owned[k].splice(run.owned[k].indexOf(id), 1);
  run[k === 'items' ? 'gold' : 'xp'] += run.day.price[id];
  const s = heroStats(run.day, run.owned).stats;
  run.lost = Math.min(run.lost, s.maxHp - 1);
  run.mpLost = Math.min(run.mpLost, s.maxMp);
  return true;
}

export const hpOf = (run: Run) => Math.max(0, heroStats(run.day, run.owned).stats.maxHp - run.lost);
export const mpOf = (run: Run) => Math.max(0, heroStats(run.day, run.owned).stats.maxMp - run.mpLost);

const MAX_TICKS = 4000;
const has = (f: Foe, a: Ability) => f.abil.includes(a);

export function fight(run: Run, record = true): { events: Ev[]; foes: Foe[] } {
  const n = run.room + 1;
  const { stats: s, flags } = heroStats(run.day, run.owned);
  if (run.pending || run.dead) throw new Error('fight: pick a reward first');
  const events: Ev[] = [];
  const foes = roomFoes(run.day, n);
  const start = record ? foes.map(f => ({ ...f })) : foes;
  let hp = s.maxHp - run.lost, mp = Math.max(0, s.maxMp - run.mpLost), barrier = 0, poison = 0;
  const ev = record
    ? (kind: EvKind, msg: string, actor = -1, target = -1, amt = 0, magic = false) => {
      events.push({ kind, msg, room: n, hp: Math.max(0, Math.round(hp)), maxHp: s.maxHp, mp: Math.round(mp), maxMp: s.maxMp, foes: foes.map(f => Math.max(0, f.hp)), actor, target, amt, magic });
    }
    : () => {};
  if (record) ev('room', foes[0].boss ? `Room ${n}. ${foes[0].name} the ${bossType(foes[0])} blocks your path!` : `Room ${n}. ${cap(list(foes.map(f => f.name)))} attack${foes.length > 1 ? '' : 's'}!`);

  let wind = flags.has('secondWind'), stand = flags.has('lastStand'), ward = flags.has('ward') ? 3 : 0;
  const alive = () => { let c = 0; for (const f of foes) if (f.hp > 0) c++; return c; };
  const dead = new Set<number>();
  const reap = () => foes.forEach((f, i) => {
    if (f.hp <= 0 && !dead.has(i)) { dead.add(i); run.kills++; run.pts.kills += SCORE.kill * (f.boss ? 4 : 1); ev('kill', `${cap(the(f))} is defeated!`, -1, i); if (run.day.cls.id === 'cleric') heroHeal(6, 'Devotion mends you.'); }
  });
  const heroHeal = (amt: number, why: string) => {
    const before = hp;
    hp = Math.min(s.maxHp, hp + amt);
    const got = Math.round(hp - before);
    if (got > 0) ev('heal', why, -1, -1, got);
  };
  const cls = run.day.cls.id;
  // spells cast in a fixed rotation (mage's Missile first, then in the order learned)
  const rotation: Spell[] = [
    ...(cls === 'mage' ? ['missile' as Spell] : []),
    ...run.owned.skills.map(id => modById(id).flags?.find(f => f.startsWith('sp:'))?.slice(3) as Spell | undefined).filter((x): x is Spell => !!x && !(cls === 'mage' && x === 'missile')),
  ];
  let spellIx = 0;
  const cost = (sp: Spell) => (cls === 'mage' ? Math.ceil(SPELLS[sp].mp / 2) : SPELLS[sp].mp);
  let siphon = 0;
  const dealt = (f: Foe, d: number) => {
    run.pts.damage += d * SCORE.damage; f.hp -= d;
    if (cls === 'warlock' && d > 0) siphon += d * 0.2;
  };
  const flushSiphon = () => { if (siphon >= 1) { const amt = Math.floor(siphon); siphon -= amt; heroHeal(amt, 'Siphon restores you.'); } };
  const magicHit = (f: Foe, mult: number) => {
    const d = Math.max(1, Math.round(s.mag * mult - f.res));
    dealt(f, d);
    if (s.execute > 0 && f.hp > 0 && f.hp < f.maxHp * s.execute) f.hp = 0;
    return d;
  };
  const fg = foes.map(() => 0);
  const turns = foes.map(() => 0);
  const swiftCount = foes.map(() => 0);
  const critN = every(s.crit), evadeN = every(s.evade), doubleN = every(s.double);
  let hits = 0, blows = 0, actions = 0, frenzy = 0;

  // battle start
  if (s.opener > 0) {
    foes.forEach(f => { if (f.hp > 0) dealt(f, Math.max(1, s.opener - f.def)); });
    ev('spell', `Opening volley! (${s.opener} to all)`, -1, -2, s.opener);
    reap();
  }
  if (cls === 'ranger') {
    foes.forEach(f => { if (f.hp > 0) dealt(f, Math.max(1, s.atk - f.def)); });
    ev('spell', `Volley! Arrows strike every foe.`, -1, -2, s.atk);
    reap();
  }

  const lowest = () => { let ti = -1; foes.forEach((f, i) => { if (f.hp > 0 && (ti < 0 || f.hp < foes[ti].hp)) ti = i; }); return ti; };

  const castSpell = (): boolean => {
    if (!rotation.length) return false;
    const sp = rotation[spellIx % rotation.length];
    if (mp < cost(sp)) return false; // not enough mana for the next spell: plain attack
    mp -= cost(sp); spellIx++;
    const ti = lowest();
    const t = foes[ti];
    switch (sp) {
      case 'heal': heroHeal(s.mag * 3 + 10, 'You cast Heal.'); break;
      case 'shield': barrier += Math.round(s.mag * 4); ev('shield', `You cast Arcane Shield (${barrier}).`, -1, -1, barrier, true); break;
      case 'frost': {
        const hits = foes.map((f, i) => (f.hp > 0 ? (fg[i] -= 50, magicHit(f, 1)) : 0));
        ev('spell', `You cast Frost Nova! (${Math.max(...hits)} to all, slowed)`, -1, -2, Math.max(...hits), true); break;
      }
      case 'fireball': {
        const hits = foes.map(f => (f.hp > 0 ? magicHit(f, 1.6) : 0));
        ev('spell', `You cast Fireball! (${Math.max(...hits)} to all)`, -1, -2, Math.max(...hits), true); break;
      }
      case 'bolt': { const d = magicHit(t, 2.6); ev('cast', `Lightning Bolt hits ${the(t)} for ${d}.`, -1, ti, d, true); break; }
      case 'drain': { const d = magicHit(t, 1.6); ev('cast', `You drain ${the(t)} for ${d}.`, -1, ti, d, true); heroHeal(d, ''); break; }
      case 'missile': { const d = magicHit(t, 1.3); ev('cast', `Magic Missile hits ${the(t)} for ${d}.`, -1, ti, d, true); break; }
    }
    reap(); flushSiphon();
    return true;
  };

  const strike = () => {
    const ti = lowest();
    if (ti < 0) return;
    const f = foes[ti];
    run.attacks++;
    if (has(f, 'swift') && ++swiftCount[ti] % 6 === 0) { ev('miss', `${cap(the(f))} evades your blow.`, -1, ti); return; }
    hits++;
    let dmg = s.atk + frenzy;
    if (s.rage > 0 && hp < s.maxHp * 0.5) dmg *= 1 + s.rage;
    const crit = critN > 0 && hits % critN === 0;
    if (crit) dmg *= s.critMult;
    const power = flags.has('powerStrike') && run.attacks % 3 === 0;
    if (power) dmg *= 3;
    const backstab = cls === 'rogue' && hits === 1;
    if (backstab) dmg *= 4;
    if (cls === 'berserker') frenzy++;
    dmg = Math.max(1, Math.round(dmg - f.def));
    dealt(f, dmg);
    if (s.execute > 0 && f.hp > 0 && f.hp < f.maxHp * s.execute) f.hp = 0;
    ev(crit || power || backstab ? 'crit' : 'hit', `${backstab ? 'Backstab! ' : ''}${power ? 'Power strike! ' : ''}You ${crit ? 'critically ' : ''}hit ${the(f)} for ${dmg}.`, -1, ti, dmg);
    if (s.splash > 0) {
      const sp = Math.max(1, Math.round(dmg * s.splash));
      let any = false;
      foes.forEach((o, i) => { if (i !== ti && o.hp > 0) { dealt(o, sp); any = true; } });
      if (any) ev('spell', `The blow carries! (${sp} to others)`, -1, -2, sp);
    }
    if (s.lifesteal > 0) heroHeal(dmg * s.lifesteal, 'You drain life.');
    reap(); flushSiphon();
  };

  const hurt = (f: Foe, i: number, raw: number, magic: boolean, verb: string) => {
    let dmg = Math.max(1, Math.round(raw - (magic ? s.res : s.def)));
    if (cls === 'knight' && !magic) dmg = Math.max(1, Math.round(dmg * 0.7));
    if (barrier > 0) {
      const ab = Math.min(barrier, dmg); barrier -= ab; dmg -= ab;
      if (dmg === 0) { ev('block', `Your shield absorbs ${the(f)}'s ${magic ? 'spell' : 'blow'}.`, i, -1, 0, magic); return 0; }
    }
    hp -= dmg;
    const saved = hp <= 0 && stand;
    if (saved) { stand = false; hp = 1; }
    ev('hit', `${cap(the(f))} ${verb} you for ${dmg}.${saved ? ' You refuse to fall!' : ''}`, i, -1, dmg, magic);
    return dmg;
  };

  const afterHit = () => {
    if (hp > 0 && hp < s.maxHp * 0.3 && run.potionsUsed < s.potions) { run.potionsUsed++; heroHeal(s.maxHp * 0.5, 'You quaff a healing potion.'); }
    if (hp > 0 && hp < s.maxHp * 0.25 && wind) { wind = false; heroHeal(s.maxHp * 0.5, 'You catch your second wind.'); }
    if (hp <= 0 && run.revivesUsed < s.revives) {
      run.revivesUsed++; hp = s.maxHp * 0.5; poison = 0;
      ev('revive', 'A holy light restores you!', -1, -1, Math.round(hp));
    }
  };

  const foeTurn = (i: number) => {
    const f = foes[i];
    const t = ++turns[i];
    if (has(f, 'regen') && f.hp < f.maxHp) { const h = Math.max(1, Math.round(f.maxHp * 0.04)); f.hp = Math.min(f.maxHp, f.hp + h); ev('fheal', `${cap(the(f))} regenerates.`, i, i, h); }
    if (has(f, 'heal') && t % 3 === 0) {
      let wi = -1;
      foes.forEach((o, j) => { if (o.hp > 0 && o.hp < o.maxHp * 0.6 && (wi < 0 || o.hp / o.maxHp < foes[wi].hp / foes[wi].maxHp)) wi = j; });
      if (wi >= 0) {
        const h = Math.round(f.mag * 2 + 4); foes[wi].hp = Math.min(foes[wi].maxHp, foes[wi].hp + h);
        ev('fheal', `${cap(the(f))} heals ${wi === i ? 'itself' : the(foes[wi])} (+${h}).`, i, wi, h, true); return;
      }
    }
    if (has(f, 'breath') && t % 4 === 0) { hurt(f, i, f.mag * 2.2, true, 'breathes fire on'); afterHit(); return; }
    if (has(f, 'bolt') && t % 3 === 2) { const d = hurt(f, i, f.mag * 1.6, true, 'blasts'); if (d && has(f, 'drain')) f.hp = Math.min(f.maxHp, f.hp + Math.round(d * 0.5)); afterHit(); return; }
    if (ward > 0) { ward--; ev('block', `Your ward absorbs ${the(f)}'s blow.`, i, -1); return; }
    const ethereal = has(f, 'ethereal');
    if (!ethereal && evadeN > 0 && ++blows % evadeN === 0) { ev('miss', `You evade ${the(f)}.`, i, -1); return; }
    let atk = ethereal ? f.mag : f.atk;
    if (has(f, 'enrage') && f.hp < f.maxHp * 0.5) atk *= 1.5;
    const d = hurt(f, i, atk, ethereal, has(f, 'enrage') && f.hp < f.maxHp * 0.5 ? 'furiously hits' : 'hits');
    if (d > 0 && has(f, 'poison')) poison = Math.min(10, poison + 2);
    if (d > 0 && has(f, 'drain')) f.hp = Math.min(f.maxHp, f.hp + Math.round(d * 0.5));
    if (d > 0 && s.thorns > 0 && f.hp > 0) {
      const th = Math.max(1, Math.round(d * s.thorns));
      dealt(f, th);
      ev('hit', `Thorns strike ${the(f)} for ${th}.`, -1, i, th);
      reap();
    }
    afterHit();
  };

  let hg = flags.has('firstStrike') ? 100 : 0;
  let ticks = 0;
  while (hp > 0 && alive() > 0 && ticks++ < MAX_TICKS) {
    hg += s.spd;
    foes.forEach((f, i) => { if (f.hp > 0) fg[i] += f.spd; });
    while (hg >= 100 && hp > 0 && alive() > 0) {
      hg -= 100;
      if (poison > 0) {
        hp -= poison; ev('hit', `Poison burns you for ${poison}.`, -1, -1, poison, true); poison--;
        afterHit(); if (hp <= 0) break;
      }
      actions++;
      if (!castSpell()) {
        strike();
        if (doubleN > 0 && actions % doubleN === 0 && alive()) strike();
        else if (cls === 'monk' && actions % 2 === 0 && alive()) strike();
      }
      if (s.regen > 0) heroHeal(s.regen, '');
      if (s.mpRegen > 0) mp = Math.min(s.maxMp, mp + s.mpRegen);
    }
    for (let i = 0; i < foes.length && hp > 0; i++) {
      while (foes[i].hp > 0 && fg[i] >= 100 && hp > 0) { fg[i] -= 100; foeTurn(i); }
    }
  }

  if (hp <= 0 || alive() > 0) {
    const fi = foes.findIndex(f => f.hp > 0);
    run.killer = fi >= 0 ? the(foes[fi]) : 'exhaustion';
    run.dead = true; hp = 0;
    ev('death', `You were slain by ${run.killer} in room ${n}.`);
  } else {
    run.room = n;
    run.pending = true;
    run.pts.rooms += SCORE.room * n;
    if (n % DAILY_ROOMS === 0) run.pts.boss += SCORE.boss;
    run.pts.pace += Math.max(0, SCORE.pacePar - actions) * SCORE.pace;
    run.pts.vitality += Math.round(hp) * SCORE.vitality;
    ev('clear', `Victory! Room ${n} cleared in ${actions} actions.`);
    if (s.rest > 0) heroHeal(s.rest, `You rest (+${s.rest}).`);
    mp = s.maxMp; // MP fully regenerates between rooms; HP only via Rest
  }
  run.lost = Math.round(s.maxHp - hp);
  run.mpLost = Math.round(s.maxMp - mp);
  return { events, foes: start };
}

/** The free item offered after clearing room n (never one you own). */
export function lootFor(run: Run, n = run.room): Mod {
  const r = mulberry32(hashStr(`${run.day.date}:loot:${n}`));
  const pool = ITEMS.filter(m => !run.owned.items.includes(m.id) && m.cost <= 30 + 12 * n);
  return pool[Math.floor(r() * pool.length)] ?? ITEMS[0];
}

export function choose(run: Run, c: Choice) {
  if (!run.pending) return;
  const n = run.room;
  if (c === 'loot') {
    const m = lootFor(run, n);
    run.owned.items.push(m.id);
  } else if (c === 'purse') {
    const p = purse(n); run.gold += p.gold; run.xp += p.xp;
  } else run.pts.skips += skipBonus(n);
  run.choices.push(c);
  run.pending = false;
  run.stages.push({ items: [], skills: [] });
}

export function liveScore(run: Run) {
  const p = run.pts;
  return p.rooms + p.boss + p.kills + p.damage + p.pace + p.vitality + p.skips;
}

export function finalScore(run: Run) {
  const gold = run.gold * SCORE.gold, xp = run.xp * SCORE.xp;
  const hp = run.dead ? 0 : hpOf(run) * SCORE.hp, mp = mpOf(run) * SCORE.mp;
  return { total: liveScore(run) + gold + xp + hp + mp, gold, xp, hp, mp };
}

/** Server-side verification: replay purchase stages and return the final run. */
export function replay(date: string, stages: Build[], choices: Choice[], finished: boolean): Run | string {
  const run = newRun(date);
  for (let i = 0; i < stages.length; i++) {
    for (const id of [...stages[i].items, ...stages[i].skills]) if (!buy(run, id)) return `illegal purchase ${id} before room ${i + 1}`;
    if (i === choices.length && finished) break;
    fight(run);
    if (run.dead) break;
    if (i < choices.length) choose(run, choices[i]); else return 'missing reward choice';
  }
  return run;
}

/** The reference "random build" used for balancing: buys each affordable thing with 75% chance, every visit. */
export function randomShopper(run: Run, r: Rng) {
  const d = run.day;
  for (const m of shuffle(r, [...d.shop.items, ...d.shop.skills])) if (r() < 0.75) buy(run, m.id);
}
export const randomChoice = (r: Rng): Choice => (['loot', 'purse', 'skip'] as Choice[])[Math.floor(r() * 3)];

/** Share of random builds that clear the daily rooms at a given difficulty. */
export function clearRate(date: string, diff: number, samples: number): number {
  const d = day(date, diff);
  const r = mulberry32(hashStr(date + ':calib'));
  let ok = 0;
  for (let k = 0; k < samples; k++) {
    const run = newRun(date, d);
    while (!run.dead && run.room < DAILY_ROOMS) { randomShopper(run, r); fight(run, false); if (!run.dead) choose(run, randomChoice(r)); }
    if (!run.dead) ok++;
  }
  return ok / samples;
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
