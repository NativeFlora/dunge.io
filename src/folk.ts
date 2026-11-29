// Cute chibi pixel folk, hand-shaded. 16x18 grids drawn in layers (back, body, front);
// every layer gets a coloured "sel-out" outline so overlapping parts stay crisp.
// Materials: lowercase = base, UPPERCASE = shadow, and a highlight char per material (see HI).
export type Pal = Record<string, string>;

const HI: Record<string, string> = { i: 'h', o: 'c', v: 'm', u: 'w', y: 'g', z: 'x', j: 't', r: 'p', f: 's' };

// ---------- heads (rows 0-11), 3/4 view facing right ----------
// rows 0-6: hair or hat; rows 7-11: face. E = eye white, e = pupil, k = blush.
const chk = (rows: string[]) => rows.map(r => r.padEnd(16, '.').slice(0, 16));
type Side = { c: string; long?: boolean; ears?: boolean };
function face(side: Side) {
  const L = side.c, l = side.long;
  const rows = [
    '.' + L + L + L + 'hsshssshsss' + L + '.',
    '.' + L + L + L + 'sEesssEesS' + L + '.',
    '.' + L + L + L + 'ssesssseS' + 's' + L + '.',
    (l ? '.' + L + L + L : '..' + L + L) + 'sksssssskS' + (l ? L : '.') + '.',
    (l ? '.' + L + L + L : '...' + L) + 'SssssssSS' + (l ? '.' + L : '..') + '.',
  ].map(r => r.padEnd(16, '.').slice(0, 16));
  // the bang row uses hair colour h unless the side is a hat/hood colour
  if (L !== 'h') rows[0] = rows[0].replace(/h/g, L);
  if (side.ears) { rows[1] = 's' + rows[1].slice(1, 15) + 's'; rows[2] = 's' + rows[2].slice(1); }
  return rows;
}
const DOME = ['.....hhhhh......', '...hhhiihhhh....', '..hhiihhhhhhh...', '.hhiihhhhhhHhh..', '.hhihhhhhhHhhhh.', '.hhhhhhhHhhhhhh.', '.hHhhhHhhhhHhhh.'];
const H = (top: string[], side: Side = { c: 'h' }) => chk([...top, ...face(side)]);
const withTop = (rows: string[]) => [...rows, ...DOME.slice(rows.length)];
const HELM = ['.....mmmmm......', '...mmmvvmmmm....', '..mmvvmmmmmmm...', '.mmvvmmmmmmmmm..', '.mvvmmmmmmmmmmm.', '.mmmmmmmmmmmmmm.', '.MMMMMMMMMMMMMM.'];
export const HEADS: Record<string, string[]> = {
  short: H(DOME),
  long: H(DOME, { c: 'h', long: true }),
  pony: H(DOME),
  spiky: H(['...h..h..h......', '...hhhhhhhhh.h..', ...DOME.slice(2)]),
  wild: H(['.h..h..h..h.....', '..hhhhhhhhhhh...', '.hhhiihhhhhhhh..', ...DOME.slice(3)], { c: 'h', long: true }),
  bald: H(DOME.map(r => r.replace(/[hH]/g, 's').replace(/i/g, 'f')), { c: 's' }),
  helm: H(HELM, { c: 'm' }),
  plume: H(['....jjt.........', '...mjjtmmmm.....', ...HELM.slice(2)], { c: 'm' }),
  horned: H(['.a...........a..', '.aa..mmmmm..aa..', '..aammvvmmmaa...', ...HELM.slice(3)], { c: 'm' }),
  hood: H(['.....ttttt......', '...ttttttttt....', '..tttjjtttttt...', '.ttjjtttttttttt.', '.tjtttttttttttt.', '.tttttttttttttt.', '.ttTTTTTTTTTTTt.'], { c: 't', long: true }),
  wizard: H(['....t...........', '....ttt.........', '....tttt........', '...tjtttt.......', '..yggggggggg....', 'tttttttttttttttt', '.hhhhhhhhhhhhhh.'], { c: 'h', long: true }),
  witch: H(['.tt.............', '..ttt...........', '...tttt.........', '...tjtttt.......', '..ttttttttt.....', 'tttttttttttttttt', '.hhhhhhhhhhhhhh.'], { c: 'h', long: true }),
  cap: H(['................', '.....tttt.......', '...tttjjtttt....', '.ttttjjttttttt..', '.TTTTTTTTTTTTT..', '.hhhhhhhhhhhhhh.', '.hhhhhhhhhhhhhh.']),
  tricorn: H(['................', '................', '.t....tttt...t..', '.tt.tttjjttt.tt.', 'tttttttttttttttt', '.ggggggggggggg..', '.hhhhhhhhhhhhhh.']),
  turban: H(['.....ttt........', '...tttjjttt.....', '..ttjjttttttt...', '.tttttttttttttt.', '.ttttttttttgyg..', '.TTTTTTTTTTTgT..', '.hhhhhhhhhhhhhh.']),
  crown: H(withTop(['...g...g...g....', '...gygggggygg...', '..hGGGGGGGGGGh..'])),
  antlers: H(withTop(['.w.w.......w.w..', '.www.hhhhh.www..', '..wwhiihhhhww...'])),
  ears: H(DOME, { c: 'h', ears: true }),
  halo: H(withTop(['...gggggg.......', '..g.hhhhh.g.....'])),
  topknot: H(withTop(['.....hhh........', '.....hih........'])),
  goggles: H([...DOME.slice(0, 5), '.hhgggggggggggh.', '.hgqqgggggqqggh.']),
  horns2: H(withTop(['a.............a.', 'aa...hhhhh...aa.', '.aahhiihhhhhaa..'])),
  bandana: H([...DOME.slice(0, 3), '.tttttttttttttt.', 'tjjtttttttttttt.', 't.TTTTTTTTTTTT..', '.hhhhhhhhhhhhhh.']),
  jester: H(['y...........y...', 'tt.........gg...', '.ttt.....ggg....', '.ttttttggggggg..', '.tttttttggggggg.', '.TTTTTTTGGGGGGG.', '.hhhhhhhhhhhhhh.']),
  feather: H(['...p............', '..pr............', '..pr.ttttt......', '...ttttjjttt....', '.tttttttttttttt.', '.TTTTTTTTTTTTTT.', '.hhhhhhhhhhhhhh.']),
  skull: chk([...DOME.map(r => r.replace(/[hH]/g, 's').replace(/i/g, 'f')),
    '.ssssssssssssss.', '.sssseqssseqssS.', '.sssseessseessS.', '..sssssSsssssS..', '...sSsSsSsSsS...']),
  beak: chk(['................', '....tttttt......', '...tjjttttt.....', '...ttttttttt....', 'tttttttttttttt..', '.TTTTTTTTTTTTT..', '.mmmmmmmmmmmmm..',
    '.mmmmmqqmmmqqm..', '.mmmmmqqmmmqqmm.', '.mmmmmmmmmmmmmmm', '..mmmmmmmmmmMMM.', '...MMMMMMMM.....']),
};
const BEARD = ['', '', '', '', '', '', '', '', '', '', '....h.......h...', '...hhhhhhhhhH...', '....hhhhhhhH....', '.....hhhhhH.....', '......hhH.......'];

// ---------- bodies (rows 12-17), stubby arms with the hands out to the sides ----------
export const BODIES: Record<string, string[]> = {
  tunic: ['.....cccccc.....', '....ccoccccc....', '...sccccccccs...', '....nnnnnnnn....', '.....ll..ll.....', '.....bb..bbb....'],
  armor: ['.....mmmmmm.....', '....mmvmmmmm....', '...smmmmmmmms...', '....nnnnnnnn....', '.....ll..ll.....', '.....bb..bbb....'],
  robe: ['.....cccccc.....', '....ccoccccc....', '...sccccccccs...', '....cccccccc....', '...cccccccccc...', '...cccccccccc...'],
  sash: ['.....jccccc.....', '....ccjccccc....', '...scccjccccs...', '....nnnnjnnn....', '.....ll..ll.....', '.....bb..bbb....'],
  rags: ['.....ccc.cc.....', '....ccocccc.....', '...scc.ccccs....', '....c.cc.cc.....', '.....ss..ss.....', '.....ss..sss....'],
  ghost: ['.....cccccc.....', '....ccoccccc....', '...cccccccccc...', '....cccccccc....', '....cc.cc.cc....', '.....c...c......'],
  bones: ['.......ss.......', '....s.ssss.s....', '...s..ssss..s...', '......ssss......', '......s..s......', '.....ss..ss.....'],
};
const pad12 = (rows: string[]) => [...Array(12).fill(''), ...rows];
export const BACKS: Record<string, string[]> = {
  cape: pad12(['..ppp...........', '..pppp..........', '..pppp..........', '..pppp..........', '...ppp..........']),
  wings: ['', '', '', '', '', '.qq.............', 'qqqq............', 'qqqqq...........', 'qqqqqq..........', '.qqqqqq.........', '..qqqqq.........', '...qqqq.........', '....qq..........'],
  long: pad12(['.hhh............', '.hhh............', '..hh............']),
  pony: ['', '', '', '', '...hh...........', '..hhh...........', '.hhh............', '.hhh............', '.hh.............', '.hh.............', '..h.............'],
};
const OVER: Record<string, string[]> = {
  shield: pad12(['..........mmmmm.', '..........mjjjm.', '..........mjyjm.', '..........mjjjm.', '...........mmm..']),
};
// front layers (weapons and held things); written for the right hand, drawn mirrored into the back hand
export const FRONT: Record<string, string[]> = {
  none: [],
  sword: ['', '', '', '', '', '.............z..', '.............xX.', '.............xX.', '.............xX.', '.............xX.', '.............xX.', '.............xX.', '............gyg.', '.............w..', '............sw..', '.............g..'],
  greatsword: ['', '', '.............zz.', '.............xX.', '............zxX.', '............xxX.', '............xxX.', '............xxX.', '............xxX.', '............xxX.', '............xxX.', '...........gyygg', '.............ww.', '............sww.', '.............gg.'],
  dagger: ['', '', '', '', '', '', '', '', '', '', '', '.............z..', '............zX..', '...........gyg..', '...........sw...'],
  axe: ['', '', '', '', '', '', '', '.............zzx.', '............xxxXu'.slice(0, 16), '.............xXXw', '..............uw', '..............uw', '..............uw', '.............suw', '..............uw', '..............W.'],
  staff: ['............yy..', '...........yqqy.', '...........yqqy.', '............yy..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '...........suw..', '............uw..', '............uw..', '............uw..', '............WW..'],
  spear: ['.............z..', '............zxX.', '.............x..', '............gyg.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '............suw.', '.............uw.', '.............uw.', '.............uw.', '.............WW.'],
  bow: ['', '', '', '', '', '', '', '.............u..', '.............wu.', '..............wq', '..............wq', '..............wq', '..............wq', '.............swq', '.............wq.', '.............W..'],
  wand: ['', '', '', '', '', '', '', '', '', '..............q.', '.............qQq', '.............yq.', '............uw..', '............uw..', '...........sw...'],
  book: ['', '', '', '', '', '', '', '', '', '', '', '', '...........tjjt.', '...........tzzt.', '..........stzzT.', '...........TTTT.'],
  mace: ['', '', '', '', '', '', '', '', '', '.............vm.', '............mvmm', '............mmmM', '.............MM.', '.............uw.', '............suw.', '.............uw.'],
  hammer: ['', '', '', '', '', '', '', '', '............vmmm', '............mmmM', '............MMMM', '.............uw.', '.............uw.', '.............uw.', '............suw.', '.............uw.'],
  scythe: ['.........zzxx...', '........zx..XuW.', '.......z.....uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '.............uw.', '............suw.', '.............uw.', '.............uw.', '.............WW.'],
  flask: ['', '', '', '', '', '', '', '', '', '', '', '.............v..', '............qqQ.', '...........qqqQQ', '...........sqQQ.'],
  lute: ['', '', '', '', '', '', '', '', '', '', '..............u.', '.............uw.', '............wu..', '...........uwwu.', '..........swyww.', '...........wwW..'],
  cutlass: ['', '', '', '', '', '', '', '..............z.', '.............zX.', '.............xX.', '............xX..', '............xX..', '...........gyg..', '...........sw...'],
  katana: ['', '', '', '', '...............z', '..............zX', '..............xX', '.............xX.', '.............xX.', '............xX..', '............xX..', '...........gg...', '..........ww....', '.........sw.....'],
  claws: ['', '', '', '', '', '', '', '', '', '', '', '', '', '............z.z.', '...........sxzX.'],
  totem: ['...........jjj..', '...........jyj..', '...........TjT..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '............uw..', '...........suw..', '............uw..', '............uw..', '............uw..', '............WW..'],
  coin: ['', '', '', '', '', '', '', '', '', '', '', '', '............yyg.', '...........yggyG', '...........sgGG.'],
  fist: ['', '', '', '', '', '', '', '', '', '', '', '', '', '............jj..', '...........sjT..'],
  lantern: ['', '', '', '', '', '', '', '', '', '', '', '............u...', '............w...', '...........mvm..', '...........qyq..', '...........sqQ..', '...........MMM..'],
};

export interface FolkSpec { head: string; body?: string; back?: string[]; weapon: string; beard?: boolean; pal: Pal }

const DEF: Pal = {
  a: '#ece0c4',
  h: '#7a4a2a', s: '#f2c49a', e: '#2a1a1a', k: '#f08a80', c: '#8a7a6a', n: '#6a4a2a', l: '#4a3e46', b: '#5a3a28',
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
const baseOf = (ch: string, pal: Pal) => (HI[ch] ? pal[HI[ch]] : ch === 'Q' ? pal.q : pal[ch.toLowerCase()]) ?? '#444444';

/** Auto rim shading: lower/right edges go to the shadow tone, skin under hair or a hat is shadowed. */
const SHADE = 'hmtscnlbgwapdj';
function shade(g: string[][]) {
  const h = g.length, w = g[0].length;
  const at = (x: number, y: number) => (y >= 0 && y < h && x >= 0 && x < w ? g[y][x] : '.');
  const out = g.map(r => [...r]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = g[y][x]; if (!SHADE.includes(ch)) continue;
    const up = at(x, y - 1);
    if (ch === 's' && up !== '.' && up !== 's' && up !== 'S' && up !== 'f' && up !== 'E' && up !== 'e' && up !== 'k') { out[y][x] = 'S'; continue; }
    if (at(x + 1, y) === '.' || at(x, y + 1) === '.') out[y][x] = ch.toUpperCase();
  }
  return out;
}
function grid(rows: string[], w = 16, h = 18) {
  const g = Array.from({ length: h }, (_, y) => (rows[y] ?? '').padEnd(w, '.').slice(0, w).split(''));
  return g;
}
/** Paint one layer with its own coloured outline (outline goes on transparent pixels and over lower layers). */
function layer(ctx: CanvasRenderingContext2D, g: string[][], pal: Pal, ox: number, oy: number, flip: boolean, outlineOver: boolean) {
  const h = g.length, w = g[0].length;
  const at = (x: number, y: number) => (y >= 0 && y < h && x >= 0 && x < w ? g[y][x] : '.');
  const px = (x: number, y: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(ox + (flip ? 15 - x : x), oy + y, 1, 1); };
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    if (at(x, y) !== '.') continue;
    let src = '';
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const n = at(x + dx, y + dy); if (n !== '.') { src = n; break; } }
    if (!src) continue;
    if (!outlineOver) { const d = ctx.getImageData(ox + (flip ? 15 - x : x), oy + y, 1, 1).data; if (d[3] > 0) continue; }
    px(x, y, outlineOf(baseOf(src, pal)));
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = colourOf(g[y][x], pal); if (c) px(x, y, c); }
}

export function folk(spec: FolkSpec, flip = false): HTMLCanvasElement {
  const pal = { ...DEF, ...spec.pal };
  const c = document.createElement('canvas'); c.width = 20; c.height = 20;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  const ox = 2, oy = 1;
  ctx.fillStyle = 'rgba(20,12,8,.25)'; ctx.fillRect(ox + 4, oy + 18, 8, 1); ctx.fillRect(ox + 3, oy + 18, 10, 1);
  const backs = [...(spec.back ?? [])];
  if (spec.head === 'long' || spec.head === 'wild' || spec.head === 'wizard' || spec.head === 'witch') backs.push('long');
  if (spec.head === 'pony') backs.push('pony');
  for (const b of backs) if (BACKS[b]) layer(ctx, shade(grid(BACKS[b])), pal, ox, oy, flip, true);
  const body = shade(grid([...(HEADS[spec.head] ?? HEADS.short), ...(BODIES[spec.body ?? 'tunic'] ?? BODIES.tunic)]));
  layer(ctx, body, pal, ox, oy, flip, true);
  if (spec.beard) layer(ctx, shade(grid(BEARD)), pal, ox, oy, flip, false);
  for (const b of spec.back ?? []) if (OVER[b]) layer(ctx, shade(grid(OVER[b])), pal, ox, oy, flip, true);
  const f = FRONT[spec.weapon];
  if (f && f.length) layer(ctx, grid(f.map(r => r.padEnd(16, '.').slice(0, 16).split('').reverse().join(''))), pal, ox, oy, flip, true);
  return c;
}

// ---------- heroes ----------
const BODY_GEAR = new Set(['armor', 'robe', 'sash', 'ghost', 'rags', 'bones']);
function F(head: string, gear: string[], weapon: string, pal: Pal = {}): FolkSpec {
  return { head, weapon, pal, body: gear.find(g => BODY_GEAR.has(g)), back: gear.filter(g => g === 'cape' || g === 'wings' || g === 'shield'), beard: gear.includes('beard') };
}
export const CLASS_FOLK: Record<string, FolkSpec> = {
  knight: F('plume', ['armor', 'shield'], 'sword', { t: '#c84a3a', j: '#e87a5a' }),
  rogue: F('hood', ['sash'], 'dagger', { t: '#4a5a3a' }),
  mage: F('wizard', ['robe', 'beard'], 'staff', { h: '#e0dcd0', t: '#4a4a8a', g: '#e8b84a' }),
  cleric: F('long', ['robe'], 'mace', { h: '#e8c060', c: '#ece4cc' }),
  ranger: F('pony', [], 'bow', { h: '#c8904a' }),
  berserker: F('horned', ['beard'], 'axe', { h: '#c8602a', s: '#f0b08a' }),
  monk: F('bald', ['sash'], 'fist', { t: '#e8a83a', s: '#e8b48a', c: '#d87a3a' }),
  warlock: F('hood', ['robe'], 'book', { t: '#5a2a5a', q: '#c070f0' }),
  druid: F('antlers', ['robe'], 'staff', { h: '#7a5a3a', q: '#8ad05a', w: '#8a6a3a', c: '#5a7a3a' }),
  paladin: F('helm', ['armor', 'shield'], 'hammer', { t: '#e8c25a', m: '#e0d098' }),
  necro: F('hood', ['robe'], 'scythe', { s: '#d8d0c4', t: '#3a3a44' }),
  bard: F('feather', ['cape'], 'lute', { t: '#b04a6a', p: '#c84a5a', h: '#8a5a2a' }),
  alchemist: F('goggles', [], 'flask', { q: '#8ae07a', h: '#7a4a2a' }),
  shaman: F('wild', ['sash'], 'totem', { h: '#3a2e2a', t: '#4a8a9a', s: '#d8a07a' }),
  samurai: F('topknot', ['armor'], 'katana', { h: '#2a2226', m: '#b84a3a' }),
  gladiator: F('helm', ['shield'], 'sword', { m: '#c8944a', t: '#a84a3a', s: '#e0a87a' }),
  witch: F('witch', ['robe'], 'wand', { t: '#3e3048', h: '#a8402a', q: '#a8e85a' }),
  templar: F('helm', ['armor', 'shield', 'cape'], 'sword', { t: '#c83a3a', p: '#ece4d4' }),
  pyro: F('wild', ['robe'], 'wand', { h: '#f0702a', q: '#ffa83a', c: '#a8402a' }),
  cryo: F('hood', ['robe'], 'staff', { t: '#6a9ac8', q: '#b0ecff', g: '#c8e8f8' }),
  pirate: F('tricorn', ['beard'], 'cutlass', { h: '#4a2e1a', t: '#2e2a30' }),
  valkyrie: F('helm', ['armor', 'cape'], 'spear', { p: '#8a9ab0', m: '#d0d4d8', h: '#e8c060' }),
  fallen: F('halo', ['wings', 'robe'], 'greatsword', { h: '#3a3448', q: '#5a5468', g: '#a8a088', s: '#e4d4cc' }),
  goblin: F('ears', [], 'dagger', { s: '#9ac05a', k: '#7aa04a', h: '#3a2a1a' }),
  plague: F('beak', ['robe'], 'lantern', { t: '#2e2a30', m: '#ece0c4', q: '#a8e85a' }),
  clock: F('helm', ['armor'], 'hammer', { m: '#c09a5a', s: '#d8b080' }),
  vampire: F('short', ['cape'], 'claws', { h: '#2a2226', s: '#f0e4e0', p: '#a01a2a' }),
  ghost: F('hood', ['ghost'], 'lantern', { s: '#e4f0f0', t: '#c8dce0', c: '#c8dce0', q: '#c8f4ff' }),
  lich: F('skull', ['robe'], 'staff', { s: '#ece4cc', q: '#7ae0a0' }),
  merchant: F('turban', ['beard'], 'coin', { h: '#4a2e1a', t: '#d0902a' }),
  scholar: F('cap', ['robe'], 'book', { h: '#8a8a8a', t: '#4a4a6a' }),
  dragonborn: F('horns2', ['armor'], 'greatsword', { s: '#d08a5a', h: '#6a2a1a', k: '#b8603a' }),
  jester: F('jester', [], 'wand', { t: '#c84a7a', g: '#e8c25a', q: '#e8c25a' }),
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
export const MON_FOLK: Record<string, FolkSpec> = {
  kobold: F('ears', [], 'spear', { s: '#c8703a', k: '#9a5a2a', h: '#5a2a1a', c: '#6a5a4a' }),
  goblin: F('ears', ['rags'], 'dagger', { s: '#9ac05a', k: '#7aa04a', h: '#3a2a1a', c: '#8a6a3a' }),
  hobgoblin: F('ears', ['armor'], 'mace', { s: '#e0904a', k: '#b86a3a', h: '#3a2a1a', m: '#9a9aa0' }),
  'goblin shaman': F('ears', ['robe'], 'totem', { s: '#9ac05a', k: '#7aa04a', h: '#3a2a1a', c: '#7a4a6a', j: '#c8a04a' }),
  orc: F('helm', ['armor'], 'axe', { s: '#6a9a4a', k: '#5a7a3a', m: '#8a8a8e' }),
  skeleton: F('skull', ['bones'], 'sword', { s: '#ece4cc', q: '#2a1e1a' }),
  zombie: F('wild', ['rags'], 'claws', { s: '#9ab888', k: '#7a9a6a', h: '#3a3a2a', c: '#5a5a6a', x: '#9ab888' }),
  troll: F('bald', ['beard'], 'hammer', { s: '#7aaa8a', h: '#3a5a4a', k: '#5a8a6a', c: '#6a5a3a', m: '#8a7a6a' }),
  wraith: F('hood', ['ghost'], 'scythe', { t: '#3a3a4a', c: '#3a3a4a', s: '#9ae0c8', e: '#e8fff8' }),
  vampire: F('short', ['cape'], 'claws', { h: '#2a2226', s: '#f0e4e0', p: '#a01a2a', c: '#2e2a3a' }),
  'goblin king': F('crown', ['cape'], 'mace', { s: '#9ac05a', k: '#7aa04a', h: '#3a2a1a', c: '#7a3a2a', p: '#9a2a2a' }),
  ogre: F('bald', ['beard', 'rags'], 'hammer', { s: '#d8b080', h: '#5a3a24', c: '#8a6a3a', m: '#7a6a5a' }),
  minotaur: F('horns2', ['armor'], 'axe', { s: '#9a6a42', k: '#7a5a3a', h: '#4a2a1a', m: '#9a8a7a' }),
  lich: F('skull', ['robe', 'cape'], 'staff', { s: '#ece4cc', c: '#3a4a3a', p: '#2a3a2a', q: '#7ae0a0', g: '#e8c25a' }),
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
  return beast(rows, pal, true, Math.max(size, w + 2, rows.length + 2));
}
