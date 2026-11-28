export interface Stats {
  maxHp: number; atk: number; def: number; spd: number;
  crit: number;      // chance 0..1
  critMult: number;  // crit damage multiplier
  dodge: number;     // 0..1
  lifesteal: number; // fraction of damage dealt healed
  thorns: number;    // fraction of damage taken reflected
  regen: number;     // hp per hero turn
  restHeal: number;  // fraction of maxHp healed between rooms
  potions: number;   // heal 50% when below 30%
  revives: number;   // come back at 50% hp
  opener: number;    // flat damage to all foes at battle start
  splash: number;    // fraction of hit damage dealt to other foes
  double: number;    // chance of an extra attack
  execute: number;   // kill foes below this hp fraction
  rage: number;      // atk bonus below 50% hp
}

export type Flag = 'powerStrike' | 'secondWind' | 'firstStrike' | 'fireball' | 'lastStand' | 'ward';

export interface Mod {
  id: string; name: string; glyph: string; cost: number; desc: string;
  stats?: Partial<Stats>; flags?: Flag[];
}

export const BASE: Stats = {
  maxHp: 40, atk: 6, def: 0, spd: 10, crit: 0.05, critMult: 2, dodge: 0, lifesteal: 0, thorns: 0, regen: 0,
  restHeal: 0.15, potions: 0, revives: 0, opener: 0, splash: 0, double: 0, execute: 0, rage: 0,
};

export const BUDGET = { gold: 40, xp: 14 };
export const DAILY_ROOMS = 5;
export const reward = (n: number) => ({ gold: 10 + 2 * n, xp: 3 + n });
export const SHOP_SIZE = { items: 10, skills: 10 };

const m = (id: string, name: string, glyph: string, cost: number, desc: string, stats?: Partial<Stats>, flags?: Flag[]): Mod =>
  ({ id, name, glyph, cost, desc, stats, flags });

// 40 items, gold 5..30
export const ITEMS: Mod[] = [
  m('dagger', 'Dagger', ')', 5, '+2 ATK', { atk: 2 }),
  m('ration', 'Food Ration', ':', 5, '+10% rest heal', { restHeal: 0.1 }),
  m('buckler', 'Wooden Buckler', ']', 5, '+1 DEF, +5 HP', { def: 1, maxHp: 5 }),
  m('cap', 'Leather Cap', ']', 5, '+8 HP', { maxHp: 8 }),
  m('leather', 'Leather Armor', ']', 6, '+2 DEF', { def: 2 }),
  m('torch', 'Torch', '~', 6, '+1 ATK, +1 SPD', { atk: 1, spd: 1 }),
  m('herbs', 'Healing Herbs', ',', 7, '+1 HP per turn', { regen: 1 }),
  m('potion', 'Healing Potion', '!', 8, '1 potion: heal 50% below 30%', { potions: 1 }),
  m('charm', 'Lucky Charm', '*', 9, '+10% crit', { crit: 0.1 }),
  m('mace', 'Mace', ')', 9, '+3 ATK, +3 HP', { atk: 3, maxHp: 3 }),
  m('ring', 'Ring of Vigor', '=', 10, '+20 HP', { maxHp: 20 }),
  m('studded', 'Studded Leather', ']', 10, '+3 DEF, +5 HP', { def: 3, maxHp: 5 }),
  m('knives', 'Throwing Knives', ')', 11, 'Battle start: 6 dmg to all', { opener: 6 }),
  m('sword', 'Long Sword', ')', 12, '+5 ATK', { atk: 5 }),
  m('gauntlet', 'Spiked Gauntlets', '[', 12, '+2 ATK, reflect 15%', { atk: 2, thorns: 0.15 }),
  m('bandolier', 'Potion Bandolier', '!', 14, '2 potions', { potions: 2 }),
  m('chain', 'Chain Mail', ']', 14, '+4 DEF, +10 HP', { def: 4, maxHp: 10 }),
  m('boots', 'Boots of Haste', '[', 15, '+4 SPD', { spd: 4 }),
  m('elixir', 'Elixir of Life', '!', 15, '+2 HP per turn, +10 HP', { regen: 2, maxHp: 10 }),
  m('cloak', 'Elven Cloak', '[', 16, '+15% dodge', { dodge: 0.15 }),
  m('rapier', 'Rapier', ')', 16, '+3 ATK, +2 SPD, +5% crit', { atk: 3, spd: 2, crit: 0.05 }),
  m('crossbow', 'Crossbow', '}', 17, 'Battle start: 15 dmg to all', { opener: 15 }),
  m('thorn', 'Thorned Shield', ']', 18, '+2 DEF, reflect 40%', { def: 2, thorns: 0.4 }),
  m('regring', 'Ring of Mending', '=', 18, '+3 HP per turn', { regen: 3 }),
  m('pendant', 'Ruby Pendant', '"', 19, '+75% crit damage, +5% crit', { critMult: 0.75, crit: 0.05 }),
  m('fang', 'Vampire Fang', '/', 20, '20% lifesteal', { lifesteal: 0.2 }),
  m('tower', 'Tower Shield', ']', 20, '+6 DEF, +10 HP, -1 SPD', { def: 6, maxHp: 10, spd: -1 }),
  m('axe', 'Battle Axe', ')', 22, '+10 ATK, -2 SPD', { atk: 10, spd: -2 }),
  m('brand', 'Flame Brand', ')', 22, '+3 ATK, 30% splash', { atk: 3, splash: 0.3 }),
  m('wand', 'Wand of Lightning', '/', 23, 'Battle start: 22 dmg to all', { opener: 22 }),
  m('helm', 'Berserker Helm', ']', 24, '+2 ATK, +40% ATK below 50% HP', { atk: 2, rage: 0.4 }),
  m('shadow', 'Cloak of Shadows', '[', 24, '+18% dodge, act first', { dodge: 0.18 }, ['firstStrike']),
  m('plate', 'Plate Armor', ']', 25, '+8 DEF, -1 SPD', { def: 8, spd: -1 }),
  m('crown', 'Crown of Thorns', '^', 26, 'Reflect 60%, +15 HP', { thorns: 0.6, maxHp: 15 }),
  m('power', 'Gauntlets of Power', '[', 26, '+7 ATK, +5% crit', { atk: 7, crit: 0.05 }),
  m('mithril', 'Mithril Coat', ']', 27, '+6 DEF, +5% dodge, +10 HP', { def: 6, dodge: 0.05, maxHp: 10 }),
  m('hourglass', 'Hourglass', '8', 28, '+6 SPD', { spd: 6 }),
  m('dragon', 'Dragonscale Shield', ']', 29, '+7 DEF, reflect 20%, +10 HP', { def: 7, thorns: 0.2, maxHp: 10 }),
  m('vorpal', 'Vorpal Blade', ')', 30, '+6 ATK, kill foes below 15%', { atk: 6, execute: 0.15 }),
  m('amulet', 'Amulet of Yendor', '"', 30, 'Revive once at 50% HP', { revives: 1 }),
];

// 40 skills, xp 2..12
export const SKILLS: Mod[] = [
  m('tough', 'Toughness', '+', 2, '+10 HP', { maxHp: 10 }),
  m('grit', 'Grit', '+', 2, '+1 DEF', { def: 1 }),
  m('firstaid', 'First Aid', '+', 2, '+8% rest heal', { restHeal: 0.08 }),
  m('precision', 'Precision', '+', 3, '+6% crit', { crit: 0.06 }),
  m('footwork', 'Footwork', '+', 3, '+5% dodge', { dodge: 0.05 }),
  m('brawler', 'Brawler', '+', 3, '+2 ATK', { atk: 2 }),
  m('quick', 'Quickness', '+', 4, '+2 SPD', { spd: 2 }),
  m('meditate', 'Meditation', '+', 4, '+15% rest heal', { restHeal: 0.15 }),
  m('hide', 'Thick Hide', '+', 4, '+18 HP', { maxHp: 18 }),
  m('training', 'Weapon Training', '+', 4, '+3 ATK', { atk: 3 }),
  m('ironskin', 'Iron Skin', '+', 5, '+3 DEF', { def: 3 }),
  m('keen', 'Keen Eye', '+', 5, '+12% crit', { crit: 0.12 }),
  m('thirst', 'Bloodthirst', '+', 5, '8% lifesteal', { lifesteal: 0.08 }),
  m('retaliate', 'Retaliate', '+', 5, 'Reflect 25%', { thorns: 0.25 }),
  m('pstrike', 'Power Strike', '+', 6, 'Every 3rd attack x2.5', {}, ['powerStrike']),
  m('endure', 'Endurance', '+', 6, '+30 HP', { maxHp: 30 }),
  m('wall', 'Shield Wall', '+', 6, '+4 DEF, +5 HP, -1 SPD', { def: 4, maxHp: 5, spd: -1 }),
  m('deadly', 'Deadly Aim', '+', 6, '+75% crit damage', { critMult: 0.75 }),
  m('regen', 'Regeneration', '+', 7, '+2 HP per turn', { regen: 2 }),
  m('ambi', 'Ambidextrous', '+', 7, '25% chance to strike twice', { double: 0.25 }),
  m('herbal', 'Herbalism', '+', 7, '1 potion, +5% rest heal', { potions: 1, restHeal: 0.05 }),
  m('cleave', 'Cleave', '+', 7, '35% splash', { splash: 0.35 }),
  m('wind', 'Second Wind', '+', 8, 'Each battle: heal 30% once below 25%', {}, ['secondWind']),
  m('evade', 'Evasion', '+', 8, '+12% dodge', { dodge: 0.12 }),
  m('sprint', 'Sprint', '+', 8, '+4 SPD', { spd: 4 }),
  m('sharp', 'Sharpshooter', '+', 8, 'Battle start: 12 dmg to all', { opener: 12 }),
  m('ambush', 'Ambush', '+', 9, 'Always act first, +1 SPD', { spd: 1 }, ['firstStrike']),
  m('flurry', 'Flurry', '+', 9, '40% chance to strike twice', { double: 0.4 }),
  m('assassin', 'Assassinate', '+', 9, 'Kill foes below 15%', { execute: 0.15 }),
  m('berserk', 'Berserk', '+', 10, '+60% ATK below 50% HP', { rage: 0.6 }),
  m('laststand', 'Last Stand', '+', 10, 'Each battle: survive a lethal hit at 1 HP', {}, ['lastStand']),
  m('vamp', 'Vampirism', '+', 10, '20% lifesteal', { lifesteal: 0.2 }),
  m('fortify', 'Fortify', '+', 10, '+7 DEF', { def: 7 }),
  m('execute', 'Executioner', '+', 11, 'Kill foes below 25%', { execute: 0.25 }),
  m('whirl', 'Whirlwind', '+', 11, '60% splash', { splash: 0.6 }),
  m('giant', "Giant's Strength", '+', 11, '+8 ATK', { atk: 8 }),
  m('fireball', 'Fireball', '+', 12, 'Battle start: big blast to all', {}, ['fireball']),
  m('trance', 'Battle Trance', '+', 12, '+5 SPD, +10% crit', { spd: 5, crit: 0.1 }),
  m('ward', 'Holy Ward', '+', 12, 'Each battle: block first 2 hits, +3 DEF', { def: 3 }, ['ward']),
  m('phoenix', 'Phoenix Soul', '+', 12, 'Revive once at 50% HP', { revives: 1 }),
];

export interface MonsterType {
  ch: string; name: string; hp: number; atk: number; def: number; spd: number; minRoom: number; art: string[];
}

export const MONSTERS: MonsterType[] = [
  { ch: 'r', name: 'rat', hp: 8, atk: 3, def: 0, spd: 12, minRoom: 1, art: ['', ' (\\_/)', '~( r )>'] },
  { ch: 'k', name: 'kobold', hp: 12, atk: 4, def: 0, spd: 10, minRoom: 1, art: [' k ', '/|\\-', '/ \\'] },
  { ch: 'b', name: 'bat', hp: 9, atk: 3, def: 0, spd: 16, minRoom: 1, art: ['/\\ /\\', '  b  ', ''] },
  { ch: 'j', name: 'jackal', hp: 11, atk: 5, def: 0, spd: 13, minRoom: 2, art: ['    _j', '~(___)', ' // \\\\'] },
  { ch: 'h', name: 'hobgoblin', hp: 18, atk: 6, def: 1, spd: 9, minRoom: 3, art: [' (h)', '-/|\\', ' / \\'] },
  { ch: 'S', name: 'snake', hp: 14, atk: 7, def: 1, spd: 14, minRoom: 4, art: ['   _S', '  ( )', '~~~~/'] },
  { ch: 'o', name: 'orc', hp: 24, atk: 8, def: 2, spd: 9, minRoom: 5, art: [' [o]', '-/#\\-', ' / \\'] },
  { ch: 'Z', name: 'zombie', hp: 34, atk: 7, def: 2, spd: 6, minRoom: 7, art: [' (Z)', '--|--', ' / \\'] },
  { ch: 'C', name: 'centaur', hp: 28, atk: 10, def: 2, spd: 13, minRoom: 10, art: ['    C/', '   /|', '~(___)', ' /| |\\'] },
  { ch: 'T', name: 'troll', hp: 45, atk: 12, def: 3, spd: 8, minRoom: 13, art: [' (TT)', '/|##|\\', ' |  |', ' /  \\'] },
  { ch: 'W', name: 'wraith', hp: 30, atk: 13, def: 4, spd: 12, minRoom: 16, art: [' .W.', '(   )', ' \\~~/', '  ~~'] },
  { ch: 'V', name: 'vampire', hp: 50, atk: 15, def: 4, spd: 11, minRoom: 20, art: [' /V\\', '/(V)\\', ' / \\'] },
];

export const BOSSES: MonsterType[] = [
  { ch: 'G', name: 'goblin king', hp: 60, atk: 9, def: 2, spd: 10, minRoom: 5, art: [' vVv', ' (G)', '/|#|\\', ' | |', ' / \\'] },
  { ch: 'O', name: 'ogre', hp: 90, atk: 13, def: 3, spd: 7, minRoom: 5, art: ['  ___', ' ( O )', '/|###|\\', ' |###|', ' /   \\'] },
  { ch: 'X', name: 'xorn', hp: 110, atk: 16, def: 6, spd: 9, minRoom: 5, art: [' /X X\\', '| XXX |', ' \\___/', ' /| |\\'] },
  { ch: 'M', name: 'minotaur', hp: 100, atk: 15, def: 4, spd: 9, minRoom: 5, art: ['  \\_M_/', '  ( oo )', ' /|####|\\', '  |#  #|', '  /    \\'] },
  { ch: 'L', name: 'lich', hp: 75, atk: 17, def: 3, spd: 11, minRoom: 5, art: ['  _L_', ' (x x)', '/|~~~|\\', ' |~~~|', ' /___\\'] },
  { ch: 'D', name: 'dragon', hp: 140, atk: 19, def: 6, spd: 10, minRoom: 5, art: ['      __/D\\', ' /\\  /  __/', '/  \\/  (', '\\_/\\  __)', '   /_/ \\_'] },
];

export const HERO_ART = ['\\ @', ' \\|\\', '  / \\'];

export const BOSS_NAMES = ['Grubnash', 'Morwick', 'Vexa', 'Throg', 'Skarn', 'Ilmenor', 'Belzug', 'Quorra', 'Haldrek', 'Nyx', 'Ozric', 'Fenwyth', 'Krull', 'Zebulon', 'Mardok', 'Ysolde'];
export const BOSS_EPITHETS = ['the Cruel', 'the Unwashed', 'the Hungry', 'the Ancient', 'Bonegnawer', 'the Hollow', 'of the Deep', 'the Patient', 'Ironhide', 'the Mad', 'Gravecaller', 'the Gilded'];
export const HERO_NAMES = ['Rodney', 'Brin', 'Tamsin', 'Oswin', 'Mira', 'Corvin', 'Elsbet', 'Garrick', 'Wren', 'Ulric', 'Isolde', 'Fennick'];

// 3-char box icons for skills (items use their glyph)
export const SKILL_ICON: Record<string, string> = {
  tough: '<3', grit: '[+]', firstaid: '+', precision: '.:.', footwork: '~>', brawler: '/+',
  quick: '>>', meditate: '(o)', hide: '<3+', training: '/++', ironskin: '[#]', keen: '(*)',
  thirst: '<~', retaliate: '<|>', pstrike: '!!!', endure: '<3!', wall: '[=]', deadly: '-*-',
  regen: '+~', ambi: '//', herbal: '!+', cleave: '\\_/', wind: '~~~', evade: '~)', sprint: '>>>',
  sharp: '-->', ambush: '!>', flurry: '///', assassin: 'x_x', berserk: '>:(', laststand: '|1|',
  vamp: 'v^v', fortify: '[X]', execute: '-X-', whirl: '@~', giant: 'ooo', fireball: '*@*', trance: '>*<',
  ward: '(+)', phoenix: '^v^',
};
