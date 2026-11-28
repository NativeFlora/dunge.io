import { BUDGET, ITEMS, SKILLS, Mod, HERO_ART } from './data';
import { dailyShop, heroStats, simulate, Build, RunResult, Ev } from './sim';
import { utcDate } from './rng';

const W = 80, H = 26;
const $ = (id: string) => document.getElementById(id)!;
const screen = $('screen') as HTMLPreElement;
const params = new URLSearchParams(location.search);
const DATE = params.get('date') ?? utcDate();
const shop = dailyShop(DATE);

// ---------- grid ----------
type Cell = { ch: string; c?: string };
let grid: Cell[][] = [];
const clear = () => (grid = Array.from({ length: H }, () => Array.from({ length: W }, () => ({ ch: ' ' }))));
const put = (x: number, y: number, s: string, c?: string) => {
  for (let i = 0; i < s.length; i++) if (y >= 0 && y < H && x + i >= 0 && x + i < W) grid[y][x + i] = { ch: s[i], c };
};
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

// ---------- state ----------
const mem: Record<string, string> = {};
const ls = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set(k: string, v: string) { mem[k] = v; try { localStorage.setItem(k, v); } catch {} },
};
const store = {
  get name() { return ls.get('dungeio:name') ?? 'Rodney'; },
  set name(v: string) { ls.set('dungeio:name', v); },
  board(): Entry[] { try { return JSON.parse(ls.get('dungeio:board:' + DATE) ?? '[]'); } catch { return []; } },
  save(e: Entry) { const b = this.board(); b.push(e); ls.set('dungeio:board:' + DATE, JSON.stringify(b)); },
};
interface Entry { name: string; score: number; rooms: number; killer: string; build: Build; ranked: boolean; at: number }

const sel = { items: new Set<string>(), skills: new Set<string>() };
let naming: string | null = null;
let mode: 'shop' | 'run' | 'dead' = 'shop';
let speed = 1;
let skip = false;
let runToken = 0;

const spent = () => ({
  gold: [...sel.items].reduce((s, i) => s + ITEMS.find(m => m.id === i)!.cost, 0),
  xp: [...sel.skills].reduce((s, i) => s + SKILLS.find(m => m.id === i)!.cost, 0),
});
const build = (): Build => ({
  items: shop.items.filter(m => sel.items.has(m.id)).map(m => m.id),
  skills: shop.skills.filter(m => sel.skills.has(m.id)).map(m => m.id),
});
const KEYS_I = 'abcdefghij', KEYS_S = 'klmnopqrst';

// ---------- shop ----------
function drawShop() {
  clear(); hit = [];
  const sp = spent();
  const ranked = !store.board().some(e => e.ranked);
  put(0, 0, `dunge.io`, 'y');
  put(9, 0, `- daily dungeon ${DATE}`, 'd');
  put(W - 24, 0, ranked ? 'ranked run available' : 'ranked run used: practice', ranked ? 'g' : 'd');
  put(0, 2, `ITEMS`, 'b'); put(16, 2, `gold left: ${BUDGET.gold - sp.gold}`, 'y');
  shop.items.forEach((m, i) => row(0, 3 + i, KEYS_I[i], m, sel.items.has(m.id), 'g', BUDGET.gold - sp.gold));
  put(0, 13, `SKILLS`, 'b'); put(16, 13, `xp left: ${BUDGET.xp - sp.xp}`, 'c');
  shop.skills.forEach((m, i) => row(0, 14 + i, KEYS_S[i], m, sel.skills.has(m.id), 'x', BUDGET.xp - sp.xp));

  const { stats: s } = heroStats(build());
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  put(0, 24, `Hp:${s.maxHp}  Atk:${s.atk}  Def:${s.def}  Spd:${s.spd}  Crit:${pct(s.crit)}  Dodge:${pct(s.dodge)}  Steal:${pct(s.lifesteal)}  Rest:${pct(s.restHeal)}`, 'w');
  put(0, 25, naming !== null ? `Name: ${naming}_   [enter] save  [esc] cancel` : `[a-t] buy/sell   [enter] descend   [n] name: ${store.name}`, naming !== null ? 'y' : 'd');
  flush();
}
function row(x: number, y: number, key: string, m: Mod, on: boolean, unit: string, left: number) {
  const afford = on || m.cost <= left;
  const cls = on ? 'sel' : afford ? '' : 'd';
  put(x, y, `${key}) ${on ? '*' : ' '} ${m.glyph} ${m.name.padEnd(18)} ${(m.cost + (unit === 'g' ? 'g' : 'xp')).padStart(4)}  ${m.desc}`.padEnd(W - 1), cls);
  hit.push({ y, act: () => toggle(unit === 'g' ? 'items' : 'skills', m) });
}
let hit: { y: number; act: () => void }[] = [];
function toggle(kind: 'items' | 'skills', m: Mod) {
  const set = sel[kind];
  if (set.has(m.id)) set.delete(m.id);
  else {
    const sp = spent();
    const left = kind === 'items' ? BUDGET.gold - sp.gold : BUDGET.xp - sp.xp;
    if (m.cost > left) return;
    set.add(m.id);
  }
  drawShop();
}

// ---------- battle ----------
interface Pop { i: number; text: string; c: string }
interface Frame { lunge?: number; flash?: number[]; pops?: Pop[]; banner?: [string, string]; dying?: number; heroDead?: boolean }
const HERO_X = 58, HERO_BASE = 13;
const SLOTS: [number, number][] = [[24, 9], [24, 14], [6, 9], [6, 14]];
const BOSS_SLOTS: [number, number][] = [[8, 13], [30, 14]];
let gone = new Set<number>();
let killCount = 0;

function foePos(res: RunResult, room: number, i: number): [number, number] {
  const foes = res.roomFoes[room - 1];
  return (foes[0].boss ? BOSS_SLOTS : SLOTS)[i];
}

function sprite(x: number, base: number, art: string[], c: string) {
  art.forEach((l, k) => { for (let j = 0; j < l.length; j++) if (l[j] !== ' ') put(x + j, base - art.length + 1 + k, l[j], c); });
}

function bar(v: number, max: number, n: number) {
  const f = Math.max(0, Math.round((v / max) * n));
  return '[' + '#'.repeat(f) + '-'.repeat(n - f) + ']';
}

function box(x: number, y: number, w: number, h: number, title: string) {
  put(x, y, '+' + '-'.repeat(w - 2) + '+', 'wall');
  for (let k = 1; k < h - 1; k++) { put(x, y + k, '|', 'wall'); put(x + w - 1, y + k, '|', 'wall'); }
  put(x, y + h - 1, '+' + '-'.repeat(w - 2) + '+', 'wall');
  put(x + 2, y, ` ${title} `, 'b');
}

function drawBattle(res: RunResult, ev: Ev, f: Frame, log: string[]) {
  clear();
  const foes = res.roomFoes[ev.room - 1];
  put(0, 0, ev.msg.slice(0, 62), 'w');
  put(W - 10, 0, `ROOM ${String(ev.room).padStart(3)}`, foes[0].boss ? 'boss' : 'y');
  // backdrop: brick wall + floor
  for (let y = 2; y <= 4; y++) put(0, y, (y % 2 ? '__|___|' : '_|___|_').repeat(12).slice(0, W), 'wall');
  put(0, 5, '~'.repeat(W), 'floor');
  for (let y = 15; y <= 16; y++) put(0, y, (y === 15 ? '. . ' : ' . .').repeat(20), 'floor');

  foes.forEach((fo, i) => {
    if (gone.has(i)) return;
    const [x, base] = foePos(res, ev.room, i);
    const dx = f.lunge === i ? 4 : 0;
    const c = f.dying === i ? 'd' : f.flash?.includes(i) ? 'flash' : fo.boss ? 'boss' : 'm';
    sprite(x + dx, base, fo.art, c);
  });
  const hx = HERO_X - (f.lunge === -1 ? 5 : 0);
  if (f.heroDead) sprite(HERO_X - 2, HERO_BASE, ['', '', '__/x_x'], 'r');
  else sprite(hx, HERO_BASE, HERO_ART, f.flash?.includes(-1) ? 'flash' : 'y');

  f.pops?.forEach(p => {
    if (p.i === -1) put(HERO_X + 1, HERO_BASE - HERO_ART.length, p.text, p.c);
    else {
      const [x, base] = foePos(res, ev.room, p.i);
      put(x + 1, base - foes[p.i].art.length, p.text, p.c);
    }
  });
  if (f.banner) put(Math.floor((W - f.banner[0].length) / 2) + 6, 7, f.banner[0], f.banner[1]);

  // panels
  box(0, 17, 38, 6, 'ENEMIES');
  foes.forEach((fo, i) => {
    const hp = ev.foes[i];
    put(2, 18 + i, `${fo.ch} ${fo.name.padEnd(12)} ${String(hp).padStart(3)}/${String(fo.maxHp).padEnd(3)} ${bar(hp, fo.maxHp, 8)}`, hp > 0 ? (fo.boss ? 'boss' : 'm') : 'd');
  });
  box(40, 17, 40, 6, store.name.slice(0, 16).toUpperCase());
  const low = ev.hp < ev.maxHp * 0.3;
  put(42, 18, `HP ${String(ev.hp).padStart(3)}/${ev.maxHp}  ${bar(ev.hp, ev.maxHp, 16)}`, low ? 'r' : 'g');
  const { stats: st } = heroStats(res.build);
  put(42, 19, `ATK ${st.atk}  DEF ${st.def}  SPD ${st.spd}  CRIT ${Math.round(st.crit * 100)}%`, 'w');
  put(42, 20, `Kills ${killCount}   Score ${(ev.room - 1) * 100 + killCount * 10}`, 'y');

  log.slice(-2).forEach((l, i) => put(0, 23 + i, l.slice(0, W), i === log.slice(-2).length - 1 ? 'w' : 'd'));
  put(0, 25, `[1-4] speed ${speed}x   [space] skip to result`, 'd');
  flush();
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, skip ? 0 : ms / speed));

async function play(res: RunResult) {
  const token = ++runToken;
  mode = 'run'; skip = false; killCount = 0;
  const log: string[] = [];
  const show = (ev: Ev, f: Frame = {}) => { if (token === runToken) drawBattle(res, ev, f, log); };
  for (const ev of res.events) {
    if (token !== runToken) return;
    if (ev.msg) log.push(ev.msg);
    switch (ev.kind) {
      case 'room':
        gone = new Set();
        show(ev, { banner: [`=== ROOM ${ev.room} ===`, res.roomFoes[ev.room - 1][0].boss ? 'boss' : 'y'] });
        await sleep(700);
        show(ev); await sleep(250);
        break;
      case 'hit': case 'crit': {
        const heroAtk = ev.actor === -1;
        const crit = ev.kind === 'crit';
        const pop: Pop = { i: ev.target, text: `-${ev.amt}${crit ? '!' : ''}`, c: crit ? 'y' : 'r' };
        show(ev, { lunge: ev.actor, flash: [ev.target], pops: [pop] }); await sleep(crit ? 380 : 260);
        show(ev, { pops: [pop] }); await sleep(heroAtk ? 120 : 160);
        break;
      }
      case 'spell': {
        const idx = ev.foes.map((_, i) => i).filter(i => !gone.has(i));
        show(ev, { lunge: -1, flash: idx, pops: idx.map(i => ({ i, text: `*-${ev.amt}*`, c: 'c' })) }); await sleep(450);
        break;
      }
      case 'miss': case 'block':
        show(ev, { lunge: ev.actor, pops: [{ i: -1, text: ev.kind, c: 'c' }] }); await sleep(260);
        show(ev); await sleep(100);
        break;
      case 'heal':
        if (!ev.msg) { show(ev); break; }
        show(ev, { pops: [{ i: -1, text: `+${ev.amt}`, c: 'g' }] }); await sleep(350);
        break;
      case 'revive':
        show(ev, { banner: ['*** REVIVED ***', 'y'], pops: [{ i: -1, text: `+${ev.amt}`, c: 'g' }] }); await sleep(700);
        break;
      case 'kill':
        killCount++;
        show(ev, { dying: ev.target }); await sleep(220);
        gone.add(ev.target);
        show(ev); await sleep(120);
        break;
      case 'clear':
        show(ev, { banner: ['~ VICTORY ~', 'g'] }); await sleep(650);
        break;
      case 'death':
        show(ev, { heroDead: true, banner: ['YOU DIED', 'r'] }); await sleep(1400);
        break;
    }
  }
  if (token === runToken) drawDead(res);
}

// ---------- tombstone ----------
let lastRes: RunResult | null = null;
function drawDead(res: RunResult) {
  mode = 'dead'; lastRes = res;
  clear();
  const nm = store.name.slice(0, 16);
  const stone = [
    '                __________',
    '               /          \\',
    '              /    REST    \\',
    '             /      IN      \\',
    '            /     PEACE      \\',
    '           /                  \\',
    `           |${center(nm, 18)}|`,
    `           |${center(res.score + ' pts', 18)}|`,
    `           |${center('killed by ' + (/^[aeiou]/.test(res.killer) ? 'an' : 'a'), 18)}|`,
    `           |${center(res.killer, 18)}|`,
    `           |${center('in room ' + (res.rooms + 1), 18)}|`,
    `           |${center(DATE, 18)}|`,
    '          *|     *  *  *      | *',
    '  ________)/\\\\_//(\\/(/\\)/\\//\\/|_)_______',
  ];
  stone.forEach((l, i) => put(0, 1 + i, l, i < 12 ? 'w' : 'g'));

  const board = store.board().filter(e => e.ranked).concat(store.board().filter(e => !e.ranked));
  put(46, 1, `TODAY'S RUNS (local)`, 'b');
  const top = [...board].sort((a, b) => b.score - a.score).slice(0, 12);
  top.forEach((e, i) => put(46, 3 + i, `${String(i + 1).padStart(2)}. ${e.name.slice(0, 10).padEnd(10)} ${String(e.score).padStart(5)}${e.ranked ? '' : ' p'}`, e.at === lastAt ? 'y' : 'w'));
  put(46, 16, `p = practice run`, 'd');

  const names = [...res.build.items.map(i => ITEMS.find(m => m.id === i)!.name), ...res.build.skills.map(i => SKILLS.find(m => m.id === i)!.name)];
  put(0, 17, `Build: ${names.join(', ') || 'bare hands'}`.slice(0, W), 'd');
  put(0, 18, `Rooms cleared: ${res.rooms}   Kills: ${res.kills}   Score: ${res.score}`, 'y');
  put(0, 25, `[r] new build (practice)   [s] copy result   [w] watch again`, 'd');
  flush();
}
let lastAt = 0;
const center = (s: string, n: number) => { s = s.slice(0, n); const l = Math.floor((n - s.length) / 2); return ' '.repeat(l) + s + ' '.repeat(n - s.length - l); };

function shareText(res: RunResult) {
  const glyphs = [...res.build.items.map(i => ITEMS.find(m => m.id === i)!.glyph), ...res.build.skills.map(() => '+')].join('');
  const bar = '#'.repeat(Math.min(res.rooms, 30));
  return `dunge.io ${DATE}\nRoom ${res.rooms + 1} | ${res.score} pts | slain by ${res.killer}\n@${bar}\n${glyphs}`;
}

function copyShare() {
  if (!lastRes) return;
  const done = (ok: boolean) => { put(0, 21, ok ? 'Copied to clipboard.'.padEnd(40) : 'Clipboard blocked. Result below:'.padEnd(40), 'g'); if (!ok) shareText(lastRes!).split('\n').forEach((l, i) => put(46, 18 + i, l.slice(0, 34), 'w')); flush(); };
  try { navigator.clipboard.writeText(shareText(lastRes)).then(() => done(true), () => done(false)); } catch { done(false); }
}

function descend() {
  const b = build();
  const res = simulate(DATE, b);
  const ranked = !store.board().some(e => e.ranked);
  lastAt = Date.now();
  store.save({ name: store.name, score: res.score, rooms: res.rooms, killer: res.killer, build: b, ranked, at: lastAt });
  play(res);
}

// ---------- input ----------
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey) return;
  const k = e.key;
  if (mode === 'shop' && naming !== null) {
    if (k === 'Enter') { if (naming.trim()) store.name = naming.trim(); naming = null; }
    else if (k === 'Escape') naming = null;
    else if (k === 'Backspace') naming = naming.slice(0, -1);
    else if (k.length === 1 && naming.length < 16) naming += k;
    e.preventDefault(); drawShop(); return;
  }
  if (mode === 'shop') {
    const ii = KEYS_I.indexOf(k), si = KEYS_S.indexOf(k);
    if (ii >= 0 && shop.items[ii]) toggle('items', shop.items[ii]);
    else if (si >= 0 && shop.skills[si]) toggle('skills', shop.skills[si]);
    else if (k === 'Enter') descend();
    else if (k === 'n') { naming = ''; drawShop(); }
  } else if (mode === 'run') {
    if (k >= '1' && k <= '4') speed = [1, 2, 4, 8][+k - 1];
    if (k === ' ') { skip = true; e.preventDefault(); }
  } else if (mode === 'dead') {
    if (k === 'r') { mode = 'shop'; drawShop(); }
    if (k === 'w' && lastRes) play(lastRes);
    if (k === 's' && lastRes) copyShare();
  }
});

screen.addEventListener('click', e => {
  const rect = screen.getBoundingClientRect();
  const y = Math.floor(((e.clientY - rect.top) / rect.height) * H);
  if (mode === 'shop') {
    const h = hit.find(h => h.y === y);
    if (h) h.act();
    else if (y === 25) descend();
  } else if (mode === 'run') skip = true;
  else if (mode === 'dead' && y === 25) { const x = ((e.clientX - rect.left) / rect.width) * W; if (x < 28) { mode = 'shop'; drawShop(); } else if (x < 48) copyShare(); else if (lastRes) play(lastRes); }
});

drawShop();
