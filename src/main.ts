import { ABILITY_DESC, DAILY_ROOMS, HERO_ART, HERO_NAMES, ITEMS, SCORE, Mod, every, purse, skipBonus } from './data';
import {
  newRun, buy, sell, fight, choose, lootFor, finalScore, replay, heroStats, hpOf, mpOf, roomFoes, modById,
  Run, Ev, Foe, Choice, Build,
} from './sim';
import { hashStr, utcDate } from './rng';
import { itemSprite, skillSprite, coinSprite, starSprite, heroSprite } from './sprites';

const W = 80, H = 26;
const screen = document.getElementById('screen') as HTMLPreElement;
const ui = document.getElementById('ui') as HTMLDivElement;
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
let infinite = false;
let hover = '';
let cursor = 0;
let speed = 1, skip = false, token = 0;
let lastAt = 0;
let lastFinal = finalScore(run);
let watching: Entry | null = null;
let view = { run, name };
const shopMods = () => [...run.day.shop.items, ...run.day.shop.skills];
const isItem = (m: Mod) => ITEMS.includes(m);
const pct = (v: number) => `${Math.round(v * 100)}%`;
const nth = (rating: number) => { const n = every(rating); return n ? `every ${n}${n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}` : '—'; };
const h = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c]);
const spriteOf = (m: Mod) => (isItem(m) ? itemSprite(m.id) : skillSprite(m.id));
const img = (src: string, cls = 'px') => `<img class="${cls}" src="${src}" alt="">`;

function render() {
  const pre = mode === 'battle';
  screen.style.display = pre ? '' : 'none';
  ui.style.display = pre ? 'none' : '';
  if (pre) return;
  ui.innerHTML = ({ title: htmlTitle, shop: htmlShop, choice: htmlChoice, victory: htmlVictory, end: htmlEnd } as Record<string, () => string>)[mode]();
  ui.dataset.mode = mode;
  if (mode === 'title') { const n = document.getElementById('name') as HTMLInputElement; n.value = name; }
  if (mode === 'shop') showDetail(hover || shopMods()[cursor].id);
}

function statGrid(s: ReturnType<typeof heroStats>['stats']) {
  const cells: [string, string, string][] = [
    ['HP', `${s.maxHp}`, 'hp'], ['MP', `${s.maxMp}`, 'mp'], ['ATK', `${s.atk}`, ''], ['DEF', `${s.def}`, ''],
    ['MAG', `${s.mag}`, 'mag'], ['RES', `${s.res}`, ''], ['SPD', `${s.spd}`, ''], ['CRIT', nth(s.crit), ''], ['EVADE', nth(s.evade), ''],
  ];
  return `<div class="stats">${cells.map(([k, v, c]) => `<div class="stat ${c}"><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
}
function extras(s: ReturnType<typeof heroStats>['stats'], r: Run) {
  return [
    s.double && `double ${nth(s.double)}`, s.mpRegen && `+${s.mpRegen} MP/turn`, s.lifesteal && `lifesteal ${pct(s.lifesteal)}`,
    s.thorns && `thorns ${pct(s.thorns)}`, s.regen && `+${s.regen} HP/turn`, s.splash && `splash ${pct(s.splash)}`,
    s.opener && `volley ${s.opener}`, s.execute && `execute <${pct(s.execute)}`, s.rage && `rage +${pct(s.rage)}`,
    s.critMult > 2 && `crit x${s.critMult}`,
    s.potions - r.potionsUsed > 0 && `${s.potions - r.potionsUsed} potion${s.potions - r.potionsUsed > 1 ? 's' : ''}`,
    s.revives - r.revivesUsed > 0 && `${s.revives - r.revivesUsed} revive`, `rest ${pct(s.restHeal)}`,
  ].filter(Boolean).map(t => `<span class="chip">${t}</span>`).join('');
}
const meter = (label: string, v: number, max: number, cls: string) =>
  `<div class="meter ${cls}"><span>${label}</span><div class="bar"><i style="width:${Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100))}%"></i></div><b>${v}/${max}</b></div>`;

// ---------- title ----------
function htmlTitle() {
  const d = run.day, boss = d.boss;
  const ranked = !store.board().some(e => e.ranked);
  const top = boardEntries()[0];
  return `
  <section class="hero-band">
    <h1>Today's dive</h1>
    <p class="lede">${DAILY_ROOMS} rooms. One boss. Same dungeon for everyone. Unspent gold and xp count toward your score.</p>
  </section>
  <section class="cols">
    <div class="card">
      <h2>Your hero</h2>
      <div class="hero-row">${img(heroSprite(), 'px big')}
        <label class="field"><span>Name</span><input id="name" maxlength="16" autocomplete="off" spellcheck="false"></label>
      </div>
      ${statGrid(d.base)}
    </div>
    <div class="card boss">
      <h2>Room ${DAILY_ROOMS} boss</h2>
      <div class="boss-row"><pre class="ascii">${h(mirror(boss.art).join('\n'))}</pre>
        <div><div class="boss-name">${h(d.bossName)}</div><div class="mute">the ${h(boss.name)}</div>
        <ul class="abil">${boss.abil.map(a => `<li>${h(ABILITY_DESC[a])}</li>`).join('')}</ul></div>
      </div>
    </div>
  </section>
  <section class="cta">
    <div class="purse">${img(coinSprite(), 'px sm')}<b>${run.gold}</b> gold <span class="sep"></span> ${img(starSprite(), 'px sm')}<b>${run.xp}</b> xp</div>
    <button class="primary" data-act="start">Enter the dungeon</button>
    <div class="mute small">${ranked ? 'Your first run today is ranked.' : 'Ranked run used today. This one is practice.'}${top ? ` Today's best: <b>${top.score.toLocaleString()}</b> by ${h(top.name)}.` : ''}</div>
  </section>`;
}
function startRun() {
  const n = document.getElementById('name') as HTMLInputElement | null;
  if (n) name = n.value;
  name = name.trim().slice(0, 16) || store.name; store.name = name;
  run = newRun(DATE); view = { run, name }; infinite = false; cursor = 0; hover = '';
  mode = 'shop'; render();
}

// ---------- shop ----------
function owned(m: Mod) { return (isItem(m) ? run.owned.items : run.owned.skills).includes(m.id); }
function boughtNow(m: Mod) { const st = run.stages[run.room]; return (isItem(m) ? st.items : st.skills).includes(m.id); }
const price = (m: Mod) => run.day.price[m.id];
function afford(m: Mod) { return (isItem(m) ? run.gold : run.xp) >= price(m); }
function toggleMod(m: Mod) { if (owned(m)) sell(run, m.id); else buy(run, m.id); render(); }

function tile(m: Mod, i: number) {
  const own = owned(m), ok = afford(m);
  const cls = ['tile', own ? 'own' : ok ? '' : 'poor', cursor === i ? 'cursor' : ''].join(' ');
  return `<button class="${cls}" data-act="buy:${m.id}" data-hover="${m.id}" data-i="${i}">${img(spriteOf(m))}
    <span class="price ${isItem(m) ? 'g' : 'x'}">${own ? '✓' : price(m)}</span></button>`;
}
function htmlShop() {
  const next = run.room + 1;
  const { stats: s } = heroStats(run.day, run.owned);
  const nf = roomFoes(run.day, next);
  const boss = next % DAILY_ROOMS === 0;
  return `
  <section class="bar-top">
    <div class="who">${img(heroSprite(), 'px sm')}<b>${h(name)}</b></div>
    ${meter('HP', hpOf(run), s.maxHp, 'hp')}${meter('MP', mpOf(run), s.maxMp, 'mp')}
    <div class="score">score <b>${finalScore(run).total.toLocaleString()}</b></div>
  </section>
  <section class="card">
    <div class="row-head"><h2>Items</h2><div class="purse">${img(coinSprite(), 'px sm')}<b>${run.gold}</b> gold</div></div>
    <div class="tiles">${run.day.shop.items.map((m, i) => tile(m, i)).join('')}</div>
    <div class="row-head"><h2>Skills</h2><div class="purse">${img(starSprite(), 'px sm')}<b>${run.xp}</b> xp</div></div>
    <div class="tiles">${run.day.shop.skills.map((m, i) => tile(m, i + 10)).join('')}</div>
    <div id="detail" class="detail"></div>
  </section>
  <section class="cols">
    <div class="card"><h2>Build</h2>${statGrid(s)}<div class="chips">${extras(s, run)}</div></div>
    <div class="card next ${boss ? 'boss' : ''}">
      <h2>${next > DAILY_ROOMS ? `Room ${next} (infinite)` : `Room ${next} of ${DAILY_ROOMS}`}</h2>
      <ul class="foes">${nf.map(f => `<li><b>${h(f.boss ? f.name : f.name)}</b><span>${f.hp} hp · ${f.atk} atk · ${f.def} def${f.mag ? ` · ${f.mag} mag` : ''}${f.abil.length ? ` · ${f.abil.map(a => ABILITY_DESC[a]).join(', ')}` : ''}</span></li>`).join('')}</ul>
      <button class="primary" data-act="fight">${boss ? `Fight ${h(run.day.bossName)}` : `Fight room ${next}`}</button>
    </div>
  </section>`;
}
function showDetail(id: string) {
  const el = document.getElementById('detail'); if (!el) return;
  const m = shopMods().find(x => x.id === id); if (!m) return;
  const pc = price(m), dv = Math.round((pc / m.cost - 1) * 100), item = isItem(m);
  const worth = pc * (item ? SCORE.gold : SCORE.xp);
  const status = owned(m) ? (boughtNow(m) ? 'Owned. Click again to sell it back.' : 'Owned.')
    : afford(m) ? `Click to buy. Keeping the ${item ? 'gold' : 'xp'} instead is worth ${worth.toLocaleString()} points.` : `Not enough ${item ? 'gold' : 'xp'}.`;
  el.innerHTML = `${img(spriteOf(m), 'px big')}<div><div class="d-name">${h(m.name)} <span class="tag">${item ? 'item' : 'skill'}</span></div>
    <div class="d-desc">${h(m.desc)}</div><div class="mute small">${h(status)}</div></div>
    <div class="d-price"><b class="${item ? 'g' : 'x'}">${pc} ${item ? 'gold' : 'xp'}</b>
    <span class="${dv > 0 ? 'up' : dv < 0 ? 'down' : 'mute'}">${dv === 0 ? 'standard price' : `${dv > 0 ? '+' : ''}${dv}% today`}</span></div>`;
}

// ---------- reward choice ----------
const CHOICES: Choice[] = ['loot', 'purse', 'skip'];
function htmlChoice() {
  const n = run.room, loot = lootFor(run), p = purse(n);
  const card = (c: Choice, i: number, pic: string, title: string, body: string, note: string) =>
    `<button class="choice ${cursor === i ? 'cursor' : ''}" data-act="choose:${c}"><span class="key">${i + 1}</span>${pic}<h3>${title}</h3><p>${body}</p><small>${note}</small></button>`;
  return `
  <section class="hero-band"><h1>Room ${n} cleared</h1><p class="lede">Pick one reward. The shop opens after.</p></section>
  <section class="choices">
    ${card('loot', 0, img(itemSprite(loot.id), 'px big'), h(loot.name), h(loot.desc), `free · usually ${loot.cost} gold`)}
    ${card('purse', 1, img(coinSprite(), 'px big'), `+${p.gold} gold, +${p.xp} xp`, 'Spend it in the shop, or keep it.', `${(p.gold * SCORE.gold + p.xp * SCORE.xp).toLocaleString()} pts if unspent`)}
    ${card('skip', 2, img(starSprite(), 'px big'), `+${skipBonus(n).toLocaleString()} score`, 'Take nothing and bank the points.', 'best for lean builds')}
  </section>
  <p class="mute small center">HP ${hpOf(run)} · MP ${mpOf(run)} · ${run.gold} gold · ${run.xp} xp · score ${finalScore(run).total.toLocaleString()}</p>`;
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
  mode = 'battle'; hover = ''; view = { run, name }; render(); window.scrollTo(0, 0);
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
  watching = e; mode = 'battle'; render(); window.scrollTo(0, 0);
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
function htmlVictory() {
  return `
  <section class="hero-band win"><h1>${h(run.day.bossName)} is slain</h1>
  <p class="lede">${h(name)} conquered today's dungeon. Score so far: <b>${finalScore(run).total.toLocaleString()}</b></p></section>
  <section class="card center">
    <p>Finish now to bank your score, or push on into infinite mode. Rooms keep getting harder and the shop stays open.
    Death ends the run, but cleared rooms still count. Leftover HP only counts if you survive.</p>
    <div class="btns"><button class="primary" data-act="inf">Continue: infinite mode</button><button data-act="fin">Finish run</button></div>
  </section>`;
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

function htmlEnd() {
  const p = run.pts, f = lastFinal;
  const rows: [string, number][] = [
    ['Rooms', p.rooms], ['Bosses', p.boss], ['Kills', p.kills], ['Damage', p.damage], ['Pace', p.pace],
    ['Vitality', p.vitality], ['Skipped rewards', p.skips], ['Gold left', f.gold], ['XP left', f.xp], ['HP left', f.hp], ['MP left', f.mp],
  ];
  const board = boardEntries();
  const top = board[0];
  const build = [...run.owned.items, ...run.owned.skills].map(id => modById(id));
  return `
  <section class="hero-band ${run.dead ? 'lose' : 'win'}">
    <h1>${run.dead ? `Slain by ${h(run.killer)}` : `${h(name)} retired victorious`}</h1>
    <p class="lede">${run.dead ? `Fell in room ${run.room + 1}.` : `Cleared ${run.room} rooms.`} Final score <b>${f.total.toLocaleString()}</b></p>
  </section>
  <section class="cols">
    <div class="card"><h2>Score</h2>
      <table class="score-table">${rows.map(([k, v]) => `<tr class="${v ? '' : 'zero'}"><td>${k}</td><td>${v.toLocaleString()}</td></tr>`).join('')}
      <tr class="total"><td>Total</td><td>${f.total.toLocaleString()}</td></tr></table>
      <h3>Build</h3><div class="build">${build.length ? build.map(m => `<span title="${h(m.name)}">${img(spriteOf(m))}</span>`).join('') : '<span class="mute">bare hands</span>'}</div>
    </div>
    <div class="card"><h2>${sharedState === 'ok' ? "Today's board" : "Today's runs (this browser)"}${sharedState === 'loading' ? ' <span class="mute small">loading…</span>' : ''}</h2>
      <ol class="board">${board.slice(0, 12).map(e => `<li class="${e.at === lastAt ? 'me' : ''}"><span>${h(e.name)}</span><span class="mute">${e.dead ? `room ${e.rooms + 1}` : `${e.rooms} rooms ✓`}${e.ranked === false ? ' · practice' : ''}</span><b>${e.score.toLocaleString()}</b></li>`).join('')}</ol>
      ${top ? `<button class="primary" data-act="watch">Watch top run (${h(top.name)})</button>` : ''}
    </div>
  </section>
  <section class="btns center"><button data-act="new">New run</button><button data-act="copy">Copy result</button><span id="copied" class="mute small"></span></section>`;
}
function shareText() {
  const path = Array.from({ length: Math.max(run.room + (run.dead ? 1 : 0), DAILY_ROOMS) }, (_, i) =>
    i < run.room ? (i + 1) % DAILY_ROOMS === 0 ? '👑' : run.choices[i] === 'loot' ? '🗡️' : run.choices[i] === 'purse' ? '🪙' : '⭐' : i === run.room && run.dead ? '💀' : '⬛').join('');
  return `dunge.io ${DATE}\n${lastFinal.total.toLocaleString()} pts · ${run.room} rooms\n${path}`;
}
function copyShare() {
  const out = document.getElementById('copied');
  const done = (ok: boolean) => { if (out) out.textContent = ok ? 'Copied.' : shareText(); };
  try { navigator.clipboard.writeText(shareText()).then(() => done(true), () => done(false)); } catch { done(false); }
}

// ---------- input ----------
function act(a: string) {
  const [k, v] = a.split(':');
  if (k === 'start') startRun();
  else if (k === 'buy') { const m = shopMods().find(x => x.id === v); if (m) { cursor = shopMods().indexOf(m); toggleMod(m); } }
  else if (k === 'fight') playRoom();
  else if (k === 'choose') pick(v as Choice);
  else if (k === 'inf') { infinite = true; mode = 'shop'; cursor = 0; render(); }
  else if (k === 'fin') finish();
  else if (k === 'new') { mode = 'title'; render(); }
  else if (k === 'copy') copyShare();
  else if (k === 'watch') { const top = boardEntries()[0]; if (top) watch(top); }
}
ui.addEventListener('click', e => {
  const t = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
  if (t) act(t.dataset.act!);
});
ui.addEventListener('mouseover', e => {
  const t = (e.target as HTMLElement).closest('[data-hover]') as HTMLElement | null;
  if (t && mode === 'shop' && t.dataset.hover !== hover) { hover = t.dataset.hover!; showDetail(hover); }
});
ui.addEventListener('input', e => { if ((e.target as HTMLElement).id === 'name') name = (e.target as HTMLInputElement).value; });

document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  const tag = (e.target as HTMLElement).tagName;
  if (mode === 'title') { if (k === 'Enter' && tag !== 'BUTTON') startRun(); return; }
  if (tag === 'INPUT' || (tag === 'BUTTON' && (k === 'Enter' || k === ' '))) return; // let the focused button click itself
  if (mode === 'shop') {
    const n = shopMods().length;
    if (k === 'ArrowRight') cursor = (cursor + 1) % n;
    else if (k === 'ArrowLeft') cursor = (cursor + n - 1) % n;
    else if (k === 'ArrowDown' || k === 'ArrowUp') cursor = (cursor + 10) % n;
    else if (k === 'Enter' || k === ' ') { toggleMod(shopMods()[cursor]); e.preventDefault(); return; }
    else if (k === 'f') { playRoom(); return; }
    else return;
    e.preventDefault(); hover = ''; render();
  } else if (mode === 'choice') {
    if (k >= '1' && k <= '3') pick(CHOICES[+k - 1]);
    else if (k === 'ArrowRight') { cursor = (cursor + 1) % 3; render(); }
    else if (k === 'ArrowLeft') { cursor = (cursor + 2) % 3; render(); }
    else if (k === 'Enter') pick(CHOICES[cursor]);
  } else if (mode === 'battle') {
    if (k >= '1' && k <= '4') speed = [1, 2, 4, 8][+k - 1];
    if (k === ' ') { skip = true; e.preventDefault(); }
    if (k === 'Escape' && watching) stopWatching();
  } else if (mode === 'victory') {
    if (k === 'c') act('inf');
    if (k === 'f') finish();
  }
});
screen.addEventListener('click', () => { if (mode === 'battle') skip = true; });

document.getElementById('date')!.textContent = DATE;
render();
setTimeout(connect, 0);
