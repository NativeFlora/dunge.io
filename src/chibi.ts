// Cute chibi masks. Classes (12x12): h class colour, b body, f skin, e eyes, i eye shine, k blush, p metal, w wood, g glow.
// Monsters (a body, c accent, e eyes, i shine, k blush): 10 wide; bosses 12 wide.
export const CHIBI_CLASS: Record<string, string> = {
  knight: `
.....gg.....
....hggh....
...hhhhhh...
..hhhhhhhh..
..hppppppp..
..hfiffifh..
..hfeffefh..
..hkffffkh..
...pppppp..p
..pbbbbbbp.p
..pbbbbbbp.w
...pp..pp...`,
  rogue: `
.........h..
....hhhhhh..
...hhhhhhh..
..hhhhhhhh..
..hffffffh..
..hfiffifh..
..hfeffefh..
..hkffffkh..
...hhhhhh...
..bbbbbbbbp.
..hbbbbbb.p.
...bb..bb...`,
  mage: `
.....hh..g..
....hhhh.w..
...hhhghh.w.
.hhhhhhhhhhw
..ffffffff.w
..fiffffif.w
..feffffef.w
..kffffffk.w
...hhhhhh..w
..hhbbbbhhhw
..hbbbbbbh..
..hhhhhhhh..`,
  cleric: `
...gggggg...
..g......g..
...hhhhhh...
..hhhhhhhh..
..hffffffh..
..hfiffifh..
..hfeffefh..
..hkffffkh..
...bbggbb...
..bbggggbb..
..bbbggbbb..
...bb..bb...`,
  ranger: `
....hhhh..w.
...hhhhhh..w
..hhhhhhhh.w
..hhhhhhhh.w
..hffffffh.p
..hfiffifh.w
..hfeffefh.w
..hkffffkh.w
...hhhhhh..w
..bbbbbbbbw.
..bbbbbbbb..
...bb..bb...`,
  berserker: `
.p........p.
.pp.hhhh.pp.
..phhhhhhp..
..hhhhhhhh..
..hffffffh..
..hfiffifh..
..hfeffefh..
..hkffffkh.p
...ffffff.pp
..bbbbbbbbw.
..ffbbbbff..
...bb..bb...`,
  monk: `
....ffff....
...ffffff...
..ffffffff..
..hhhhhhhh..
..ffffffff..
..fiffffif..
..feffffef..
..kffffffk..
...ffffff...
..hbbbbbbh..
..fbbhhbbf..
...bb..bb...`,
  warlock: `
....hhhh....
...hhhhhh...
..hhhhhhhh..
..hbbbbbbh..
..hbffffbh..
..hbgffgbh..
..hbgffgbh..
..hbkffkbh..
..hhhhhhhh.g
.hhbbbbbbhgg
..hbbbbbbh.w
..hhhhhhhh..`,
};

export const CHIBI_MON: Record<string, [string, string, string?]> = {
  skeleton: [`
...aaaa...
..aaaaaa..
..aeaaea..
..aaaaaa..
...acaca..
....aa....
..acaaca..
.a.aaaa.a.
...a..a...
..aa..aa..`, '#e8e0cc', '#8a8070'],
  goblin: [`
..........
a..aaaa..a
aaaaaaaaaa
.aiaaaaia.
.aeaaaaea.
..aacca...
...cccc...
..acccca..
...a..a...
..aa..aa..`, '#8ab04a', '#7a5a3a'],
  drake: [`
.c......c.
.cc.aa.cc.
..caaaac..
..aeaaea..
..aaaaaa.c
...acca.cc
..aaaaaac.
.aaaaaaa..
..a.a..a..
..........`, '#b85a3a', '#e8b04a'],
  rat: [`
..........
.cc....cc.
.caa..aac.
..aaaaaa..
.aiaaaaia.
.aeaaaaea.
.akacckaa.
..aaaaaa..
..aaaaaa.c
..a....a.c`, '#a8acb8', '#ffb0c0'],
  kobold: [`
.a......a.
.aa....aa.
..aaaaaa..
.aaaaaaaa.
.aiaaaaia.
.aeaaaaea.
.akaccaka.
..aaaaaa..
..cccccc..
..a....a..`, '#d8955a', '#f0e0c0'],
  bat: [`
..........
a........a
aa..aa..aa
aaaaaaaaaa
aaiaaaaiaa
aaeaaaaeaa
.akaccaka.
..aaaaaa..
...a..a...
..........`, '#8a6ac0', '#ffffff'],
  jackal: [`
.a.....a..
.aa...aa..
.aaaaaaa..
aaiaaaiaa.
aaeaaaeaa.
.aakcckaa.
..aaaaaa..
.aaaaaaaa.
.a.a..a.ac
..........`, '#d8aa6a', '#3a2a2a'],
  hobgoblin: [`
..........
c.aaaaaa.c
caaaaaaaac
.aaaaaaaa.
.aiaaaaia.
.aeaaaaea.
.akaaaaka.
..acccca..
..cccccc..
..a....a..`, '#ff9a4a', '#ffe8c0'],
  'goblin shaman': [`
....cc....
...cccc...
..cccccc..
.aaaaaaaa.
.aiaaaaia.
.aeaaaaea.
.akaaaaka.
..cccccc..
..cccccc.c
..a....a.c`, '#8ad05a', '#9a6ae0'],
  snake: [`
..........
...aaaa...
..aaaaaa..
..aiaaia..
..aeaaea..
..akcaka..
...aaaa...
.aaaa.....
aaaaaaaaa.
.aaaaaaaa.`, '#6ad07a', '#ff6a7a'],
  orc: [`
..........
..aaaaaa..
.aaaaaaaa.
.aiaaaaia.
.aeaaaaea.
.akaaaaka.
.acaaaaca.
..aaaaaa..
.cccccccc.
..aa..aa..`, '#7ab05a', '#fff0d0'],
  zombie: [`
..........
..aaaaaa..
.aaaaaaaa.
.aiaaaa.a.
.aeaaaaea.
.akaaaaka.
..acccca..
.cccccccc.
a.cccccc.a
..a....a..`, '#9ad0a0', '#7a8ac8'],
  centaur: [`
...aaaa...
..aaaaaa..
..aiaaia..
..aeaaea..
..akaaka..
...cccc...
..cccccccc
.cccccccc.
.c.c..c.c.
..........`, '#f0c8a0', '#b07a4a'],
  troll: [`
..........
.aaaaaaaa.
aaaaaaaaaa
aaiaaaaiaa
aaeaaaaeaa
aakaccakaa
aaaaaaaaaa
.aaaaaaaa.
.aa....aa.
.aa....aa.`, '#7ab0b0', '#fff0d0'],
  wraith: [`
...aaaa...
..aaaaaa..
.aaaaaaaa.
.aiaaaaia.
.aeaaaaea.
.akaaaaka.
.aaaaaaaa.
.aaaaaaaa.
.aa.aa.aa.
.a...a..a.`, '#b8c8ff', '#ffffff'],
  vampire: [`
..aaaaaa..
.aaaaaaaa.
.aiaaaaia.
.aeaaaaea.
.akacckaa.
..aaaaaa..
cccccccccc
.cccccccc.
.cccccccc.
..c....c..`, '#f0e8f8', '#c03a5a'],
};

export const CHIBI_BOSS: Record<string, [string, string, string?]> = {
  'goblin king': [`
..c..c..c...
..cccccccc..
..cccccccc..
.aaaaaaaaaa.
.aaiaaaaiaa.
.aaeaaaaeaa.
.aakaaaakaa.
..aaaaaaaa..
.cccccccccc.
.cccccccccc.
..aa....aa..
..aa....aa..`, '#8ad05a', '#ffd84a'],
  ogre: [`
............
..aaaaaaaa..
.aaaaaaaaaa.
aaaaaaaaaaaa
aaaiaaaaiaaa
aaaeaaaaeaaa
aaakaccakaaa
aaaaaaaaaaaa
.cccccccccc.
.aaaaaaaaaa.
.aaa....aaa.
.aaa....aaa.`, '#d8a87a', '#8a5a3a'],
  xorn: [`
..a..aa..a..
..aaaaaaaa..
.aaaaaaaaaa.
aaiaaiaaiaaa
aaeaaeaaeaaa
aaaaaaaaaaaa
aakaccccakaa
aaaaaaaaaaaa
.aaaaaaaaaa.
..aaaaaaaa..
.a.a....a.a.
............`, '#b0a090', '#5a3a3a'],
  minotaur: [`
cc........cc
.cc.aaaa.cc.
..aaaaaaaa..
.aaaaaaaaaa.
.aaiaaaaiaa.
.aaeaaaaeaa.
.aakaaaakaa.
..accccca...
..aaaaaaaa..
.aaaaaaaaaa.
..aa....aa..
..aa....aa..`, '#b07a5a', '#fff0d8'],
  lich: [`
..c.c..c.c..
..cccccccc..
..aaaaaaaa..
.aaaaaaaaaa.
.aa.aaaa.aa.
.aaeaaaaeaa.
.aaaaaaaaaa.
..aaccccaa..
.cccccccccc.
.cccccccccc.
cccccccccccc
.cccccccccc.`, '#f0f0ff', '#9a6ae0'],
  dragon: [`
.c........c.
.cc.aaaa.cc.
..aaaaaaaa..
.aaaaaaaaaa.
.aiaaaaaaia.
.aeaaaaaaea.
.akaaccaaka.
..aaaaaaaa..
cc.aaaaaa.cc
cccaaccaaccc
...aaaaaa...
...aa..aa...`, '#ff6a5a', '#ffd84a'],
};

// ---------- 25 more classes, composed from tops (hair/hats), faces and bodies ----------
const TOP: Record<string, string[]> = {
  antlers: ['.w........w.', '.ww.hhhh.ww.', '..whhhhhhw..', '..hhhhhhhh..'],
  plume:   ['......gg....', '....ppgp....', '...pppppp...', '..pppppppp..'],
  hood:    ['....bbbb....', '...bbbbbb...', '..bbbbbbbb..', '..bbbbbbbb..'],
  feather: ['.........kk.', '...hhhhhhk..', '..hhhhhhhh..', '.hhhhhhhhhh.'],
  goggles: ['....hhhh....', '...hhhhhh...', '..pgppppgp..', '..hhhhhhhh..'],
  feathers:['.g..g..g....', '.hhhhhhhh...', '..hhhhhhhh..', '..hhhhhhhh..'],
  topknot: ['.....bb.....', '.....bb.....', '...bbbbbb...', '..bbbbbbbb..'],
  helmet:  ['............', '...pppppp...', '..pppppppp..', '..pppppppp..'],
  witch:   ['.....h......', '....hhh.....', '...hhhhh....', 'hhhhhhhhhhhh'],
  cowl:    ['....pppp....', '...pggggp...', '..pppppppp..', '..pppppppp..'],
  wild:    ['..h..h..h...', '...hhhhhhh..', '..hhhhhhhh..', '..hhhhhhhh..'],
  tricorn: ['............', 'hhhhhhhhhhhh', '.hhhhghhhhh.', '..hhhhhhhh..'],
  winged:  ['p.........p.', 'pp.ggggg.pp.', '.ppphhhhppp.', '..hhhhhhhh..'],
  halo:    ['...dddddd...', '..d......d..', '...hhhhhh...', '..hhhhhhhh..'],
  ears:    ['............', 'f...hhhh...f', 'ff.hhhhhh.ff', '.fhhhhhhhhf.'],
  beak:    ['...hhhhhh...', '..hhhhhhhh..', 'hhhhhhhhhhhh', '..dddddddd..'],
  gear:    ['....p..p....', '...pppppp...', '..pgppppgp..', '..pppppppp..'],
  widow:   ['...hhhhhh...', '..hhhhhhhh..', '..hhh..hhh..', '..hh....hh..'],
  sheet:   ['....ffff....', '...ffffff...', '..ffffffff..', '..ffffffff..'],
  crown:   ['..g.g..g.g..', '..gggggggg..', '..pppppppp..', '..hhhhhhhh..'],
  turban:  ['....gg......', '...hhghhh...', '..hhhhhhhh..', '..hhhhhhhh..'],
  cap:     ['............', '...hhhhhh...', '..hhhhhhhh..', '.hhhhhhhhhh.'],
  horns:   ['.w........w.', '.ww......ww.', '..whhhhhhw..', '..hhhhhhhh..'],
  jester:  ['.g........g.', '.hh.hhhh.kk.', '..hhhhkkkk..', '..hhhhkkkk..'],
};
const FACE: Record<string, string[]> = {
  hair: ['..hffffffh..', '..hfiffifh..', '..hfeffefh..', '..hkffffkh..'],
  hood: ['..bffffffb..', '..bfiffifb..', '..bfeffefb..', '..bkffffkb..'],
  bare: ['..ffffffff..', '..fiffffif..', '..feffffef..', '..kffffffk..'],
  mask: ['..pffffffp..', '..pfiffifp..', '..pfeffefp..', '..pffffffp..'],
  plague: ['..dffffffd..', '..dgffffgd..', '..dfppppfd..', '...dpppp....'],
  ghost: ['..ffffffff..', '..fdffffdf..', '..fdffffdf..', '..ffffffff..'],
  skull: ['..ffffffff..', '..fddffddf..', '..fdgffgdf..', '...ffddff...'],
};
const BODY: Record<string, string[]> = {
  robe:   ['...hhhhhh...', '..hbbbbbbh..', '..hbbbbbbh..', '..hhhhhhhh..'],
  tunic:  ['...bbbbbb...', '..bbbbbbbb..', '..fbbbbbbf..', '...bb..bb...'],
  armor:  ['...pppppp...', '..pbbbbbbp..', '..pbbbbbbp..', '...pp..pp...'],
  leaf:   ['...hhhhhh...', '..hbwbbwbh..', '..hbbbbbbh..', '...ww..ww...'],
  coat:   ['...dhhhhd...', '..dhbbbbhd..', '..dhbbbbhd..', '...dd..dd...'],
  rags:   ['...bbbbbb...', '..bbfbbfbb..', '..b.bbbb.b..', '...b...b....'],
  wisp:   ['...ffffff...', '..ffffffff..', '..f.ffff.f..', '...f.ff.f...'],
  gears:  ['...pppppp...', '..pgbbbbgp..', '..pbbggbbp..', '...pp..pp...'],
  cape:   ['..dhhhhhhd..', '.ddbbbbbbdd.', '.ddbbbbbbdd.', '..dbb..bbd..'],
  motley: ['...hkhkhk...', '..khkhkhkh..', '..hkhkhkhk..', '...hh..kk...'],
};
// [top, face, body, right-hand prop column (4 rows from row 8) or '']
const LOOK: Record<string, [string, string, string, string]> = {
  druid: ['antlers', 'hair', 'leaf', 'wwww'], paladin: ['plume', 'mask', 'armor', 'gpgp'], necro: ['hood', 'hood', 'robe', 'wwwd'],
  bard: ['feather', 'hair', 'tunic', 'ww.w'], alchemist: ['goggles', 'hair', 'coat', '.gg.'], shaman: ['feathers', 'hair', 'leaf', 'wwgw'],
  samurai: ['topknot', 'hair', 'armor', 'pppp'], gladiator: ['helmet', 'mask', 'tunic', 'ppp.'], witch: ['witch', 'hair', 'robe', 'wwww'],
  templar: ['cowl', 'mask', 'armor', 'gppp'], pyro: ['wild', 'hair', 'robe', 'gggw'], cryo: ['hood', 'hood', 'robe', 'ppgp'],
  pirate: ['tricorn', 'hair', 'coat', 'pp..'], valkyrie: ['winged', 'hair', 'armor', 'pppw'], fallen: ['halo', 'hair', 'cape', 'dddd'],
  goblin: ['ears', 'hair', 'rags', 'p...'], plague: ['beak', 'plague', 'coat', 'wwww'], clock: ['gear', 'mask', 'gears', 'pppp'],
  vampire: ['widow', 'hair', 'cape', '....'], ghost: ['sheet', 'ghost', 'wisp', '....'], lich: ['crown', 'skull', 'robe', 'wwgw'],
  merchant: ['turban', 'hair', 'coat', 'gg..'], scholar: ['cap', 'hair', 'robe', 'pw..'], dragonborn: ['horns', 'hair', 'armor', 'pppw'],
  jester: ['jester', 'hair', 'motley', 'g.g.'],
};
for (const [id, [t, f, b, prop]] of Object.entries(LOOK)) {
  const rows = [...TOP[t], ...FACE[f], ...BODY[b]].map(r => r.padEnd(12, '.').slice(0, 12).split(''));
  prop.split('').forEach((c, k) => { if (c !== '.') rows[8 + k][11] = c; });
  CHIBI_CLASS[id] = '\n' + rows.map(r => r.join('')).join('\n');
}
