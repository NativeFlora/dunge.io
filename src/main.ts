import { ABILITY_DESC, DAILY_ROOMS, HERO_ART, HERO_NAMES, ITEMS, SKILL_ICON, Mod } from './data';
import { newRun, buy, sell, fight, heroStats, hpOf, mpOf, roomFoes, Run, Ev, Foe } from './sim';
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
interface Entry { name: string; score: number; rooms: number; killer: string; ranked: boolean; at: number; stages: Run['stages'] }
const store = {
  get name() { return ls.get('dungeio:name') ?? HERO_NAMES[hashStr(DATE) % HERO_NAMES.length]; },
  set name(v: string) { ls.set('dungeio:name', v); },
  board(): Entry[] { try { return JSON.parse(ls.get('dungeio:board:' + DATE) ?? '[]'); } catch { return []; } },
  save(e: Entry) { const b = this.board(); b.push(e); ls.set('dungeio:board:' + DATE, JSON.stringify(b)); },
};

// ---------- state ----------
type Mode = 'title' | 'shop' | 'battle' | 'victory' | 'end';
let mode: Mode = 'title';
let run: Run = newRun(DATE);
let name = store.name;
let nameFresh = true; // first keystroke replaces the default name
let infinite = false;
let hover = '';
let cursor = 0;        // keyboard cursor over the 20 shop boxes
let speed = 1, skip = false, token = 0;
let lastAt = 0;
const shopMods = () => [...run.day.shop.items, ...run.day.shop.skills];
const isItem = (m: Mod) => ITEMS.includes(m);
const pct = (v: number) => `${Math.round(v * 100)}%`;

function render() {
  clear(); hits = [];
  ({ title: drawTitle, shop: drawShop, battle: () => {}, victory: drawVictory, end: drawEnd } as Record<Mode, () => void>)[mode]();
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
    ['RES', `${s.res}`], ['SPD', `${s.spd}`], ['CRIT', pct(s.crit)], ['DODGE', pct(s.dodge)],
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
  sprite(8, 18, HERO, 'y');
  statLines(run.day.base).forEach(([k, v], i) => put(20, 12 + i, `${k.padEnd(6)}${v.padStart(4)}`, 'w'));

  const boss = run.day.boss;
  box(42, 11, 34, 11, 'wall', 'ROOM 5 BOSS');
  sprite(45, 18, mirror(boss.art), 'boss');
  put(58, 13, run.day.bossName.split(' ')[0], 'boss');
  put(58, 14, run.day.bossName.split(' ').slice(1).join(' '), 'boss');
  put(58, 15, `the ${boss.name}`, 'm');
  boss.abil.forEach((a, i) => put(58, 17 + i, `- ${ABILITY_DESC[a]}`, 'p'));

  center(22, `Starting purse: ${run.gold} gold, ${run.xp} xp. Rooms drop only a little loot.`, 'd');
  const ranked = !store.board().some(e => e.ranked);
  const label = 'ENTER THE DUNGEON';
  button(Math.floor((W - label.length - 4) / 2), 24, label, 'start', startRun, true);
  put(0, 25, ranked ? 'ranked run available' : 'ranked run used today: this is practice', ranked ? 'g' : 'd');
}
function startRun() {
  nameFresh = true;
  name = name.trim() || store.name; store.name = name;
  run = newRun(DATE); infinite = false; cursor = 0; hover = '';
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

function drawShop() {
  const next = run.room + 1;
  const { stats: s } = heroStats(run.day, run.owned);
  put(0, 0, 'dunge.io', 'y'); put(9, 0, DATE, 'd');
  const tag = next > DAILY_ROOMS ? `NEXT: ROOM ${next}  (INFINITE)` : `NEXT: ROOM ${next} / ${DAILY_ROOMS}`;
  put(W - tag.length, 0, tag, next % DAILY_ROOMS === 0 ? 'boss' : 'y');
  put(0, 1, `${name}`, 'w');
  put(18, 1, `HP ${hpOf(run)}/${s.maxHp} ${bar(hpOf(run), s.maxHp, 10)}`, hpOf(run) < s.maxHp * 0.3 ? 'r' : 'g');
  put(42, 1, `MP ${mpOf(run)}/${s.maxMp} ${bar(mpOf(run), Math.max(1, s.maxMp), 6)}`, 'c');
  put(66, 1, `Score ${run.score}`, 'y');

  const row = (mods: Mod[], y: number, label: string, purse: string, cls: string, off: number) => {
    put(1, y, label, 'b'); put(1 + label.length + 2, y, purse, cls);
    mods.forEach((m, i) => {
      const x = BX + i * (BW + GAP), id = m.id, by = y + 1;
      const isHover = hover === id || (hover === '' && cursor === off + i);
      const own = owned(m);
      const bc = isHover ? 'y' : own ? 'g' : afford(m) ? 'wall' : 'd';
      box(x, by, BW, 3, bc);
      const ic = iconOf(m);
      put(x + 1, by + 1, ic.length === 1 ? ` ${ic} ` : ic.padEnd(3), own ? 'sel' : afford(m) ? iconClass(m) : 'd');
      put(x, by + 3, (own ? ' got' : `${price(m)}${isItem(m) ? 'g' : 'xp'}`.padStart(4)), own ? 'g' : afford(m) ? cls : 'd');
      hits.push({ x, y: by, w: BW, h: 4, id, act: () => { cursor = off + i; toggleMod(m); } });
    });
  };
  row(run.day.shop.items, 3, 'ITEMS', `gold ${run.gold}`, 'y', 0);
  row(run.day.shop.skills, 9, 'SKILLS', `xp ${run.xp}`, 'c', 10);

  // detail panel
  const mods = shopMods();
  const sel = mods.find(m => m.id === hover) ?? mods[cursor];
  box(0, 15, W, 5, 'wall', isItem(sel) ? 'ITEM' : 'SKILL');
  put(2, 16, `${iconOf(sel)}  ${sel.name}`, iconClass(sel) === 'x' ? 'c' : iconClass(sel));
  const pc = price(sel), dv = Math.round((pc / sel.cost - 1) * 100);
  put(40, 16, `${pc} ${isItem(sel) ? 'gold' : 'xp'}`, isItem(sel) ? 'y' : 'c');
  put(50, 16, dv === 0 ? 'standard price' : `${dv > 0 ? '+' : ''}${dv}% today (usually ${sel.cost})`, dv > 0 ? 'r' : dv < 0 ? 'g' : 'd');
  put(2, 17, sel.desc, 'w');
  const status = owned(sel)
    ? boughtNow(sel) ? 'Owned. Click again to sell back.' : 'Owned.'
    : afford(sel) ? 'Click to buy.' : `Not enough ${isItem(sel) ? 'gold' : 'xp'}.`;
  put(2, 18, status, owned(sel) ? 'g' : afford(sel) ? 'd' : 'r');

  // stats
  put(0, 21, statLines(s).map(([k, v]) => `${k} ${v}`).join('  '), 'w');
  const extra = [
    s.mpRegen && `mp regen ${s.mpRegen}`, s.lifesteal && `steal ${pct(s.lifesteal)}`, s.thorns && `thorns ${pct(s.thorns)}`, s.regen && `regen ${s.regen}`,
    s.splash && `splash ${pct(s.splash)}`, s.double && `double ${pct(s.double)}`, s.opener && `volley ${s.opener}`,
    s.execute && `execute ${pct(s.execute)}`, s.rage && `rage ${pct(s.rage)}`,
    s.potions - run.potionsUsed > 0 && `potions ${s.potions - run.potionsUsed}`,
    s.revives - run.revivesUsed > 0 && `revives ${s.revives - run.revivesUsed}`, `rest ${pct(s.restHeal)}`,
  ].filter(Boolean).join('  ');
  put(0, 22, extra.slice(0, W), 'd');

  const nf = roomFoes(run.day, next);
  put(0, 23, `Next: ${nf.map(f => f.name).join(', ')}`.slice(0, 44), 'm');
  const label = next % DAILY_ROOMS === 0 ? `FIGHT ${run.day.bossName.toUpperCase()}` : `FIGHT ROOM ${next}`;
  button(W - label.length - 4, 24, label, 'fight', () => playRoom(), true);
  put(0, 25, '[arrows] browse  [enter] buy/sell  [f] fight', 'd');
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
  put(0, 0, ev.msg.slice(0, 64), 'w');
  const tag = ev.room > DAILY_ROOMS ? `ROOM ${ev.room} INF` : `ROOM ${ev.room}/${DAILY_ROOMS}`;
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

  box(0, 17, 38, 6, 'wall', name.slice(0, 16).toUpperCase());
  put(2, 18, `HP ${String(ev.hp).padStart(3)}/${String(ev.maxHp).padEnd(3)} ${bar(ev.hp, ev.maxHp, 16)}`, ev.hp < ev.maxHp * 0.3 ? 'r' : 'g');
  put(2, 19, `MP ${String(ev.mp).padStart(3)}/${String(ev.maxMp).padEnd(3)} ${bar(ev.mp, Math.max(1, ev.maxMp), 16)}`, 'c');
  const { stats: st } = heroStats(run.day, run.owned);
  put(2, 20, `ATK ${st.atk} DEF ${st.def} MAG ${st.mag} RES ${st.res} SPD ${st.spd}`, 'w');
  put(2, 21, `Kills ${shownKills}`, 'y');
  box(40, 17, 40, 6, 'wall', 'ENEMIES');
  foes.forEach((fo, i) => {
    const hp = ev.foes[i];
    put(42, 18 + i, `${fo.ch} ${fo.name.slice(0, 14).padEnd(14)} ${String(hp).padStart(3)}/${String(fo.maxHp).padEnd(3)} ${bar(hp, fo.maxHp, 8)}`.slice(0, 37), hp > 0 ? (fo.boss ? 'boss' : 'm') : 'd');
  });
  log.slice(-2).forEach((l, i, a) => put(0, 23 + i, l.slice(0, W), i === a.length - 1 ? 'w' : 'd'));
  put(0, 25, `[1-4] speed ${speed}x   [space] skip battle`, 'd');
  flush();
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, skip ? 0 : ms / speed));

async function playRoom() {
  if (mode !== 'shop') return;
  const my = ++token;
  mode = 'battle'; skip = false; gone = new Set(); hover = '';
  const killsBefore = run.kills;
  shownKills = killsBefore;
  const { events, foes } = fight(run);
  const log: string[] = [];
  const show = (ev: Ev, f: Frame = {}) => { if (my === token) drawBattle(foes, ev, f, log); };
  for (const ev of events) {
    if (my !== token) return;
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
        show(ev, { lunge: ev.actor, pops: [{ i: -1, text: ev.kind, c: 'c' }] }); await sleep(260); show(ev); await sleep(100); break;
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
  if (my !== token) return;
  if (run.dead) finish();
  else if (run.room === DAILY_ROOMS && !infinite) { mode = 'victory'; render(); }
  else { mode = 'shop'; cursor = 0; render(); }
}

// ---------- victory / end ----------
const TROPHY = ['  ___________', " '._==_==_=_.'", ' .-\\:      /-.', '| (|:.     |) |', " '-|:.     |-'", '   \\::.    /', "    '::. .'", '      ) (', "    _.' '._", '   `"""""""`'];
function drawVictory() {
  sprite(4, 12, TROPHY, 'y');
  put(26, 2, `${run.day.bossName} is slain!`, 'boss');
  put(26, 4, `${name} conquered today's dungeon.`, 'w');
  put(26, 6, `Score: ${run.score}`, 'y');
  put(26, 7, `Kills: ${run.kills}`, 'w');
  put(26, 9, 'Keep going in infinite mode: rooms keep getting', 'd');
  put(26, 10, 'harder, the shop stays open, and every room adds', 'd');
  put(26, 11, 'to your score. Death ends the run but keeps it.', 'd');
  const w = button(26, 14, 'CONTINUE: INFINITE MODE', 'inf', () => { infinite = true; mode = 'shop'; cursor = 0; render(); }, true);
  button(26 + w + 2, 14, 'FINISH RUN', 'fin', finish);
  put(26, 16, '[c] continue   [f] finish', 'd');
}

function finish() {
  const ranked = !store.board().some(e => e.ranked);
  lastAt = Date.now();
  store.save({ name, score: run.score, rooms: run.room, killer: run.killer, ranked, at: lastAt, stages: run.stages });
  mode = 'end'; render();
}

const fit = (s: string, n: number) => { s = s.slice(0, n); const l = Math.floor((n - s.length) / 2); return ' '.repeat(l) + s + ' '.repeat(n - s.length - l); };
function drawEnd() {
  if (run.dead) {
    const art = [
      '                __________', '               /          \\', '              /    REST    \\',
      '             /      IN      \\', '            /     PEACE      \\', '           /                  \\',
      `           |${fit(name, 18)}|`, `           |${fit(run.score + ' pts', 18)}|`, `           |${fit('slain by', 18)}|`,
      `           |${fit(run.killer, 18)}|`, `           |${fit('in room ' + (run.room + 1), 18)}|`, `           |${fit(DATE, 18)}|`,
      '          *|     *  *  *      | *', '  ________)/\\\\_//(\\/(/\\)/\\//\\/|_)_______',
    ];
    art.forEach((l, i) => put(0, 1 + i, l, i < 12 ? 'w' : 'g'));
  } else {
    sprite(10, 11, TROPHY, 'y');
    put(4, 13, `${name} retired victorious`, 'w');
  }
  const board = store.board();
  put(46, 1, "TODAY'S RUNS (this browser)", 'b');
  [...board].sort((a, b) => b.score - a.score).slice(0, 12).forEach((e, i) =>
    put(46, 3 + i, `${String(i + 1).padStart(2)}. ${e.name.slice(0, 12).padEnd(12)} ${String(e.score).padStart(5)} R${String(e.rooms).padEnd(3)}${e.ranked ? '' : 'p'}`, e.at === lastAt ? 'y' : 'w'));
  put(46, 16, 'R = rooms cleared, p = practice', 'd');
  put(0, 17, `Rooms cleared: ${run.room}   Kills: ${run.kills}   Score: ${run.score}`, 'y');
  const names = [...run.owned.items, ...run.owned.skills].map(id => shopMods().find(m => m.id === id)!.name);
  put(0, 18, `Build: ${names.join(', ') || 'bare hands'}`.slice(0, W), 'd');
  let x = 0;
  x += button(x, 23, 'NEW RUN (PRACTICE)', 'again', () => { mode = 'title'; render(); }) + 2;
  button(x, 23, 'COPY RESULT', 'copy', copyShare);
}
function shareText() {
  const path = Array.from({ length: Math.max(run.room + (run.dead ? 1 : 0), DAILY_ROOMS) }, (_, i) =>
    i < run.room ? (i + 1) % DAILY_ROOMS === 0 ? 'B' : '#' : i === run.room && run.dead ? 'x' : '.').join('');
  return `dunge.io ${DATE}\n${run.score} pts | ${run.room} rooms${run.room >= DAILY_ROOMS ? ' | boss slain' : ''}\n@${path}`;
}
function copyShare() {
  const done = (ok: boolean) => {
    put(0, 21, ok ? 'Copied to clipboard.'.padEnd(40) : 'Clipboard blocked. Your result:'.padEnd(40), 'g');
    if (!ok) shareText().split('\n').forEach((l, i) => put(46, 18 + i, l.slice(0, 34), 'w'));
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
    else if (k === 'Enter' || k === ' ') { toggleMod(shopMods()[cursor]); }
    else if (k === 'f') { playRoom(); return; }
    else return;
    e.preventDefault(); hover = ''; render();
  } else if (mode === 'battle') {
    if (k >= '1' && k <= '4') speed = [1, 2, 4, 8][+k - 1];
    if (k === ' ') { skip = true; e.preventDefault(); }
  } else if (mode === 'victory') {
    if (k === 'c') { infinite = true; mode = 'shop'; cursor = 0; render(); }
    if (k === 'f') finish();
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
    // keep the last hovered shop box selected so its details stay readable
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
