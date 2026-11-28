import { ABILITY_DESC, DAILY_ROOMS, HERO_ART, HERO_NAMES, ITEMS, SKILL_ICON, SCORE, Mod, every, purse, skipBonus } from './data';
import {
  newRun, buy, sell, fight, choose, lootFor, liveScore, finalScore, replay, heroStats, hpOf, mpOf, roomFoes, modById,
  Run, Ev, Foe, Choice, Build,
} from './sim';
import { hashStr, utcDate } from './rng';

const W = 80, H = 26;
const screen = document.getElementById('screen') as HTMLPreElement;
const DATE = new URLSearchParams(location.search).get('date') ?? utcDate();

// ---------- grid ----------
type Cell = { ch: string; c?: string };
let grid: Cell[][] = [];
const clear = () => (grid = Array.from({ length: H }, () => Array.from({ length: W }, () => ({ ch: ' ' }))));
const put = (x: number, y: number, s: string, c?: string) => {
  for (let i = 0; i < s.length; i++) if (y >= 0 && y < H && x + i >= 0 && x + i < W) grid[y][x + i] = { ch: s[i], c };
};
const center = (y: number, s: string, c?: string) => put(Math.floor((W - s.length) / 2), y, s, c);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const flush = () => {
  screen.innerHTML = grid.map(row => {
    let out = '', cur: string | undefined, buf = '';
    const emit = () => { if (buf) out += cur ? `<span class="${cur}">${esc(buf)}</span>` : esc(buf); buf = ''; };
    for (const cell of row) { if (cell.c !== cur) { emit(); cur = cell.c; } buf += cell.ch; }
    emit();
    return out;
  }).join('\n');
};
function box(x: number, y: number, w: number, h: number, c = 'wall', title?: string) {
  put(x, y, '+' + '-'.repeat(w - 2) + '+', c);
  for (let k = 1; k < h - 1; k++) { put(x, y + k, '|', c); put(x + w - 1, y + k, '|', c); }
  put(x, y + h - 1, '+' + '-'.repeat(w - 2) + '+', c);
  if (title) put(x + 2, y, ` ${title} `, 'b');
}
const bar = (v: number, max: number, n: number) => {
  const f = Math.max(0, Math.min(n, Math.round((v / max) * n)));
  return '[' + '#'.repeat(f) + '-'.repeat(n - f) + ']';
};
function sprite(x: number, base: number, art: string[], c: string) {
  art.forEach((l, k) => { for (let j = 0; j < l.length; j++) if (l[j] !== ' ') put(x + j, base - art.length + 1 + k, l[j], c); });
}
const MIRROR: Record<string, string> = { '(': ')', ')': '(', '/': '\\', '\\': '/', '<': '>', '>': '<', '[': ']', ']': '[', '{': '}', '}': '{' };
const mirror = (art: string[]) => {
  const w = Math.max(...art.map(l => l.length));
  return art.map(l => [...l.padEnd(w)].reverse().map(ch => MIRROR[ch] ?? ch).join('').replace(/\s+$/, ''));
};
const HERO = mirror(HERO_ART);

// ---------- clickable regions ----------
interface Hit { x: number; y: number; w: number; h: number; id: string; act: () => void }
let hits: Hit[] = [];
const hitAt = (cx: number, cy: number) => hits.find(h => cx >= h.x && cx < h.x + h.w && cy >= h.y && cy < h.y + h.h);
function button(x: number, y: number, label: string, id: string, act: () => void, hot = false) {
  const t = `[ ${label} ]`;
  put(x, y, t, hover === id || hot ? 'btnhot' : 'btn');
  hits.push({ x, y, w: t.length, h: 1, id, act });
  return t.length;
}

// ---------- persistence ----------
const mem: Record<string, string> = {};
const ls = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set(k: string, v: string) { mem[k] = v; try { localStorage.setItem(k, v); } catch {} },
};
interface Entry {
  name: string; date: string; score: number; rooms: number; dead: boolean; killer: string;
  stages: Build[]; choices: Choice[]; at: number; ranked?: boolean; mine?: boolean; shared?: boolean;
}
const store = {
  get name() { return ls.get('dungeio:name') ?? HERO_NAMES[hashStr(DATE) % HERO_NAMES.length]; },
  set name(v: string) { ls.set('dungeio:name', v); },
  board(): Entry[] { try { return JSON.parse(ls.get('dungeio:board:' + DATE) ?? '[]'); } catch { return []; } },
  save(e: Entry) { const b = this.board(); b.push(e); ls.set('dungeio:board:' + DATE, JSON.stringify(b)); },
};

// Shared daily board (artifact db): one doc per player, runs/<uid>, holding their ranked run of the day.
let db: any = null, uid: string | null = null;
let shared: Entry[] = [];
let sharedState: 'off' | 'loading' | 'ok' = 'off';
async function connect() {
  const c = (window as any).claude;
  if (!c?.use) return;
  try {
    const [d, u] = await Promise.all([c.use('db'), c.use('user')]);
    if (!d) return;
    db = d;
    uid = u ? await u.id() : null;
    await loadShared();
  } catch { db = null; }
}
/** Re-simulate an entry and keep it only if its claimed score is real. */
function verified(e: any): Entry | null {
  try {
    if (!e || e.date !== DATE || !Array.isArray(e.stages) || !Array.isArray(e.choices)) return null;
    const r = replay(DATE, e.stages, e.choices, !e.dead);
    if (typeof r === 'string' || r.dead !== !!e.dead || finalScore(r).total !== e.score) return null;
    return { ...e, name: String(e.name ?? '???').slice(0, 16), rooms: r.room, killer: r.killer };
  } catch { return null; }
}
async function loadShared() {
  if (!db) return;
  sharedState = 'loading';
  try {
    const snap = await db.collection('runs').where('date', '==', DATE).get();
    shared = snap.docs.map((d: any) => verified(d.data())).filter(Boolean).map((e: Entry) => ({ ...e, shared: true }));
    sharedState = 'ok';
  } catch { sharedState = 'off'; }
  if (mode === 'end' || mode === 'title') render();
}
async function submitShared(e: Entry) {
  if (!db || !uid) return;
  try {
    const ref = db.collection('runs').doc(uid);
    const cur = await ref.get();
    if (cur.exists && cur.data()?.date === DATE) return; // one ranked run per player per day
    await ref.set({ name: e.name, date: e.date, score: e.score, rooms: e.rooms, dead: e.dead, stages: e.stages, choices: e.choices, at: e.at });
    await loadShared();
  } catch {}
}
function boardEntries(): Entry[] {
  const local = store.board().map(e => ({ ...e, mine: true }));
  const all = [...shared];
  for (const e of local) if (!all.some(x => x.at === e.at && x.score === e.score)) all.push(e);
  return all.sort((a, b) => b.score - a.score);
}

// ---------- state ----------
type Mode = 'title' | 'shop' | 'battle' | 'choice' | 'victory' | 'end';
let mode: Mode = 'title';
let run: Run = newRun(DATE);
let name = store.name;
let nameFresh = true;
let infinite = false;
let hover = '';
let cursor = 0;
let speed = 1, skip = false, token = 0;
let lastAt = 0;
let lastFinal = finalScore(run);
let watching: Entry | null = null;
let view = { run, name };        // who the battle screen is showing (you, or a replayed top run)
const shopMods = () => [...run.day.shop.items, ...run.day.shop.skills];
const isItem = (m: Mod) => ITEMS.includes(m);
const pct = (v: number) => `${Math.round(v * 100)}%`;
const nth = (rating: number) => { const n = every(rating); return n ? `every ${n}${n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}` : '-'; };

function render() {
  clear(); hits = [];
  ({ title: drawTitle, shop: drawShop, battle: () => {}, choice: drawChoice, victory: drawVictory, end: drawEnd } as Record<Mode, () => void>)[mode]();
  flush();
}

// ---------- title ----------
const LOGO = [
  '     _                                  _',
  '  __| |_   _ _ __   __ _  ___     (_) ___',
  ' / _` | | | | \'_ \\ / _` |/ _ \\    | |/ _ \\',
  '| (_| | |_| | | | | (_| |  __/  _ | | (_) |',
  ' \\__,_|\\__,_|_| |_|\\__, |\\___| (_)|_|\\___/',
  '                   |___/',
];
function statLines(s: ReturnType<typeof heroStats>['stats']) {
  return [
    ['HP', `${s.maxHp}`], ['MP', `${s.maxMp}`], ['ATK', `${s.atk}`], ['DEF', `${s.def}`], ['MAG', `${s.mag}`],
    ['RES', `${s.res}`], ['SPD', `${s.spd}`], ['CRIT', nth(s.crit)], ['EVADE', nth(s.evade)],
  ];
}
function drawTitle() {
  LOGO.forEach((l, i) => put(18, i, l, 'y'));
  center(7, `daily dungeon  ${DATE}  -  ${DAILY_ROOMS} rooms, then infinite`, 'd');
  put(6, 9, 'Name your hero:', 'w');
  put(22, 9, (name + (Date.now() % 1000 < 500 ? '_' : ' ')).padEnd(17), nameFresh ? 'inputsel' : 'input');
  hits.push({ x: 22, y: 9, w: 17, h: 1, id: 'name', act: () => {} });
  put(41, 9, '(type to rename)', 'd');

  box(4, 11, 34, 11, 'wall', "TODAY'S HERO");
  sprite(7, 18, HERO, 'y');
  statLines(run.day.base).forEach(([k, v], i) => put(17, 12 + i, `${k.padEnd(6)}${v.padStart(10)}`, 'w'));

  const boss = run.day.boss;
  box(42, 11, 34, 11, 'wall', 'ROOM 5 BOSS');
  sprite(45, 18, mirror(boss.art), 'boss');
  put(58, 13, run.day.bossName.split(' ')[0], 'boss');
  put(58, 14, run.day.bossName.split(' ').slice(1).join(' '), 'boss');
  put(58, 15, `the ${boss.name}`, 'm');
  boss.abil.forEach((a, i) => put(58, 17 + i, `- ${ABILITY_DESC[a]}`, 'p'));

  center(22, `Purse: ${run.gold} gold, ${run.xp} xp. Unspent gold and xp score points.`, 'd');
  const label = 'ENTER THE DUNGEON';
  button(Math.floor((W - label.length - 4) / 2), 24, label, 'start', startRun, true);
  const ranked = !store.board().some(e => e.ranked);
  put(0, 25, ranked ? 'ranked run available' : 'ranked run used today: this is practice', ranked ? 'g' : 'd');
  const top = boardEntries()[0];
  if (top) put(W - 30, 25, `today's best: ${top.score}`.padStart(30), 'y');
}
function startRun() {
  nameFresh = true;
  name = name.trim() || store.name; store.name = name;
  run = newRun(DATE); view = { run, name }; infinite = false; cursor = 0; hover = '';
  mode = 'shop'; render();
}

// ---------- shop ----------
const BX = 5, BW = 5, GAP = 2;
const iconOf = (m: Mod) => (isItem(m) ? m.glyph : SKILL_ICON[m.id]);
const iconClass = (m: Mod) => {
  if (!isItem(m)) return 'x';
  if (')}/'.includes(m.glyph)) return 'y';
  if ('[]'.includes(m.glyph)) return 'c';
  if ('!,:'.includes(m.glyph)) return 'g';
  return 'p';
};
function owned(m: Mod) { return (isItem(m) ? run.owned.items : run.owned.skills).includes(m.id); }
function boughtNow(m: Mod) { const st = run.stages[run.room]; return (isItem(m) ? st.items : st.skills).includes(m.id); }
const price = (m: Mod) => run.day.price[m.id];
function afford(m: Mod) { return (isItem(m) ? run.gold : run.xp) >= price(m); }
function toggleMod(m: Mod) { if (owned(m)) sell(run, m.id); else buy(run, m.id); render(); }
function extras(s: ReturnType<typeof heroStats>['stats'], r: Run) {
  return [
    s.double && `double ${nth(s.double)}`, s.mpRegen && `mp regen ${s.mpRegen}`, s.lifesteal && `steal ${pct(s.lifesteal)}`,
    s.thorns && `thorns ${pct(s.thorns)}`, s.regen && `regen ${s.regen}`, s.splash && `splash ${pct(s.splash)}`,
    s.opener && `volley ${s.opener}`, s.execute && `execute ${pct(s.execute)}`, s.rage && `rage ${pct(s.rage)}`,
    s.critMult > 2 && `crit x${s.critMult}`,
    s.potions - r.potionsUsed > 0 && `potions ${s.potions - r.potionsUsed}`,
    s.revives - r.revivesUsed > 0 && `revives ${s.revives - r.revivesUsed}`, `rest ${pct(s.restHeal)}`,
  ].filter(Boolean).join('  ');
}

function drawShop() {
  const next = run.room + 1;
  const { stats: s } = heroStats(run.day, run.owned);
  put(0, 0, 'dunge.io', 'y'); put(9, 0, DATE, 'd');
  const tag = next > DAILY_ROOMS ? `NEXT: ROOM ${next}  (INFINITE)` : `NEXT: ROOM ${next} / ${DAILY_ROOMS}`;
  put(W - tag.length, 0, tag, next % DAILY_ROOMS === 0 ? 'boss' : 'y');
  put(0, 1, `${name}`, 'w');
  put(18, 1, `HP ${hpOf(run)}/${s.maxHp} ${bar(hpOf(run), s.maxHp, 10)}`, hpOf(run) < s.maxHp * 0.3 ? 'r' : 'g');
  put(42, 1, `MP ${mpOf(run)}/${s.maxMp} ${bar(mpOf(run), Math.max(1, s.maxMp), 6)}`, 'c');
  const sc = `Score ${finalScore(run).total}`;
  put(W - sc.length, 1, sc, 'y');

  const row = (mods: Mod[], y: number, label: string, purseTxt: string, cls: string, off: number) => {
    put(1, y, label, 'b'); put(1 + label.length + 2, y, purseTxt, cls);
    mods.forEach((m, i) => {
      const x = BX + i * (BW + GAP), id = m.id, by = y + 1;
      const isHover = hover === id || (hover === '' && cursor === off + i);
      const own = owned(m);
      box(x, by, BW, 3, isHover ? 'y' : own ? 'g' : afford(m) ? 'wall' : 'd');
      const ic = iconOf(m);
      put(x + 1, by + 1, ic.length === 1 ? ` ${ic} ` : ic.padEnd(3), own ? 'sel' : afford(m) ? iconClass(m) : 'd');
      put(x, by + 3, (own ? ' got' : `${price(m)}${isItem(m) ? 'g' : 'xp'}`.padStart(5)), own ? 'g' : afford(m) ? cls : 'd');
      hits.push({ x, y: by, w: BW, h: 4, id, act: () => { cursor = off + i; toggleMod(m); } });
    });
  };
  row(run.day.shop.items, 3, 'ITEMS', `gold ${run.gold}`, 'y', 0);
  row(run.day.shop.skills, 9, 'SKILLS', `xp ${run.xp}`, 'c', 10);

  const mods = shopMods();
  const sel = mods.find(m => m.id === hover) ?? mods[cursor];
  box(0, 15, W, 5, 'wall', isItem(sel) ? 'ITEM' : 'SKILL');
  put(2, 16, `${iconOf(sel)}  ${sel.name}`, iconClass(sel) === 'x' ? 'c' : iconClass(sel));
  const pc = price(sel), dv = Math.round((pc / sel.cost - 1) * 100);
  put(36, 16, `${pc} ${isItem(sel) ? 'gold' : 'xp'}`, isItem(sel) ? 'y' : 'c');
  put(46, 16, dv === 0 ? 'standard price' : `${dv > 0 ? '+' : ''}${dv}% today (usually ${sel.cost})`, dv > 0 ? 'r' : dv < 0 ? 'g' : 'd');
  put(2, 17, sel.desc, 'w');
  const worth = isItem(sel) ? pc * SCORE.gold : pc * SCORE.xp;
  const status = owned(sel)
    ? boughtNow(sel) ? 'Owned. Click again to sell back.' : 'Owned.'
    : afford(sel) ? `Click to buy. Costs ${worth} points if you'd kept it.` : `Not enough ${isItem(sel) ? 'gold' : 'xp'}.`;
  put(2, 18, status, owned(sel) ? 'g' : afford(sel) ? 'd' : 'r');

  put(0, 21, statLines(s).map(([k, v]) => `${k} ${v}`).join('  ').slice(0, W), 'w');
  put(0, 22, extras(s, run).slice(0, W), 'd');
  const nf = roomFoes(run.day, next);
  put(0, 23, `Next: ${nf.map(f => f.name).join(', ')}`.slice(0, 44), 'm');
  const label = next % DAILY_ROOMS === 0 ? `FIGHT ${run.day.bossName.toUpperCase()}` : `FIGHT ROOM ${next}`;
  button(W - label.length - 4, 24, label, 'fight', () => playRoom(), true);
  put(0, 25, '[arrows] browse  [enter] buy/sell  [f] fight', 'd');
}

// ---------- reward choice ----------
const CHOICES: Choice[] = ['loot', 'purse', 'skip'];
function drawChoice() {
  const n = run.room;
  center(1, `Room ${n} cleared!  Choose your reward:`, 'g');
  const loot = lootFor(run), p = purse(n);
  const cards: [Choice, string, string[], string][] = [
    ['loot', 'LOOT', [`${loot.glyph}  ${loot.name}`, loot.desc, '', `(worth ${loot.cost} gold)`], 'y'],
    ['purse', 'PURSE', [`+${p.gold} gold`, `+${p.xp} xp`, '', `${p.gold * SCORE.gold + p.xp * SCORE.xp} pts if unspent`], 'c'],
    ['skip', 'SKIP', [`+${skipBonus(n)} score`, 'Take nothing,', 'bank the points.', ''], 'p'],
  ];
  cards.forEach(([id, title, lines, cls], i) => {
    const x = 1 + i * 26, y = 4, isHot = hover === id || (hover === '' && cursor === i);
    box(x, y, 25, 10, isHot ? 'y' : 'wall', `${i + 1}. ${title}`);
    lines.forEach((l, k) => put(x + 2, y + 2 + k, l.slice(0, 21), k === 0 ? cls : 'w'));
    hits.push({ x, y, w: 25, h: 10, id, act: () => pick(id) });
  });
  const { stats: s } = heroStats(run.day, run.owned);
  put(0, 16, `HP ${hpOf(run)}/${s.maxHp}   MP ${mpOf(run)}/${s.maxMp}   gold ${run.gold}   xp ${run.xp}   score ${finalScore(run).total}`, 'w');
  put(0, 25, '[1-3] or click to choose', 'd');
}
function pick(c: Choice) {
  choose(run, c);
  cursor = 0; hover = '';
  mode = run.room === DAILY_ROOMS && !infinite ? 'victory' : 'shop';
  render();
}

// ---------- battle ----------
interface Pop { i: number; text: string; c: string }
interface Frame { intro?: boolean; lunge?: number; flash?: number[]; pops?: Pop[]; banner?: [string, string]; dying?: number; heroDead?: boolean }
const HERO_X = 10, HERO_BASE = 13;
const SLOTS: [number, number][] = [[46, 9], [46, 14], [64, 9], [64, 14]];
const BOSS_SLOTS: [number, number][] = [[58, 14], [42, 14]];
let gone = new Set<number>();
let shownKills = 0;

function drawBattle(foes: Foe[], ev: Ev, f: Frame, log: string[]) {
  clear(); hits = [];
  const pos = (i: number) => (foes[0].boss ? BOSS_SLOTS : SLOTS)[i];
  put(0, 0, ev.msg.slice(0, 62), 'w');
  const tag = (watching ? 'REPLAY ' : '') + (ev.room > DAILY_ROOMS ? `ROOM ${ev.room} INF` : `ROOM ${ev.room}/${DAILY_ROOMS}`);
  put(W - tag.length, 0, tag, foes[0].boss ? 'boss' : 'y');
  for (let y = 2; y <= 4; y++) put(0, y, (y % 2 ? '__|___|' : '_|___|_').repeat(12).slice(0, W), 'wall');
  put(0, 5, '~'.repeat(W), 'floor');
  for (let y = 15; y <= 16; y++) put(0, y, (y === 15 ? '. . ' : ' . .').repeat(20), 'floor');

  foes.forEach((fo, i) => {
    if (gone.has(i) || f.intro) return;
    const [x, base] = pos(i);
    const c = f.dying === i ? 'd' : f.flash?.includes(i) ? 'flash' : fo.boss ? 'boss' : 'm';
    sprite(x - (f.lunge === i ? 5 : 0), base, mirror(fo.art), c);
  });
  if (f.heroDead) sprite(HERO_X, HERO_BASE, ['', '', 'x_x\\__'], 'r');
  else sprite(HERO_X + (f.lunge === -1 ? 6 : 0), HERO_BASE, HERO, f.flash?.includes(-1) ? 'flash' : 'y');

  f.pops?.forEach(p => {
    if (p.i === -1) put(HERO_X + 1, HERO_BASE - HERO.length, p.text, p.c);
    else { const [x, base] = pos(p.i); put(x + 1, base - foes[p.i].art.length, p.text, p.c); }
  });
  if (f.banner) center(7, f.banner[0], f.banner[1]);

  box(0, 17, 38, 6, 'wall', view.name.slice(0, 16).toUpperCase());
  put(2, 18, `HP ${String(ev.hp).padStart(3)}/${String(ev.maxHp).padEnd(3)} ${bar(ev.hp, ev.maxHp, 16)}`, ev.hp < ev.maxHp * 0.3 ? 'r' : 'g');
  put(2, 19, `MP ${String(ev.mp).padStart(3)}/${String(ev.maxMp).padEnd(3)} ${bar(ev.mp, Math.max(1, ev.maxMp), 16)}`, 'c');
  const { stats: st } = heroStats(view.run.day, view.run.owned);
  put(2, 20, `ATK ${st.atk} DEF ${st.def} MAG ${st.mag} RES ${st.res} SPD ${st.spd}`.slice(0, 35), 'w');
  put(2, 21, `Kills ${shownKills}`, 'y');
  box(40, 17, 40, 6, 'wall', 'ENEMIES');
  foes.forEach((fo, i) => {
    const hp = ev.foes[i];
    put(42, 18 + i, `${fo.ch} ${fo.name.slice(0, 14).padEnd(14)} ${String(hp).padStart(4)}/${String(fo.maxHp).padEnd(4)}${bar(hp, fo.maxHp, 8)}`.slice(0, 37), hp > 0 ? (fo.boss ? 'boss' : 'm') : 'd');
  });
  log.slice(-2).forEach((l, i, a) => put(0, 23 + i, l.slice(0, W), i === a.length - 1 ? 'w' : 'd'));
  put(0, 25, `[1-4] speed ${speed}x   [space] skip battle${watching ? '   [esc] stop replay' : ''}`, 'd');
  flush();
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, skip ? 0 : ms / speed));

/** Animate one battle. Returns false if interrupted. */
async function animate(my: number, events: Ev[], foes: Foe[]): Promise<boolean> {
  skip = false; gone = new Set();
  shownKills = view.run.kills - events.filter(e => e.kind === 'kill').length;
  const log: string[] = [];
  const show = (ev: Ev, f: Frame = {}) => { if (my === token) drawBattle(foes, ev, f, log); };
  for (const ev of events) {
    if (my !== token) return false;
    if (ev.msg) log.push(ev.msg);
    switch (ev.kind) {
      case 'room':
        show(ev, { intro: true, banner: [foes[0].boss ? `=== ${foes[0].name.toUpperCase()} ===` : `=== ROOM ${ev.room} ===`, foes[0].boss ? 'boss' : 'y'] });
        await sleep(900); show(ev); await sleep(250); break;
      case 'hit': case 'crit': case 'cast': {
        const crit = ev.kind === 'crit';
        const pop: Pop = { i: ev.target, text: `-${ev.amt}${crit ? '!' : ''}`, c: crit ? 'y' : ev.magic ? 'p' : 'r' };
        show(ev, { lunge: ev.actor === ev.target ? undefined : ev.actor, flash: [ev.target], pops: [pop] }); await sleep(crit || ev.kind === 'cast' ? 380 : 260);
        show(ev, { pops: [pop] }); await sleep(140); break;
      }
      case 'spell': {
        const idx = ev.foes.map((_, i) => i).filter(i => !gone.has(i));
        show(ev, { lunge: -1, flash: idx, pops: idx.map(i => ({ i, text: `*-${ev.amt}*`, c: ev.magic ? 'p' : 'c' })) }); await sleep(450); break;
      }
      case 'fheal':
        show(ev, { pops: [{ i: ev.target, text: `+${ev.amt}`, c: 'g' }] }); await sleep(ev.magic ? 380 : 200); break;
      case 'shield':
        show(ev, { pops: [{ i: -1, text: `(${ev.amt})`, c: 'c' }] }); await sleep(400); break;
      case 'miss': case 'block':
        show(ev, { lunge: ev.actor, pops: [{ i: ev.actor === -1 ? ev.target : -1, text: ev.kind === 'miss' ? 'miss' : 'block', c: 'c' }] }); await sleep(260); show(ev); await sleep(100); break;
      case 'heal':
        if (!ev.msg) { show(ev); break; }
        show(ev, { pops: [{ i: -1, text: `+${ev.amt}`, c: 'g' }] }); await sleep(350); break;
      case 'revive':
        show(ev, { banner: ['*** REVIVED ***', 'y'], pops: [{ i: -1, text: `+${ev.amt}`, c: 'g' }] }); await sleep(800); break;
      case 'kill':
        shownKills++;
        show(ev, { dying: ev.target }); await sleep(220); gone.add(ev.target); show(ev); await sleep(120); break;
      case 'clear':
        show(ev, { banner: ['~ VICTORY ~', 'g'] }); await sleep(900); break;
      case 'death':
        show(ev, { heroDead: true, banner: ['YOU DIED', 'r'] }); await sleep(1500); break;
    }
  }
  return my === token;
}

async function playRoom() {
  if (mode !== 'shop') return;
  const my = ++token;
  mode = 'battle'; hover = ''; view = { run, name };
  const { events, foes } = fight(run);
  if (!(await animate(my, events, foes))) return;
  if (run.dead) finish();
  else { mode = 'choice'; cursor = 0; render(); }
}

// ---------- watch a recorded run ----------
function interlude(lines: [string, string][], footer = '[space] skip   [esc] stop replay') {
  clear(); hits = [];
  put(0, 0, `REPLAY: ${watching?.name ?? ''}  ${watching?.score ?? ''} pts`, 'y');
  lines.forEach(([t, c], i) => center(8 + i * 2, t.slice(0, W), c));
  put(0, 25, footer, 'd');
  flush();
}
async function watch(e: Entry) {
  const my = ++token;
  watching = e; mode = 'battle';
  const r = newRun(DATE);
  view = { run: r, name: e.name };
  for (let i = 0; i < e.stages.length; i++) {
    const bought = [...e.stages[i].items, ...e.stages[i].skills];
    bought.forEach(id => buy(r, id));
    if (i === e.choices.length && !e.dead) break;
    skip = false;
    interlude([[`Before room ${i + 1}`, 'b'], [bought.length ? `Buys: ${bought.map(id => modById(id).name).join(', ')}` : 'Buys nothing', 'w'],
      [`gold ${r.gold}   xp ${r.xp}`, 'd']]);
    await sleep(1600); if (my !== token) return;
    const { events, foes } = fight(r);
    if (!(await animate(my, events, foes))) return;
    if (r.dead) break;
    const c = e.choices[i];
    const what = c === 'loot' ? `Takes the loot: ${lootFor(r).name}` : c === 'purse' ? `Takes the purse: +${purse(r.room).gold} gold, +${purse(r.room).xp} xp` : `Skips the reward: +${skipBonus(r.room)} score`;
    choose(r, c);
    skip = false;
    interlude([[`Room ${r.room} cleared`, 'g'], [what, 'w']]);
    await sleep(1400); if (my !== token) return;
  }
  const f = finalScore(r);
  skip = false;
  interlude([[r.dead ? `${e.name} fell in room ${r.room + 1}.` : `${e.name} retired after room ${r.room}.`, r.dead ? 'r' : 'g'],
    [`Final score ${f.total}`, 'y']], 'returning...');
  await sleep(2000);
  if (my === token) stopWatching();
}
function stopWatching() { token++; watching = null; view = { run, name }; mode = 'end'; render(); }

// ---------- victory / end ----------
const TROPHY = ['  ___________', " '._==_==_=_.'", ' .-\\:      /-.', '| (|:.     |) |', " '-|:.     |-'", '   \\::.    /', "    '::. .'", '      ) (', "    _.' '._", '   `"""""""`'];
function drawVictory() {
  sprite(4, 12, TROPHY, 'y');
  put(26, 2, `${run.day.bossName} is slain!`, 'boss');
  put(26, 4, `${name} conquered today's dungeon.`, 'w');
  put(26, 6, `Score so far: ${finalScore(run).total}`, 'y');
  put(26, 8, 'Finish now to bank your score, or push on into', 'd');
  put(26, 9, 'infinite mode: rooms keep getting harder and the', 'd');
  put(26, 10, 'shop stays open. Death ends the run, but rooms', 'd');
  put(26, 11, 'cleared still count (leftover HP does not).', 'd');
  const w = button(26, 14, 'CONTINUE: INFINITE MODE', 'inf', () => { infinite = true; mode = 'shop'; cursor = 0; render(); }, true);
  button(26 + w + 2, 14, 'FINISH RUN', 'fin', finish);
  put(26, 16, '[c] continue   [f] finish', 'd');
}

function finish() {
  const ranked = !store.board().some(e => e.ranked);
  lastAt = Date.now();
  lastFinal = finalScore(run);
  const e: Entry = { name, date: DATE, score: lastFinal.total, rooms: run.room, dead: run.dead, killer: run.killer, stages: run.stages, choices: run.choices, at: lastAt, ranked };
  store.save(e);
  if (ranked) submitShared(e);
  mode = 'end'; render();
}

const fit = (s: string, n: number) => { s = s.slice(0, n); const l = Math.floor((n - s.length) / 2); return ' '.repeat(l) + s + ' '.repeat(n - s.length - l); };
function drawEnd() {
  if (run.dead) {
    const art = [
      '           __________', '          /          \\', '         /    REST    \\', '        /      IN      \\', '       /     PEACE      \\',
      `      |${fit(name, 18)}|`, `      |${fit('slain by', 18)}|`, `      |${fit(run.killer, 18)}|`, `      |${fit('in room ' + (run.room + 1), 18)}|`,
      '     *|     *  *  *      | *', '_____)/\\\\_//(\\/(/\\)/\\//\\/|_)____',
    ];
    art.forEach((l, i) => put(0, 1 + i, l, i < 9 ? 'w' : 'g'));
  } else {
    sprite(8, 10, TROPHY, 'y');
    put(2, 11, `${name} retired victorious`.slice(0, 32), 'w');
  }
  // score breakdown
  const p = run.pts, f = lastFinal;
  const rows: [string, number][] = [
    ['Rooms', p.rooms], ['Bosses', p.boss], ['Kills', p.kills], ['Damage', p.damage], ['Pace', p.pace],
    ['Vitality', p.vitality], ['Skips', p.skips], ['Gold left', f.gold], ['XP left', f.xp],
    ['HP left', f.hp], ['MP left', f.mp],
  ];
  put(0, 13, 'SCORE', 'b');
  rows.forEach(([k, v], i) => { const c = i % 2 ? 18 : 0; put(c, 14 + Math.floor(i / 2), `${k.padEnd(10).slice(0, 10)} ${String(v).padStart(6)}`, v ? 'w' : 'd'); });
  put(0, 20, `TOTAL ${f.total}`, 'y');

  const board = boardEntries();
  put(40, 1, sharedState === 'ok' ? "TODAY'S BOARD" : "TODAY'S RUNS (this browser)", 'b');
  if (sharedState === 'loading') put(56, 1, 'loading...', 'd');
  board.slice(0, 14).forEach((e, i) =>
    put(40, 3 + i, `${String(i + 1).padStart(2)}. ${e.name.slice(0, 12).padEnd(12)} ${String(e.score).padStart(7)} R${String(e.rooms).padEnd(3)}${e.dead ? '' : '*'}${e.ranked === false ? 'p' : ''}`,
      e.at === lastAt ? 'y' : 'w'));
  put(40, 18, '* survived   p = practice', 'd');

  let x = 0;
  x += button(x, 23, 'NEW RUN', 'again', () => { mode = 'title'; render(); }) + 2;
  x += button(x, 23, 'COPY RESULT', 'copy', copyShare) + 2;
  const top = board[0];
  if (top) button(x, 23, `WATCH TOP RUN (${top.name.slice(0, 10)})`, 'watch', () => watch(top), true);
  put(0, 25, '[n] new run  [s] copy  [w] watch top run', 'd');
}
function shareText() {
  const path = Array.from({ length: Math.max(run.room + (run.dead ? 1 : 0), DAILY_ROOMS) }, (_, i) =>
    i < run.room ? (i + 1) % DAILY_ROOMS === 0 ? 'B' : (run.choices[i] ?? '#')[0].toUpperCase() : i === run.room && run.dead ? 'x' : '.').join('');
  return `dunge.io ${DATE}\n${lastFinal.total} pts | ${run.room} rooms${run.room >= DAILY_ROOMS ? ' | boss slain' : ''}\n@${path}`;
}
function copyShare() {
  const done = (ok: boolean) => {
    put(0, 21, ok ? 'Copied to clipboard.'.padEnd(38) : 'Clipboard blocked:'.padEnd(38), 'g');
    if (!ok) shareText().split('\n').forEach((l, i) => put(18, 20 + i, l.slice(0, 22), 'w'));
    flush();
  };
  try { navigator.clipboard.writeText(shareText()).then(() => done(true), () => done(false)); } catch { done(false); }
}

// ---------- input ----------
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (mode === 'title') {
    if (k === 'Enter') startRun();
    else if (k === 'Backspace') { name = nameFresh ? '' : name.slice(0, -1); nameFresh = false; }
    else if (k.length === 1 && /[\w .'-]/.test(k)) { if (nameFresh) name = ''; nameFresh = false; if (name.length < 16) name += k; }
    else return;
    e.preventDefault(); render();
  } else if (mode === 'shop') {
    const n = shopMods().length;
    if (k === 'ArrowRight') cursor = (cursor + 1) % n;
    else if (k === 'ArrowLeft') cursor = (cursor + n - 1) % n;
    else if (k === 'ArrowDown' || k === 'ArrowUp') cursor = (cursor + 10) % n;
    else if (k === 'Enter' || k === ' ') toggleMod(shopMods()[cursor]);
    else if (k === 'f') { playRoom(); return; }
    else return;
    e.preventDefault(); hover = ''; render();
  } else if (mode === 'choice') {
    if (k >= '1' && k <= '3') pick(CHOICES[+k - 1]);
    else if (k === 'ArrowRight') { cursor = (cursor + 1) % 3; hover = ''; render(); }
    else if (k === 'ArrowLeft') { cursor = (cursor + 2) % 3; hover = ''; render(); }
    else if (k === 'Enter') pick(CHOICES[cursor]);
  } else if (mode === 'battle') {
    if (k >= '1' && k <= '4') speed = [1, 2, 4, 8][+k - 1];
    if (k === ' ') { skip = true; e.preventDefault(); }
    if (k === 'Escape' && watching) stopWatching();
  } else if (mode === 'victory') {
    if (k === 'c') { infinite = true; mode = 'shop'; cursor = 0; render(); }
    if (k === 'f') finish();
  } else if (mode === 'end') {
    if (k === 'n') { mode = 'title'; render(); }
    if (k === 's') copyShare();
    if (k === 'w') { const top = boardEntries()[0]; if (top) watch(top); }
  }
});
const cellOf = (e: MouseEvent) => {
  const r = screen.getBoundingClientRect();
  return [Math.floor(((e.clientX - r.left) / r.width) * W), Math.floor(((e.clientY - r.top) / r.height) * H)];
};
screen.addEventListener('mousemove', e => {
  if (mode === 'battle') return;
  const [x, y] = cellOf(e);
  const id = hitAt(x, y)?.id ?? '';
  screen.style.cursor = id && id !== 'name' ? 'pointer' : 'default';
  if (id !== hover) {
    if (mode === 'shop' && !id && shopMods().some(m => m.id === hover)) return;
    hover = id; render();
  }
});
screen.addEventListener('click', e => {
  if (mode === 'battle') { skip = true; return; }
  const [x, y] = cellOf(e);
  hitAt(x, y)?.act();
});
setInterval(() => { if (mode === 'title') render(); }, 500);

render();
setTimeout(connect, 0);
