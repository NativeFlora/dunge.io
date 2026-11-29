// Small pixel folk in 3/4 view, facing right. Proportions are roughly 1:3.5 head to body.
// Everything is drawn on a 16x20 grid (figure in the middle 12 columns) inside a 24x24 canvas.
// Materials: lowercase = base, UPPERCASE = shadow, highlight letters map to a base (see HI).
// The outer silhouette of every layer gets one near-black outline; inner edges use shadow tones.
export type Pal = Record<string, string>;
export type Gender = 'm' | 'f';
const SIZE = 24, GW = 16, GH = 20, OX = 4, OY = 2;
const HI: Record<string, string> = { i: 'h', o: 'c', v: 'm', u: 'w', y: 'g', z: 'x', j: 't', r: 'p', f: 's' };

// Grids are written 12 wide and padded by two columns each side.
const P = (rows: string[], top = 0) => [...Array(top).fill(''), ...rows.map(r => '..' + r)];

// ---------- face (rows 3-8) ----------
const FACE_M = ['....ssss....', '...ssssss...', '...ssesses..', '...sssssss..', '....sssS....', '.....sS.....'];
const FACE_F = ['....ssss....', '...ssssss...', '...ssesses..', '...ssssks...', '....sssS....', '.....sS.....'];
const FACE_SKULL = ['....ssss....', '...ssssss...', '...ssqssqs..', '...sssSsss..', '....sSsS....', '.....sS.....'];

// ---------- hair (rows 0-8 + rows behind the shoulders) ----------
const HAIR: Record<string, { front: string[]; back?: string[] }> = {
  short: { front: ['', '', '....hhhh....', '...hihhhhh..', '...hhhhhhh..', '...hh.......', '...h........'] },
  long: { front: ['', '', '....hhhh....', '...hihhhhh..', '..hhhhhhhh..', '..hhh.......', '..hhh.......', '..hhh.......', '..hhh.......'],
    back: P(['..hhh.......', '..hhh.......', '...hh.......'], 9) },
  pony: { front: ['', '', '....hhhh....', '..hhihhhhh..', '.hhhhhhhhh..', '.hhh........', '.hh.........', '.hh.........', '..h.........'] },
  spiky: { front: ['', '...h.h.h....', '...hhhhhh...', '..hhihhhhh..', '...hhhhhhh..', '...hh.......', '...h........'] },
  wild: { front: ['', '..h.h.h.h...', '..hhhhhhhh..', '..hihhhhhhh.', '..hhhhhhhh..', '..hhh.......', '..hhh.......', '..hh........', '..h.........'] },
  bald: { front: [] },
  topknot: { front: ['', '....hh......', '....hh......', '...hihhhhh..', '...hhhhhhh..', '...hh.......', '...h........'] },
};

// ---------- hats and headgear (overlays on rows 0-8) ----------
const HATS: Record<string, string[]> = {
  helm: ['', '', '....mmmm....', '...mvmmmmm..', '...mmmmmmmM.', '...mm.......', '...mm.......'],
  plume: ['...jj.......', '...tjj......', '...tmmmm....', '...mvmmmmm..', '...mmmmmmmM.', '...mm.......', '...mm.......'],
  horned: ['', '..a......a..', '..aammmmaa..', '...mvmmmmm..', '...mmmmmmmM.', '...mm.......', '...mm.......'],
  hood: ['', '', '....tttt....', '...tjttttt..', '..tttttttt..', '..ttt.......', '..ttt.......', '..tttt......', '...tttt.....'],
  wizard: ['...tt.......', '....tt......', '...tjtt.....', '..gggggg....', 'tttttttttt..'],
  witch: ['.tt.........', '..ttt.......', '...tjtt.....', '..tttttt....', 'tttttttttt..'],
  cap: ['', '', '...ttttt....', '..tjjtttt...', '..TTTTTTTt..'],
  tricorn: ['', '', '..t.tttt.t..', '..ttjjtttt..', '.tttttttttt.', '.gggggggggg.'],
  turban: ['', '....ttt.....', '...tjjtt....', '...tttttgt..', '...tttttgyg.'],
  crown: ['', '...g.g.g....', '...gyggg....'],
  antlers: ['.w.w...w.w..', '..ww...ww...', '...ww.ww....'],
  ears: ['', '', '', '', '.s..........', '.ss.........'],
  halo: ['..gyyyyg....'],
  goggles: ['', '', '', '', '...gggqgq...'],
  horns2: ['', '.a.......a..', '.aa.....aa..'],
  bandana: ['', '', '', '...tttttt...', '.ttjtttttt..', 't...........'],
  jester: ['.t.....g....', '.tt...gg....', '..tttggg....', '...ttggg....', '...TTGGGG...'],
  feather: ['..p.........', '..pr........', '...rtttt....', '..ttjjttt...', '.ttttttttt..'],
  beak: ['', '', '...tttt.....', '..ttjjttt...', 'tttttttttt..', '...mmqmq....', '...mmmmmmmm.', '....mmmMM...', '.....mM.....'],
};
const HAT_HIDES_HAIR = new Set(['helm', 'plume', 'horned', 'hood', 'beak']);
const BEARD = ['', '', '', '', '', '', '...hhhhhhh..', '....hhhhh...', '.....hhh....'];

// ---------- bodies (rows 9-19) ----------
const BODY_M: Record<string, string[]> = {
  tunic: ['...cccccc...', '..cccccccc..', '..cCccccCc..', '..sCccccCs..', '..snnnnnns..', '..sllllllS..', '...ll..ll...', '...ll..ll...', '...ll..ll...', '...bb..bb...', '...bbb.bbb..'],
  armor: ['..mmmmmmmm..', '..mmmmmmmm..', '..mMmmmmMm..', '..mMmmmmMm..', '..mnnnnnnm..', '..smmmmmmS..', '...ll..ll...', '...ll..ll...', '...mm..mm...', '...bb..bb...', '...bbb.bbb..'],
  robe: ['...cccccc...', '..cccccccc..', '..cCccccCc..', '..cCccccCc..', '..cnnnnnnc..', '..sccccccS..', '...cccccc...', '...cccccc...', '..cccccccc..', '..cccccccc..', '..cccccccc..'],
  sash: ['...jccccc...', '..ccjccccc..', '..cCcjccCc..', '..sCccjcCs..', '..snnnnnjs..', '..sllllllS..', '...ll..ll...', '...ll..ll...', '...ll..ll...', '...bb..bb...', '...bbb.bbb..'],
  rags: ['...ccc.cc...', '..cccccc....', '..cCcccc.c..', '..s.ccccCs..', '..sc.ccc.s..', '..ssss.ssS..', '...ss..ss...', '...ss..ss...', '...ss..ss...', '...ss..ss...', '...sss.sss..'],
  ghost: ['...cccccc...', '..cccccccc..', '..cCccccCc..', '..cCccccCc..', '..cccccccc..', '..cccccccc..', '...cccccc...', '...cccccc...', '....cccc....', '....c..c....', '...c....c...'],
  bones: ['.....ss.....', '..s.ssss.s..', '..s.s..s.s..', '..s.ssss.s..', '.....ss.....', '..s.ssss.s..', '...s....s...', '...s....s...', '...s....s...', '...s....s...', '...ss...ss..'],
};
const BODY_F: Record<string, string[]> = {
  tunic: ['....cccc....', '...cccccc...', '...cCccCc...', '...sCccCs...', '...snnnns...', '...sccccS...', '...cccccc...', '..cccccccc..', '....ss.ss...', '....ss.ss...', '....bb.bbb..'],
  armor: ['...mmmmmm...', '...mmmmmm...', '...mMmmMm...', '...mMmmMm...', '...mnnnnm...', '...smmmmS...', '...mmmmmm...', '..mmmmmmmm..', '....ll.ll...', '....mm.mm...', '....bb.bbb..'],
  robe: ['....cccc....', '...cccccc...', '...cCccCc...', '...cCccCc...', '...cnnnnc...', '...sccccS...', '...cccccc...', '...cccccc...', '..cccccccc..', '..cccccccc..', '..cccccccc..'],
  sash: ['....jccc....', '...ccjccc...', '...cCcjCc...', '...sCccjs...', '...snnnnj...', '...sccccS...', '...cccccc...', '..cccccccc..', '....ss.ss...', '....ss.ss...', '....bb.bbb..'],
  rags: ['....ccc.....', '...cccccc...', '...c.ccCc...', '...sCcc.s...', '...sc.ccs...', '...scc.cS...', '...cc.ccc...', '..c.cc.c.c..', '....ss.ss...', '....ss.ss...', '....ss.sss..'],
  ghost: BODY_M.ghost,
  bones: BODY_M.bones,
};
// where the weapon hand is (grid coordinates)
const HAND: Record<Gender, [number, number]> = { m: [11, 14], f: [10, 14] };

// ---------- behind the body ----------
const BACKS: Record<string, string[]> = {
  cape: P(['..pp........', '.ppp........', '.ppp........', '.ppp........', '.ppp........', '.ppp........', '.ppp........', '..pp........', '..pp........'], 9),
  wings: P(['qq..........', 'qqq.........', 'qqqq........', '.qqqq.......', '.qqqq.......', '..qqq.......', '..qq........', '...q........'], 6),
};
// worn in front, on the far arm
const OVER: Record<string, string[]> = {
  shield: P(['mmmm........', 'mjjjm.......', 'mjyjm.......', 'mjjjm.......', '.mjm........', '..m.........'], 12),
};

// ---------- weapons: '@' marks the grip, placed on the near hand ----------
export const FRONT: Record<string, string[]> = {
  none: [],
  sword: ['.z.', '.zX', '.zX', '.zX', '.zX', '.zX', 'gyg', '.@.', '.g.'],
  greatsword: ['.zz.', '.zxX', '.zxX', '.zxX', '.zxX', '.zxX', '.zxX', '.zxX', 'gyyg', '.@..', '.w..'],
  dagger: ['.z', 'zX', 'gy', '@.'],
  axe: ['.zxx', '.wxX', '.wX.', '.w..', '.w..', '.@..', '.w..', '.W..'],
  staff: ['.y.', 'yqy', '.y.', '.w.', '.w.', '.w.', '.w.', '.@.', '.w.', '.w.', '.w.', '.w.', '.W.'],
  spear: ['.z.', 'zxX', '.g.', '.w.', '.w.', '.w.', '.w.', '.@.', '.w.', '.w.', '.w.', '.W.'],
  bow: ['.u..', 'u.E.', 'w..E', 'w..E', '@..E', 'w..E', 'w..E', 'u.E.', '.u..'],
  wand: ['.q.', 'qQq', '.y.', '.w.', '.@.'],
  book: ['tjjt', '@zzT', 'TTTT'],
  mace: ['vmv', 'mmM', '.w.', '.w.', '.@.', '.w.'],
  hammer: ['vmmM', 'mmmM', '.w..', '.w..', '.w..', '.@..', '.w..'],
  scythe: ['zxxxw', 'x...w', '....w', '....w', '....w', '....@', '....w', '....w', '....W'],
  flask: ['.@.', '.v.', 'qqQ', 'qqQ', '.Q.'],
  lute: ['u...', '.w..', '..ww', '.wyw', '@wW.'],
  cutlass: ['..z', '.zX', 'zX.', 'zX.', 'gy.', '@..'],
  katana: ['...z', '..zX', '..zX', '.zX.', '.zX.', 'gg..', '@...'],
  claws: ['x.x', '@xx'],
  totem: ['jjj', 'jyj', 'TjT', '.w.', '.w.', '.w.', '.@.', '.w.', '.w.', '.w.', '.W.'],
  coin: ['yg', '@G'],
  fist: [],
  lantern: ['.@.', '.u.', 'mvm', 'qyq', 'qqQ', '.M.'],
};

export interface FolkSpec { g: Gender; hair?: string; hat?: string; body?: string; back?: string[]; weapon: string; beard?: boolean; face?: 'skull'; pal: Pal }

const DEF: Pal = {
  a: '#ece0c4',
  h: '#7a4a2a', s: '#f2c49a', e: '#2a1a1a', k: '#e8907e', c: '#8a7a6a', n: '#6a4a2a', l: '#4a3e46', b: '#5a3a28',
  m: '#b8bcc4', x: '#e4ecf0', w: '#a8743a', g: '#f0c050', t: '#a84a3a', q: '#7ad0f0', p: '#8a2a3a', j: '#a84a3a',
};

// ---------- colour ramps: shadows lean cool/purple, highlights warm ----------
const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function mixTo(c: string, t: [number, number, number], f: number) { const [r, g, b] = hex(c); return toHex(r + (t[0] - r) * f, g + (t[1] - g) * f, b + (t[2] - b) * f); }
export const shadowOf = (c: string) => { const [r, g, b] = hex(c); return mixTo(toHex(r * 0.72, g * 0.7, b * 0.78), [60, 40, 90], 0.18); };
export const lightOf = (c: string) => mixTo(c, [255, 244, 210], 0.32);
const OUTLINE = '#1a1216';
const outlineOf = (_c: string) => OUTLINE;

function colourOf(ch: string, pal: Pal): string | undefined {
  if (ch === '.') return undefined;
  if (ch === 'e' || ch === 'k' || ch === 'q') return pal[ch];
  if (ch === 'E') return '#f6f2ea';
  if (ch === 'S' && !pal.S) return mixTo(pal.s, [176, 84, 84], 0.38);
  if (ch === 'Q') return shadowOf(pal.q);
  if (HI[ch]) return lightOf(pal[HI[ch]]);
  const lo = ch.toLowerCase();
  if (ch !== lo) return shadowOf(pal[lo] ?? '#ff00ff');
  return pal[ch] ?? '#ff00ff';
}

/** Auto rim shading: lower/right edges go to the shadow tone, skin under hair or a hat is shadowed. */
const SHADE = 'hmtscnlbgwapdj';
function shade(g: string[][]) {
  const at = (x: number, y: number) => (y >= 0 && y < GH && x >= 0 && x < GW ? g[y][x] : '.');
  const out = g.map(r => [...r]);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const ch = g[y][x]; if (!SHADE.includes(ch)) continue;
    const up = at(x, y - 1);
    if (ch === 's' && up !== '.' && !'sSfEek'.includes(up)) { out[y][x] = 'S'; continue; }
    if (at(x + 1, y) === '.' || at(x, y + 1) === '.') out[y][x] = ch.toUpperCase();
  }
  return out;
}
const blank = () => Array.from({ length: GH }, () => Array(GW).fill('.'));
/** Stamp rows onto a grid at (dx, dy); '.' is transparent. */
function stamp(g: string[][], rows: string[], dx = 0, dy = 0) {
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    const X = x + dx, Y = y + dy;
    if (ch !== '.' && X >= 0 && X < GW && Y >= 0 && Y < GH) g[Y][X] = ch;
  }));
  return g;
}
function layer(ctx: CanvasRenderingContext2D, g: string[][], pal: Pal, flip: boolean) {
  const at = (x: number, y: number) => (y >= 0 && y < GH && x >= 0 && x < GW ? g[y][x] : '.');
  const px = (x: number, y: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(OX + (flip ? GW - 1 - x : x), OY + y, 1, 1); };
  for (let y = -1; y <= GH; y++) for (let x = -1; x <= GW; x++) {
    if (at(x, y) !== '.') continue;
    if ([[0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) !== '.')) px(x, y, OUTLINE);
  }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const c = colourOf(g[y][x], pal); if (c) px(x, y, c); }
}

export function folk(spec: FolkSpec, flip = false): HTMLCanvasElement {
  const pal = { ...DEF, ...spec.pal };
  const c = document.createElement('canvas'); c.width = SIZE; c.height = SIZE;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(20,12,8,.25)'; ctx.fillRect(OX + (flip ? 5 : 4), OY + GH, 7, 1);
  const g = spec.g;
  const hairKey = spec.hair ?? (g === 'f' ? 'long' : 'short');
  const hair = HAIR[hairKey] ?? HAIR.short;
  const hat = spec.hat ? HATS[spec.hat] : undefined;
  // back layers: cape / wings, long hair
  for (const b of spec.back ?? []) if (BACKS[b]) layer(ctx, shade(stamp(blank(), BACKS[b])), pal, flip);
  if (hair.back) layer(ctx, shade(stamp(blank(), hair.back)), pal, flip);
  // figure: body, face, hair, beard, hat
  const fig = blank();
  const bodies = g === 'f' ? BODY_F : BODY_M;
  stamp(fig, P(bodies[spec.body ?? 'tunic'] ?? bodies.tunic, 9));
  stamp(fig, P(spec.face === 'skull' ? FACE_SKULL : g === 'f' ? FACE_F : FACE_M, 3));
  if (!(hat && HAT_HIDES_HAIR.has(spec.hat!))) stamp(fig, P(hair.front));
  if (spec.beard) stamp(fig, P(BEARD));
  if (hat) stamp(fig, P(hat));
  layer(ctx, shade(fig), pal, flip);
  for (const b of spec.back ?? []) if (OVER[b]) layer(ctx, shade(stamp(blank(), OVER[b])), pal, flip);
  const f = FRONT[spec.weapon];
  if (f && f.length) {
    const gy = f.findIndex(r => r.includes('@')), gx = f[gy].indexOf('@');
    const [hx, hy] = HAND[g];
    const w = blank(); stamp(w, f.map(r => r.replace('@', 's')), hx - gx, hy - gy);
    layer(ctx, w, pal, flip);
  }
  return c;
}

// ---------- heroes ----------
const BODY_GEAR = new Set(['armor', 'robe', 'sash', 'ghost', 'rags', 'bones']);
const HAIRS = new Set(Object.keys(HAIR));
/** F(gender, head, gear, weapon, palette): head may be a hair style or a hat (optionally 'hat/hair'). */
function F(g: Gender, head: string, gear: string[], weapon: string, pal: Pal = {}): FolkSpec {
  const [a, b] = head.split('/');
  const hat = HAIRS.has(a) ? undefined : a === 'skull' ? undefined : a;
  const hair = HAIRS.has(a) ? a : b && HAIRS.has(b) ? b : a === 'skull' ? 'bald' : undefined;
  return { g, hat, hair, face: a === 'skull' ? 'skull' : undefined, weapon, pal, body: gear.find(x => BODY_GEAR.has(x)), back: gear.filter(x => x === 'cape' || x === 'wings' || x === 'shield'), beard: gear.includes('beard') };
}
export const CLASS_FOLK: Record<string, FolkSpec> = {
  knight: F('m', 'plume', ['armor', 'shield'], 'sword', { t: '#c84a3a', j: '#e87a5a' }),
  rogue: F('f', 'hood', ['sash'], 'dagger', { t: '#4a5a3a', h: '#c86a3a' }),
  mage: F('m', 'wizard/bald', ['robe', 'beard'], 'staff', { h: '#e0dcd0', t: '#4a4a8a', g: '#e8b84a' }),
  cleric: F('f', 'long', ['robe'], 'mace', { h: '#e8c060', c: '#ece4cc' }),
  ranger: F('f', 'pony', [], 'bow', { h: '#c8904a' }),
  berserker: F('m', 'horned', ['beard'], 'axe', { h: '#c8602a', s: '#f0b08a' }),
  monk: F('m', 'bald', ['sash'], 'fist', { t: '#e8a83a', s: '#e8b48a', c: '#d87a3a' }),
  warlock: F('f', 'hood', ['robe'], 'book', { t: '#5a2a5a', q: '#c070f0', h: '#2a2226' }),
  druid: F('f', 'antlers/long', ['robe'], 'staff', { h: '#7a5a3a', q: '#8ad05a', w: '#8a6a3a', c: '#5a7a3a' }),
  paladin: F('m', 'helm', ['armor', 'shield'], 'hammer', { t: '#e8c25a', m: '#e0d098' }),
  necro: F('m', 'hood', ['robe'], 'scythe', { s: '#d8d0c4', t: '#3a3a44' }),
  bard: F('m', 'feather', ['cape'], 'lute', { t: '#b04a6a', p: '#c84a5a', h: '#8a5a2a' }),
  alchemist: F('f', 'goggles/pony', [], 'flask', { q: '#8ae07a', h: '#7a4a2a' }),
  shaman: F('m', 'wild', ['sash'], 'totem', { h: '#3a2e2a', t: '#4a8a9a', s: '#d8a07a' }),
  samurai: F('m', 'topknot', ['armor'], 'katana', { h: '#2a2226', m: '#b84a3a' }),
  gladiator: F('m', 'helm', ['shield'], 'sword', { m: '#c8944a', t: '#a84a3a', s: '#e0a87a' }),
  witch: F('f', 'witch/long', ['robe'], 'wand', { t: '#3e3048', h: '#a8402a', q: '#a8e85a' }),
  templar: F('m', 'helm', ['armor', 'shield', 'cape'], 'sword', { t: '#c83a3a', p: '#ece4d4' }),
  pyro: F('f', 'wild', ['robe'], 'wand', { h: '#f0702a', q: '#ffa83a', c: '#a8402a' }),
  cryo: F('f', 'hood', ['robe'], 'staff', { t: '#6a9ac8', q: '#b0ecff', g: '#c8e8f8' }),
  pirate: F('m', 'tricorn', ['beard'], 'cutlass', { h: '#4a2e1a', t: '#2e2a30' }),
  valkyrie: F('f', 'helm', ['armor', 'cape'], 'spear', { p: '#8a9ab0', m: '#d0d4d8', h: '#e8c060' }),
  fallen: F('f', 'halo/long', ['wings', 'robe'], 'greatsword', { h: '#3a3448', q: '#5a5468', g: '#a8a088', s: '#e4d4cc' }),
  goblin: F('m', 'ears/spiky', [], 'dagger', { s: '#9ac05a', k: '#7aa04a', h: '#3a2a1a' }),
  plague: F('m', 'beak', ['robe'], 'lantern', { t: '#2e2a30', m: '#ece0c4', q: '#a8e85a' }),
  clock: F('m', 'goggles/short', ['armor'], 'hammer', { m: '#c09a5a', s: '#d8b080' }),
  vampire: F('f', 'long', ['cape'], 'claws', { h: '#2a2226', s: '#f0e4e0', p: '#a01a2a', c: '#2e2a3a' }),
  ghost: F('f', 'long', ['ghost'], 'lantern', { s: '#e4f0f0', h: '#c8dce0', c: '#c8dce0', q: '#c8f4ff' }),
  lich: F('m', 'skull', ['robe'], 'staff', { s: '#ece4cc', q: '#7ae0a0' }),
  merchant: F('m', 'turban', ['beard'], 'coin', { h: '#4a2e1a', t: '#d0902a' }),
  scholar: F('f', 'cap/long', ['robe'], 'book', { h: '#8a5a3a', t: '#4a4a6a' }),
  dragonborn: F('m', 'horns2/short', ['armor'], 'greatsword', { s: '#d08a5a', h: '#6a2a1a', k: '#b8603a' }),
  jester: F('f', 'jester/short', [], 'wand', { t: '#c84a7a', g: '#e8c25a', q: '#e8c25a' }),
};
export const CLASS_GENDER = (id: string): Gender => CLASS_FOLK[id]?.g ?? 'm';

export const MON_FOLK: Record<string, FolkSpec> = {
  kobold: F('m', 'ears/spiky', [], 'spear', { s: '#c8703a', k: '#9a5a2a', h: '#5a2a1a', c: '#6a5a4a' }),
  goblin: F('m', 'ears/short', ['rags'], 'dagger', { s: '#9ac05a', k: '#7aa04a', h: '#3a2a1a', c: '#8a6a3a' }),
  hobgoblin: F('m', 'ears/short', ['armor'], 'mace', { s: '#e0904a', k: '#b86a3a', h: '#3a2a1a', m: '#9a9aa0' }),
  'goblin shaman': F('f', 'ears/wild', ['robe'], 'totem', { s: '#9ac05a', k: '#7aa04a', h: '#3a2a1a', c: '#7a4a6a', j: '#c8a04a' }),
  orc: F('m', 'helm', ['armor'], 'axe', { s: '#6a9a4a', k: '#5a7a3a', m: '#8a8a8e' }),
  skeleton: F('m', 'skull', ['bones'], 'sword', { s: '#ece4cc', q: '#2a1e1a' }),
  zombie: F('m', 'wild', ['rags'], 'claws', { s: '#9ab888', k: '#7a9a6a', h: '#3a3a2a', c: '#5a5a6a', x: '#9ab888' }),
  troll: F('m', 'bald', ['rags', 'beard'], 'hammer', { s: '#7aaa8a', h: '#3a5a4a', k: '#5a8a6a', c: '#6a5a3a', m: '#8a7a6a' }),
  wraith: F('f', 'hood', ['ghost'], 'scythe', { t: '#3a3a4a', c: '#3a3a4a', s: '#9ae0c8', e: '#e8fff8' }),
  vampire: F('m', 'short', ['cape'], 'claws', { h: '#2a2226', s: '#f0e4e0', p: '#a01a2a', c: '#2e2a3a' }),
  'goblin king': F('m', 'crown/short', ['cape', 'robe'], 'mace', { s: '#9ac05a', k: '#7aa04a', h: '#3a2a1a', c: '#7a3a2a', p: '#9a2a2a' }),
  ogre: F('m', 'bald', ['beard', 'rags'], 'hammer', { s: '#d8b080', h: '#5a3a24', c: '#8a6a3a', m: '#7a6a5a' }),
  minotaur: F('m', 'horns2/short', ['armor'], 'axe', { s: '#9a6a42', k: '#7a5a3a', h: '#4a2a1a', m: '#9a8a7a' }),
  lich: F('m', 'skull', ['robe', 'cape'], 'staff', { s: '#ece4cc', c: '#3a4a3a', p: '#2a3a2a', q: '#7ae0a0', g: '#e8c25a' }),
};

// ---------- monsters ----------
// a body, A belly/light, c accent, e eye, x teeth/claws/bone, w horn/wood, m metal
export const BEAST: Record<string, [string[], Pal]> = {
  rat: [['................', '................', '..........aa....', '.........aaaa...', '..cc....aaaeaa..', '.c..aaaaaaaaaak.', 'c..aaaaaaaaaa...', '...aAAAAAaaa....', '....a.a..a.a....'], { a: '#9a8a7a', A: '#d8c8b0', c: '#e0a8a8' }],
  bat: [['................', '.aa..........aa.', 'aaaa..a..a..aaaa', 'aaaaa.aaaa.aaaaa', '.aaaaaeaaeaaaaa.', '..aaaaakkaaaaa..', '....aaxaaxaa....', '......aaaa......', '.......aa.......'], { a: '#6a5a6e' }],
  jackal: [['................', '...........a.a..', '...........aaa..', '..........aaaea..', '..a.......aaaaak', '.a..aaaaaaaaa...', '.a.aaaaaaaaaa...', '...aAAAAAAaa....', '...a.a...a.a....', '...a.a...a.a....'], { a: '#c8904a', A: '#f0d4a0' }],
  snake: [['................', '..........aaa...', '.........aaaea..', '.........aaaaak.', '..........aa....', '...aaaa....aa...', '..aAAAAa...aa...', '.aa....aaaaaa...', '.aAAAAAAAAAAa...'], { a: '#6a9a4a', A: '#d8d880' }],
  drake: [['....c.......c...', '...ccc.....ccc..', '..cccc..aa.cccc.', '..ccccaaaaaccc..', '...cc.aaaeaa....', '......aaaaaax...', '.....aaaxx......', '....aaAAAaa.....', '...aaAAAAAaa....', '..a.aAAAAAa.a...', '.a...aa..aa.....', 'a....x....x.....'], { a: '#b8502a', A: '#f0c05a', c: '#8a3e2e' }],
  centaur: [['.......hh.......', '......hhhh......', '......sses......', '......ssss..w...', '.......cc..w....', '......cccsw.....', '......cccc......', '..aaaaaccaa.....', '.aaaaaaaaaa.....', 'a.aaaaaaaaa.....', '..a.a...a.a.....', '..a.a...a.a.....'], { a: '#9a6a42', h: '#4a2e1a', s: '#e0a87a', c: '#6a7a4a', w: '#9a6a3a' }],
  xorn: [['......w..w..w.......', '.....aaaaaaaaaa.....', '....aaaaaaaaaaaa....', '...aaeaaaeaaaeaaa...', '...aaaaaaaaaaaaaa...', '..aaaaxxxxxxxxaaaa..', '..aaax........xaaa..', '..aaaaxxxxxxxxaaaa..', '...aaaaaaaaaaaaaa...', '..aa.aaaaaaaaaa.aa..', '.aa..aa......aa..aa.', '.x...x........x...x.'], { a: '#9a8a7a', x: '#f0e8d0', w: '#6a5a4a' }],
  dragon: [['........c.c.............', '.......cc.cc............', '......aaaaaa.......cc...', '.....aaaeaaaa.....cccc..', '....aaaaaaaaaax..cccccc.', '.....xxaaaaa....ccccccc.', '.........aaaa.cccccccc..', '..........aaaaccccccc...', '.........aaaaaaaccc.....', '........aaAAAAaaaa......', '.......aaAAAAAAaaaa.....', '.......aAAAAAAAaaaaaa...', '......aaAAAAAAaa..aaaa..', '......aa.aa..aa.....aaa.', '.....xx..xx..xx.......a.'], { a: '#b8402e', A: '#f0c05a', c: '#8a2e2e' }],
};

/** Beasts: masks shaded automatically (lit top, shadowed underside) with coloured outlines. */
function beast(rows: string[], pal: Pal, flip: boolean, size: number) {
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const g = rows.map(r => r.padEnd(w, '.').split(''));
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  const ox = Math.floor((size - w) / 2), oy = size - h - 1;
  const at = (x: number, y: number) => (y >= 0 && y < h && x >= 0 && x < w ? g[y][x] : '.');
  const px = (x: number, y: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(ox + (flip ? w - 1 - x : x), oy + y, 1, 1); };
  const base = (ch: string) => pal[ch] ?? DEF[ch] ?? '#ff00ff';
  let minX = w, maxX = 0;
  for (const r of g) r.forEach((ch, x) => { if (ch !== '.') { minX = Math.min(minX, x); maxX = Math.max(maxX, x); } });
  ctx.fillStyle = 'rgba(20,12,8,.25)'; ctx.fillRect(ox + minX + 1, oy + h, maxX - minX - 1, 1);
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    if (at(x, y) !== '.') continue;
    let src = '';
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const n = at(x + dx, y + dy); if (n !== '.') { src = n; break; } }
    if (src) px(x, y, outlineOf('ekq'.includes(src) ? '#6a5a5a' : base(src)));
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = at(x, y); if (ch === '.') continue;
    const b = base(ch);
    if ('ekq'.includes(ch)) { px(x, y, ch === 'e' ? '#1e1418' : b); continue; }
    const up = at(x, y - 1) === '.', down = at(x, y + 1) === '.' || (at(x, y + 1) !== ch && ch !== 'A');
    px(x, y, up && !down ? lightOf(b) : down && !up ? shadowOf(b) : b);
  }
  return c;
}

/** Monster sprite: humanoids use the folk builder, beasts their own masks. Faces left. */
export function monsterFolk(name: string, size = 20): HTMLCanvasElement {
  const f = MON_FOLK[name];
  if (f) return folk(f, true);
  const [rows, pal] = BEAST[name] ?? BEAST.rat;
  const w = Math.max(...rows.map(r => r.length));
  return beast(rows, pal, true, Math.max(SIZE, w + 2, rows.length + 2));
}
