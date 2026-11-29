// Neat pixel folk: 18x20 side-facing sprites built from a body, headgear, gear and weapon layers,
// then outlined and shaded in three tones (light from the top-left).
export type Pal = Record<string, string>;
const W = 18, H = 20;

const BODY = [
  '..................',
  '..................',
  '......hhhh........',
  '.....hhhhhhh......',
  '....hhhhhhhhh.....',
  '....hhhhssssh.....',
  '....hhssssssss....',
  '....hhsesssess....',
  '....hhssssssss....',
  '.....hhsssskss....',
  '......cccccc......',
  '.....dccccccd.....',
  '.....dccccccd.....',
  '.....sbbbbbbs.....',
  '......cccccc......',
  '......ll..ll......',
  '......ll..ll......',
  '......BB..BBB.....',
  '..................',
  '..................',
];

/** Overlays: '.' keeps what is below, any other char paints. Rows are top-aligned at row 0. */
export const HEAD: Record<string, string[]> = {
  short: [],
  bald: ['', '', '......ssss........', '.....sssssss......', '....sssssssss.....', '....hsssssssh.....', '....hsssssssss....'],
  long: ['', '', '', '', '', '', '', '....hh............', '....hh............', '....hhh...........', '.....hh...........'],
  pony: ['', '', '...h..hhhh........', '..hh.hhhhhhh......', '..h.hhhhhhhhh.....'],
  spiky: ['', '.....h.h.h........', '....hhhhhhh.......', '...hhhhhhhhh......'],
  helm: ['', '', '......mmmm........', '.....mmmmmmm......', '....mmmmmmmmm.....', '....mmmmmmmmm.....', '....mmssssssmm....'],
  plume: ['.....t............', '....tt............', '....tmmmmm........', '.....mmmmmmm......', '....mmmmmmmmm.....', '....mmmmmmmmm.....', '....mmssssssmm....'],
  horned: ['..w..........w....', '..ww........ww....', '...wmmmmmmmmw.....', '....mmmmmmmmm.....', '....mmmmmmmmm.....', '....mmmmmmmmm.....', '....mmssssssmm....'],
  hood: ['', '', '......cccc........', '.....ccccccc......', '....ccccccccc.....', '....cccccccccc....', '....ccssssssc.....', '....ccsesssesc....', '....ccssssssc.....', '.....ccssssc......'],
  wizard: ['.........t........', '........ttt.......', '.......ttttt......', '......ttttttt.....', '.....tttttttt.....', '..ggtttttttttgg...', '...ttttttttttt....'],
  witch: ['.........tt.......', '........tt........', '.......tttt.......', '......ttttt.......', '.....ttttttt......', '..tttttttttttt....', '....hhhhhhhhh.....'],
  cap: ['', '', '......tttt........', '.....ttttttt......', '....tttttttttt....', '....hhhhhhhhttt...'],
  tricorn: ['', '', '.....tttttt.......', '...tttgttttttt....', '....ttttttttt.....', '....hhhhssssh.....'],
  turban: ['', '', '......tttt........', '.....ttgtttt......', '....ttttttttt.....', '....tttttttttt....'],
  crown: ['', '.....g.g.g........', '.....ggggggg......', '....hhhhhhhhh.....'],
  antlers: ['..w.........w.....', '..ww.......ww.....', '...ww.hhhh.w......'],
  ears: ['', '', '', '', '', '..s.........s.....', '..ss.........ss...', '...s..............'],
  halo: ['.....ggggg........', '....g.....g.......', '.....ggggg........'],
  topknot: ['......hh..........', '......hh..........', '.....hhhhh........'],
  beak: ['', '', '', '', '', '', '', '...........mmm....', '............mmm...', '...........mm.....'],
  goggles: ['', '', '', '', '', '....ggggggggg.....', '....gmmgggmmg.....'],
  skull: ['', '', '......ssss........', '.....sssssss......', '....sssssssss.....', '....sssssssss.....', '....ssssssssss....', '....ssqqsssqqs....', '....ssqqsssqqs....', '.....ssssqss......'],
  horns2: ['...w.........w....', '...ww.......ww.....', '....w.......w.....'],
  jester: ['..t.........g.....', '..tt.......gg.....', '...tttthgggg......', '....tttgggggg.....'],
  feather: ['............t.....', '...........tt.....', '......tttttt......', '.....ttttttttt....', '....tttttttttt....'],
  mask: ['', '', '', '', '', '', '....hhmmmmmmmm....', '....hhmememmem....', '....hhmmmmmmmm....'],
  wild: ['...h.h.h.h........', '....hhhhhhh.......', '...hhhhhhhhh......', '...hhhhhhhhhh.....'],
  bandana: ['', '', '', '.....ttttttt......', '....tttttttttt....', '...t.hhhsssss.....', '..t...............'],
};
export const GEAR: Record<string, string[]> = {
  plain: [],
  armor: ['', '', '', '', '', '', '', '', '', '', '......mmmmmm......', '.....mmmmmmmm.....', '.....dmmmmmmd.....'],
  robe: ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '.....cccccccc.....', '.....cccccccc.....', '.....ccccccccc....', '.....BBB..BBB.....'],
  beard: ['', '', '', '', '', '', '', '', '', '......hhhhhhh.....', '.......hhhhh......', '........hhh.......'],
  cape: ['', '', '', '', '', '', '', '', '', '', '....pp............', '...ppp............', '...ppp............', '...ppp............', '...pppp...........', '...pppp...........', '....ppp...........'],
  wings: ['', '', '', '', '', '', '', '.qq...............', 'qqqq..............', 'qqqqq.............', '.qqqqq............', '..qqqq............', '...qqq............', '....qq............'],
  sash: ['', '', '', '', '', '', '', '', '', '', '......t...........', '.......t..........', '........t.........', '.........t........'],
  shield: ['', '', '', '', '', '', '', '', '', '', '', '...mmmm...........', '...mttm...........', '...mttm...........', '...mmmm...........', '....mm............'],
  ghost: ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '......cccccc......', '.....cccccccc.....', '.....c.cc.cc......', '..................'],
};
// weapons: painted around the front hand (x12, y13)
export const WEAPON: Record<string, string[]> = {
  none: [],
  sword: ['', '', '', '', '', '............x.....', '............x.....', '............x.....', '............x.....', '............x.....', '............x.....', '...........gxg....', '............w.....', '............s.....'],
  greatsword: ['', '', '', '............xx....', '............xx....', '............xx....', '............xx....', '............xx....', '............xx....', '............xx....', '............xx....', '...........gggg...', '............ww....', '............s.....'],
  dagger: ['', '', '', '', '', '', '', '', '', '', '.............x....', '............xx....', '...........gx.....', '............s.....'],
  axe: ['', '', '', '', '', '', '...........xxx....', '..........xxxw....', '...........xxw....', '.............w....', '.............w....', '.............w....', '.............w....', '............sw....', '.............w....'],
  staff: ['............gg....', '...........gqqg...', '............gg....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............s.....', '............w.....', '............w.....', '............w.....'],
  spear: ['............x.....', '...........xxx....', '............x.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............s.....', '............w.....', '............w.....', '............w.....'],
  bow: ['', '', '', '', '', '', '............w.....', '.............w....', '.............wq...', '..............wq..', '..............wq..', '..............wq..', '.............wq...', '............sw....', '............w.....'],
  wand: ['', '', '', '', '', '', '', '', '', '.............q....', '............gq....', '............w.....', '............w.....', '............s.....'],
  book: ['', '', '', '', '', '', '', '', '', '', '', '.............ttt..', '............tqqt..', '............sttt..'],
  mace: ['', '', '', '', '', '', '', '', '...........mmm....', '..........mmmmm...', '...........mmm....', '............w.....', '............w.....', '............s.....', '............w.....'],
  hammer: ['', '', '', '', '', '', '', '..........mmmmm...', '..........mmmmm...', '............w.....', '............w.....', '............w.....', '............w.....', '............s.....', '............w.....'],
  scythe: ['.........xxxx.....', '........x...w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............s.....', '............w.....', '............w.....'],
  flask: ['', '', '', '', '', '', '', '', '', '', '............m.....', '...........qqq....', '...........qqq....', '............s.....'],
  lute: ['', '', '', '', '', '', '', '', '', '', '.............w....', '............w.....', '..........wtw.....', '.........wwww.....', '.........twwt.....', '..........ww......'],
  cutlass: ['', '', '', '', '', '', '', '.............x....', '............xx....', '............x.....', '...........xx.....', '...........xx.....', '..........gxg.....', '............s.....'],
  katana: ['', '', '', '', '..............x...', '.............x....', '.............x....', '............x.....', '............x.....', '...........x......', '...........x......', '..........gg......', '..........w.......', '............s.....'],
  claws: ['', '', '', '', '', '', '', '', '', '', '', '', '.............x.x..', '............sxx...'],
  totem: ['...........ttt....', '...........tgt....', '...........ttt....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............w.....', '............s.....', '............w.....', '............w.....'],
  coin: ['', '', '', '', '', '', '', '', '', '', '', '............gg....', '...........gggg...', '............sg....'],
  fist: ['', '', '', '', '', '', '', '', '', '', '', '', '............tt....', '............ts....'],
  lantern: ['', '', '', '', '', '', '', '', '', '............w.....', '............w.....', '...........mqm....', '...........qgq....', '...........mqm....'],
};

/** Weapons sit just beyond the front hand. */
for (const k of Object.keys(WEAPON)) WEAPON[k] = WEAPON[k].map(r => r ? ('.' + r).slice(0, 18).replace(/^\.(.*?)s/, (m) => m) : r);
export interface FolkSpec { head: string; gear?: string[]; weapon: string; pal: Pal }

const DEF: Pal = {
  h: '#5a3a24', s: '#e8b48a', e: '#1e1410', k: '#d08870', c: '#7a6a5a', d: '#5a4c40', b: '#6a4a2a', l: '#4a3e36', B: '#3a2a20',
  m: '#a8acb0', x: '#dfe4e8', w: '#8a5a32', g: '#e8c25a', t: '#a84a3a', q: '#7ac0e8', p: '#7a2a2a',
};
const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const tone = (h: string, f: number) => {
  const [r, g, b] = hex(h), m = (v: number) => Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f))));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
};
export const OUTLINE = '#22180f';

export function compose(layers: string[][]): string[][] {
  const g = BODY.map(r => r.split(''));
  for (const L of layers) L.forEach((row, y) => row.split('').forEach((ch, x) => { if (ch !== '.' && y < H && x < W) g[y][x] = ch === '_' ? '.' : ch; }));
  return g;
}

/** Paint a char grid with outline + 3-tone shading. flip mirrors it (foes face left). */
export function paint(g: string[][], pal: Pal, flip = false, size = 20): HTMLCanvasElement {
  const h = g.length, w = g[0].length;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d')!;
  const ox = Math.floor((size - w) / 2), oy = size - h;
  const at = (x: number, y: number) => (y >= 0 && y < h && x >= 0 && x < w ? g[y][x] : '.');
  const px = (x: number, y: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(ox + (flip ? w - 1 - x : x), oy + y, 1, 1); };
  // soft ground shadow
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  let minX = w, maxX = 0, bottom = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] !== '.') { minX = Math.min(minX, x); maxX = Math.max(maxX, x); bottom = y; }
  const sw = Math.max(4, Math.round((maxX - minX) * 0.8)), sx = Math.round((minX + maxX) / 2 - sw / 2);
  for (let x = 0; x < sw; x++) { const yy = bottom + 1 + (x === 0 || x === sw - 1 ? 0 : 0); px(flip ? w - 1 - (sx + x) : sx + x, yy, 'rgba(0,0,0,.28)'); }
  // outline
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    if (at(x, y) !== '.') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) !== '.')) px(x, y, OUTLINE);
  }
  // fill with shading
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ch = at(x, y); if (ch === '.') continue;
    const base = pal[ch] ?? DEF[ch] ?? '#ff00ff';
    if ('ekq'.includes(ch)) { px(x, y, base); continue; }
    const up = at(x, y - 1) !== ch, left = at(x - 1, y) !== ch, right = at(x + 1, y) !== ch, down = at(x, y + 1) !== ch;
    // light comes from the top-left of the facing direction
    const lit = flip ? right : left;
    const dark = flip ? left : right;
    px(x, y, up && !down ? tone(base, 0.22) : (down || dark) && !up ? tone(base, -0.28) : lit ? tone(base, 0.1) : base);
  }
  return c;
}

export function folk(spec: FolkSpec, flip = false): HTMLCanvasElement {
  const layers = [HEAD[spec.head] ?? [], ...(spec.gear ?? []).map(k => GEAR[k] ?? []), WEAPON[spec.weapon] ?? []];
  return paint(compose(layers), { ...DEF, ...spec.pal }, flip);
}

// ---------- heroes ----------
export const CLASS_FOLK: Record<string, FolkSpec> = {
  knight: { head: 'plume', gear: ['armor', 'shield'], weapon: 'sword', pal: { t: '#c84a3a' } },
  rogue: { head: 'hood', gear: ['sash'], weapon: 'dagger', pal: {} },
  mage: { head: 'wizard', gear: ['robe', 'beard'], weapon: 'staff', pal: { h: '#d8d8d0', t: '#4a4a7a' } },
  cleric: { head: 'long', gear: ['robe'], weapon: 'mace', pal: { h: '#e0b85a', t: '#e8e0c8' } },
  ranger: { head: 'pony', gear: [], weapon: 'bow', pal: { h: '#c89a4a' } },
  berserker: { head: 'horned', gear: ['beard'], weapon: 'axe', pal: { h: '#c8602a', s: '#e8a07a' } },
  monk: { head: 'bald', gear: ['sash'], weapon: 'fist', pal: { t: '#e8c25a', h: '#c8946a' } },
  warlock: { head: 'hood', gear: ['robe'], weapon: 'book', pal: { t: '#5a2a5a', q: '#b060e0' } },
  druid: { head: 'antlers', gear: ['robe'], weapon: 'staff', pal: { h: '#6a4a2a', q: '#7ac04a', g: '#5a8a3a' } },
  paladin: { head: 'helm', gear: ['armor', 'shield'], weapon: 'hammer', pal: { t: '#e8c25a', m: '#d8c890' } },
  necro: { head: 'hood', gear: ['robe'], weapon: 'scythe', pal: { s: '#c8c0b0' } },
  bard: { head: 'feather', gear: ['cape'], weapon: 'lute', pal: { t: '#a84a6a', p: '#8a3a4a', h: '#8a5a2a' } },
  alchemist: { head: 'goggles', gear: [], weapon: 'flask', pal: { q: '#7ae07a', h: '#6a4a2a' } },
  shaman: { head: 'wild', gear: ['sash'], weapon: 'totem', pal: { h: '#2a2a2a', t: '#4a8a9a', s: '#c8946a' } },
  samurai: { head: 'topknot', gear: ['armor'], weapon: 'katana', pal: { h: '#1a1a1a', m: '#a84a3a' } },
  gladiator: { head: 'helm', gear: ['shield'], weapon: 'sword', pal: { m: '#c08a4a', t: '#a84a3a', s: '#d8a070' } },
  witch: { head: 'witch', gear: ['robe'], weapon: 'wand', pal: { t: '#3a2a3a', h: '#8a3a2a', q: '#9ae05a' } },
  templar: { head: 'helm', gear: ['armor', 'shield', 'cape'], weapon: 'sword', pal: { t: '#c83a3a', p: '#e8e0d0' } },
  pyro: { head: 'wild', gear: ['robe'], weapon: 'wand', pal: { h: '#e8602a', q: '#ff9a3a' } },
  cryo: { head: 'hood', gear: ['robe'], weapon: 'staff', pal: { q: '#a8e8ff', g: '#c8e8f8' } },
  pirate: { head: 'tricorn', gear: ['beard'], weapon: 'cutlass', pal: { h: '#3a2a1a', t: '#2a2a2a' } },
  valkyrie: { head: 'helm', gear: ['armor', 'cape'], weapon: 'spear', pal: { p: '#8a9ab0', m: '#c8ccd0' } },
  fallen: { head: 'halo', gear: ['wings', 'robe'], weapon: 'greatsword', pal: { h: '#2a2a3a', q: '#4a4a5a', g: '#8a8a7a', s: '#d8c8c0' } },
  goblin: { head: 'ears', gear: [], weapon: 'dagger', pal: { s: '#8ab04a', k: '#6a8a3a', h: '#3a2a1a' } },
  plague: { head: 'beak', gear: ['robe'], weapon: 'lantern', pal: { h: '#2a2a2a', m: '#e8dcc0', q: '#9ae05a' } },
  clock: { head: 'helm', gear: ['armor'], weapon: 'hammer', pal: { m: '#b08a4a', s: '#c8a070' } },
  vampire: { head: 'short', gear: ['cape'], weapon: 'claws', pal: { h: '#1a1a1a', s: '#e8dcd8', p: '#8a1a2a' } },
  ghost: { head: 'hood', gear: ['ghost'], weapon: 'lantern', pal: { s: '#d8e8e8', q: '#c8f0ff' } },
  lich: { head: 'skull', gear: ['robe'], weapon: 'staff', pal: { s: '#e8e0c8', q: '#7ae0a0' } },
  merchant: { head: 'turban', gear: ['beard'], weapon: 'coin', pal: { h: '#3a2a1a', t: '#c8862a' } },
  scholar: { head: 'cap', gear: ['robe'], weapon: 'book', pal: { h: '#8a8a8a', t: '#4a4a6a' } },
  dragonborn: { head: 'horns2', gear: ['armor'], weapon: 'greatsword', pal: { s: '#c8784a', h: '#5a2a1a', k: '#a85a3a' } },
  jester: { head: 'jester', gear: [], weapon: 'wand', pal: { t: '#c84a7a', q: '#e8c25a' } },
};

// ---------- monsters ----------
// a body, A belly/light, c accent, e eye, x teeth/claws/bone, w horn/wood, m metal
export const BEAST: Record<string, [string[], Pal]> = {
  rat: [['................', '................', '..........aa....', '.........aaaa...', '..cc....aaaeaa..', '.c..aaaaaaaaaax.', 'c..aaaaaaaaaa...', '...aAAAAAaaa....', '....a.a..a.a....'], { a: '#8a7a6a', A: '#c8b8a0', c: '#d8a0a0' }],
  bat: [['................', '.aa..........aa.', 'aaaa..a..a..aaaa', 'aaaaa.aaaa.aaaaa', '.aaaaaeaaeaaaaa.', '..aaaaaaaaaaaa..', '....aaxaaxaa....', '......aaaa......', '.......aa.......'], { a: '#5a4a5a' }],
  jackal: [['................', '...........a.a..', '...........aaa..', '..........aaaea..', '..a.......aaaaax', '.a..aaaaaaaaa...', '.a.aaaaaaaaaa...', '...aAAAAAAaa....', '...a.a...a.a....', '...a.a...a.a....'], { a: '#b8864a', A: '#e8c890' }],
  snake: [['................', '..........aaa...', '.........aaaea..', '.........aaaaax.', '..........aa....', '...aaaa....aa...', '..aAAAAa...aa...', '.aa....aaaaaa...', '.aAAAAAAAAAAa...'], { a: '#5a8a3a', A: '#c8c870' }],
  drake: [['....c.......c...', '...ccc.....ccc..', '..cccc..aa.cccc.', '..ccccaaaaaccc..', '...cc.aaaeaa....', '......aaaaaax...', '.....aaaxx......', '....aaAAAaa.....', '...aaAAAAAaa....', '..a.aAAAAAa.a...', '.a...aa..aa.....', 'a....x....x.....'], { a: '#a84a2a', A: '#e8b04a', c: '#7a3a2a' }],
  centaur: [['.......hh.......', '......hhhh......', '......sses......', '......ssss..w...', '.......cc..w....', '......cccsw.....', '......cccc......', '..aaaaaccaa.....', '.aaaaaaaaaa.....', 'a.aaaaaaaaa.....', '..a.a...a.a.....', '..a.a...a.a.....'], { a: '#8a5a3a', h: '#3a2a1a', s: '#d8a070', c: '#6a7a4a', w: '#8a5a32' }],
  xorn: [['......w..w..w.......', '.....aaaaaaaaaa.....', '....aaaaaaaaaaaa....', '...aaeaaaeaaaeaaa...', '...aaaaaaaaaaaaaa...', '..aaaaxxxxxxxxaaaa..', '..aaax........xaaa..', '..aaaaxxxxxxxxaaaa..', '...aaaaaaaaaaaaaa...', '..aa.aaaaaaaaaa.aa..', '.aa..aa......aa..aa.', '.x...x........x...x.'], { a: '#8a7a6a', x: '#e8e0c8', w: '#5a4a3a' }],
  dragon: [['........c.c.............', '.......cc.cc............', '......aaaaaa.......cc...', '.....aaaeaaaa.....cccc..', '....aaaaaaaaaax..cccccc.', '.....xxaaaaa....ccccccc.', '.........aaaa.cccccccc..', '..........aaaaccccccc...', '.........aaaaaaaccc.....', '........aaAAAAaaaa......', '.......aaAAAAAAaaaa.....', '.......aAAAAAAAaaaaaa...', '......aaAAAAAAaa..aaaa..', '......aa.aa..aa.....aaa.', '.....xx..xx..xx.......a.'], { a: '#a83a2a', A: '#e8b04a', c: '#7a2a2a' }],
};
export const MON_FOLK: Record<string, FolkSpec> = {
  kobold: { head: 'ears', gear: [], weapon: 'spear', pal: { s: '#b8603a', k: '#8a4a2a', h: '#5a2a1a', c: '#6a5a4a' } },
  goblin: { head: 'ears', gear: [], weapon: 'dagger', pal: { s: '#8ab04a', k: '#6a8a3a', h: '#3a2a1a', c: '#7a5a3a' } },
  hobgoblin: { head: 'ears', gear: ['armor'], weapon: 'mace', pal: { s: '#d8803a', k: '#a85a2a', h: '#3a2a1a', m: '#8a8a8a' } },
  'goblin shaman': { head: 'ears', gear: ['robe'], weapon: 'totem', pal: { s: '#8ab04a', k: '#6a8a3a', h: '#3a2a1a', c: '#6a3a5a', t: '#c8a04a' } },
  orc: { head: 'helm', gear: ['armor'], weapon: 'axe', pal: { s: '#5a8a3a', k: '#4a6a2a', m: '#7a7a7a' } },
  skeleton: { head: 'skull', gear: [], weapon: 'sword', pal: { s: '#e8e0c8', c: '#d8d0b8', d: '#c8c0a8', l: '#d8d0b8', B: '#c8c0a8', b: '#8a7a6a', q: '#2a1e1a' } },
  zombie: { head: 'wild', gear: [], weapon: 'claws', pal: { s: '#8aa878', k: '#6a8a5a', h: '#3a3a2a', c: '#5a5a6a', x: '#8aa878' } },
  troll: { head: 'bald', gear: ['beard'], weapon: 'hammer', pal: { s: '#6a9a7a', h: '#3a5a4a', k: '#4a7a5a', c: '#6a5a3a', m: '#7a6a5a' } },
  wraith: { head: 'hood', gear: ['ghost'], weapon: 'scythe', pal: { c: '#3a3a4a', s: '#9ae0c8', e: '#e8fff8' } },
  vampire: { head: 'short', gear: ['cape'], weapon: 'claws', pal: { h: '#1a1a1a', s: '#e8dcd8', p: '#8a1a2a', c: '#2a2a3a' } },
  'goblin king': { head: 'crown', gear: ['cape'], weapon: 'mace', pal: { s: '#8ab04a', k: '#6a8a3a', h: '#3a2a1a', c: '#6a3a2a', p: '#8a2a2a' } },
  ogre: { head: 'bald', gear: ['beard'], weapon: 'hammer', pal: { s: '#c8a070', h: '#5a3a24', c: '#7a5a3a', m: '#6a5a4a' } },
  minotaur: { head: 'horns2', gear: ['armor'], weapon: 'axe', pal: { s: '#8a5a3a', k: '#6a4a2a', h: '#4a2a1a', w: '#e8dcc0', m: '#8a7a6a' } },
  lich: { head: 'skull', gear: ['robe', 'cape'], weapon: 'staff', pal: { s: '#e8e0c8', c: '#3a4a3a', p: '#2a3a2a', q: '#7ae0a0', g: '#e8c25a' } },
};

/** Monster sprite: humanoids use the folk builder, beasts their own masks. Faces left. */
export function monsterFolk(name: string, size = 20): HTMLCanvasElement {
  const f = MON_FOLK[name];
  if (f) return folk(f, true);
  const [rows, pal] = BEAST[name] ?? BEAST.rat;
  const w = Math.max(...rows.map(r => r.length));
  const g = rows.map(r => r.padEnd(w, '.').split(''));
  return paint(g, { ...DEF, ...pal }, true, Math.max(size, w + 2, g.length + 2));
}
