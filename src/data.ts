import { NEW_ITEMS, NEW_SKILLS, NEW_SPELLS } from './content';
export interface Stats {
  maxHp: number; maxMp: number;
  atk: number; def: number;   // physical
  mag: number; res: number;   // magical
  spd: number;
  crit: number;      // rating: lowers a turn counter from 7 (see counter())
  critMult: number;  // crit damage multiplier
  evade: number;     // rating: every (7 - evade)th physical attack against you misses
  double: number;    // rating: every (7 - double)th attack strikes twice
  lifesteal: number; // fraction of damage dealt healed
  thorns: number;    // fraction of damage taken reflected
  regen: number;     // hp per hero turn
  mpRegen: number;   // mp per hero turn
  rest: number;      // HP restored after each cleared room (HP never refills on its own; MP refills fully)
  potions: number;   // heal 50% when below 30%
  revives: number;   // come back at 50% hp
  opener: number;    // flat damage to all foes at battle start
  splash: number;    // fraction of hit damage dealt to other foes
  execute: number;   // kill foes below this hp fraction
  rage: number;      // atk bonus below 50% hp
}

/** Rating -> "every Nth" (0 = never). Deterministic replacement for chance stats. */
export const every = (rating: number) => (rating > 0 ? Math.max(2, 7 - rating) : 0);
/** Turn counter for a +rating: counts down from 7. 2+ = every Nth; past that it flips negative:
 *  -N = N in a row, then one miss (6 -> -2, 7 -> -3...). 0 = never. */
export const counter = (rating: number) => (rating <= 0 ? 0 : rating <= 5 ? 7 - rating : 4 - rating);
/** Does the k-th event (1-based) proc for this rating? */
export const procs = (rating: number, k: number) => {
  const c = counter(rating);
  return c === 0 ? false : c > 0 ? k % c === 0 : k % (1 - c) !== 0;
};
export const counterText = (rating: number) => {
  const c = counter(rating);
  return c === 0 ? 'never' : c > 0 ? `every ${c}${c === 2 ? 'nd' : c === 3 ? 'rd' : 'th'}` : `${-c} in a row, then 1 miss`;
};

export type Spell = string;
export type Flag = 'powerStrike' | 'secondWind' | 'firstStrike' | 'lastStand' | 'ward' | `sp:${string}`;

// ---------- interactions ----------
/** Statuses on foes. They react with each other (see REACTIONS) and with keystone specs. */
export type Status = 'burn' | 'chill' | 'shock' | 'poison' | 'bleed' | 'wet' | 'oil' | 'mark';
export const STATUS_INFO: Record<Status, { name: string; icon: string; color: string; desc: string }> = {
  burn: { name: 'Burn', icon: '🔥', color: '#ff8a3c', desc: 'Takes its stacks as damage each turn, then halves.' },
  chill: { name: 'Chill', icon: '❄', color: '#8ae0ff', desc: '-10% speed per stack. 5 stacks: Frozen (skips a turn, takes +50% from hits).' },
  shock: { name: 'Shock', icon: '⚡', color: '#ffe14a', desc: 'Next hit it takes deals +15% per stack.' },
  poison: { name: 'Poison', icon: '☠', color: '#8ae05a', desc: 'Takes its stacks as damage each turn. Never fades.' },
  bleed: { name: 'Bleed', icon: '🩸', color: '#ff5a7a', desc: 'Takes its stacks as damage whenever it attacks, then loses one.' },
  wet: { name: 'Wet', icon: '💧', color: '#4ab0ff', desc: 'Primes Chill (instant freeze), Shock (arcs to every wet foe) and puts out Burn (steam blinds).' },
  oil: { name: 'Oil', icon: '🛢', color: '#c0a060', desc: 'Burn on an oiled foe explodes for 5x (oil + burn), splashing half to the others.' },
  mark: { name: 'Mark', icon: '◎', color: '#ff5ad0', desc: 'Takes +10% damage from everything per stack (max 10).' },
};
export const REACTIONS = [
  ['Explosion', 'Burn + Oil', 'Big blast on the target, half to every other foe.'],
  ['Steam', 'Burn + Wet', 'Puts the fire out and blinds: its next attack misses. Then it can\'t be blinded or frozen for 2 turns (bosses 3).'],
  ['Thaw', 'Burn + Chill', 'Melts the chill for a burst of 3x chill + burn damage.'],
  ['Freeze', 'Chill + Wet', 'Frozen at once: skips its next turn. Then it can\'t be frozen or blinded for 2 turns (bosses 3).'],
  ['Conduct', 'Shock + Wet', 'Arcs 4x shock damage to every wet foe.'],
  ['Toxic smoke', 'Poison + Burn', 'Half its poison spreads to every other foe.'],
  ['Shatter', 'Hit on Frozen', 'Hits deal +50% and break the ice.'],
] as const;

export type Src = 'flat' | 'atk' | 'mag' | 'def' | 'res' | 'maxHp' | 'spd' | 'amt' | 'gold' | 'xp' | 'barrier' | 'missing' | 'mp';
export type Who = 'target' | 'all' | 'others' | 'lowest' | 'highest';
export type Act =
  | { k: 'st'; s: Status; n: number; to?: Who }
  | { k: 'dmg'; src: Src; x: number; to?: Who; magic?: boolean }
  | { k: 'heal'; src: Src; x: number }
  | { k: 'bar'; src: Src; x: number }
  | { k: 'mp'; n: number }
  | { k: 'buff'; stat: 'atk' | 'mag' | 'def' | 'res' | 'spd'; n: number }
  | { k: 'gold'; n: number };
/** start: battle begins; turn: each hero turn; hit/crit: weapon hits; cast: after a spell; kill: a foe falls;
 *  hurt: you take damage; block: a blow is fully absorbed; evade: you dodge; react: any reaction fires;
 *  low: first time each battle you drop under 50% HP; clear: room cleared; loop: spell rotation restarts. */
export type Trig = 'start' | 'turn' | 'hit' | 'crit' | 'cast' | 'kill' | 'hurt' | 'block' | 'evade' | 'react' | 'low' | 'clear' | 'loop';
export interface Fx { on: Trig; n?: number; if?: Status; do: Act[]; say?: string }
/** Keystones: rule-bending effects handled directly by the sim. */
export type Spec =
  | 'piggy' | 'tome' | 'glass' | 'bloodmagic' | 'overflow' | 'bash' | 'echo' | 'pyro' | 'hydra' | 'domino' | 'snowball'
  | 'luckycat' | 'ouro' | 'prism' | 'hourglass' | 'contagion' | 'alchemy' | 'mirror' | 'frostbite' | 'chain' | 'venomblood'
  | 'stormheart' | 'leech' | 'tidal' | 'hoard' | 'martyr' | 'pack' | 'kiln' | 'grudge' | 'focus' | 'spite' | 'sage';

export interface SpellDef { name: string; mp: number; acts?: Act[]; desc?: string }
export const SPELLS: Record<Spell, SpellDef> = {
  missile: { name: 'Magic Missile', mp: 4 },
  bolt: { name: 'Lightning Bolt', mp: 8 },
  fireball: { name: 'Fireball', mp: 12 },
  frost: { name: 'Frost Nova', mp: 9 },
  heal: { name: 'Heal', mp: 8 },
  drain: { name: 'Drain Life', mp: 7 },
  shield: { name: 'Arcane Shield', mp: 6 },
};

export type ClassId = 'knight' | 'rogue' | 'mage' | 'cleric' | 'ranger' | 'berserker' | 'monk' | 'warlock';
export interface HeroClass { id: ClassId; name: string; ability: string; desc: string; color: string; stats: Partial<Stats> }
export const CLASSES: HeroClass[] = [
  { id: 'knight', name: 'Knight', ability: 'Bulwark', desc: 'Take 40% less damage. Each hit you take gives +1 DEF and +1 RES for the room.', color: '#8fb3d9', stats: { maxHp: 10, def: 3 } },
  { id: 'rogue', name: 'Rogue', ability: 'Backstab', desc: 'Your first hit in each room, and the first hit after every kill, deals 4x damage.', color: '#7cc47f', stats: { spd: 3, crit: 1 } },
  { id: 'mage', name: 'Mage', ability: 'Arcane Flow', desc: 'Knows Magic Missile. Spells cost half MP, and you cast up to 2 spells each turn.', color: '#a58cf0', stats: { maxMp: 15, mag: 4 } },
  { id: 'cleric', name: 'Cleric', ability: 'Devotion', desc: 'Heal 3% of max HP every turn, and 15% whenever a foe falls.', color: '#f0d27a', stats: { res: 3, maxHp: 5, rest: 6 } },
  { id: 'ranger', name: 'Ranger', ability: 'Volley', desc: 'Opens every battle, then every 3rd turn, with an ATK shot at every foe.', color: '#6fcfb5', stats: { atk: 2, spd: 2 } },
  { id: 'berserker', name: 'Berserker', ability: 'Frenzy', desc: 'Every hit adds +2 ATK for the room. Below half HP, every attack strikes twice.', color: '#e0705f', stats: { atk: 3, maxHp: 5 } },
  { id: 'monk', name: 'Monk', ability: 'Flow', desc: 'Every attack strikes twice.', color: '#e8a25a', stats: { spd: 2, evade: 1 } },
  { id: 'warlock', name: 'Warlock', ability: 'Siphon', desc: 'Heal 30% of all damage you deal. Every status you apply gets +1 stack.', color: '#c46fd6', stats: { mag: 3, maxMp: 5 } },
];

export interface Mod {
  id: string; name: string; glyph: string; cost: number; desc: string;
  stats?: Partial<Stats>; flags?: Flag[]; fx?: Fx[]; spec?: Spec[];
}

export const BASE: Stats = {
  maxHp: 40, maxMp: 15, atk: 6, def: 0, mag: 5, res: 0, spd: 10, crit: 0, critMult: 2, evade: 0, double: 0,
  lifesteal: 0, thorns: 0, regen: 0, mpRegen: 0, rest: 0, potions: 0, revives: 0, opener: 0, splash: 0, execute: 0, rage: 0,
};

export const BUDGET = { gold: 120, xp: 40 };
export const DAILY_ROOMS = 5;
export const PRICE_SWING = 0.3;
export const SHOP_SIZE = { items: 10, skills: 10 };

// After each cleared room the player picks one of these
export const purse = (n: number) => ({ gold: 10 + 5 * n, xp: 3 + n });
export const skipBonus = (n: number) => 1000 + 500 * n;

// Score. Weights are deliberately "odd" so different runs almost never tie.
export const SCORE = {
  room: 1000,         // x room number per clear
  boss: 10000,        // per boss room cleared
  kill: 250,
  damage: 7,          // per point of damage dealt (overkill counts)
  pace: 31,           // per hero action under pacePar in a cleared room
  pacePar: 50,
  vitality: 13,       // per HP left when each room is cleared
  gold: 41, xp: 113, hp: 29, mp: 17, // leftovers at the end of the run
};

const m = (id: string, name: string, glyph: string, cost: number, desc: string, stats?: Partial<Stats>, flags?: Flag[], fx?: Fx[]): Mod =>
  ({ id, name, glyph, cost, desc, stats, flags, fx });

// 40 items, gold 15..90: few, expensive, powerful
export const ITEMS: Mod[] = [
  m('dagger', 'Dagger', ')', 15, '+5 ATK', { atk: 5 }),
  m('ration', 'Food Ration', ':', 15, '+12 Rest', { rest: 12 }),
  m('warding', 'Charm of Warding', '"', 15, '+7 RES', { res: 7 }),
  m('hood', 'Hood of Wisdom', ']', 15, '+20 MP, +2 RES', { maxMp: 20, res: 2 }),
  m('leather', 'Leather Armor', ']', 18, '+5 DEF', { def: 5 }),
  m('wand0', 'Apprentice Wand', '/', 18, '+5 MAG, +12 MP', { mag: 5, maxMp: 12 }),
  m('herbs', 'Healing Herbs', ',', 21, '+3 HP per turn, +5 Rest', { regen: 3, rest: 5 }),
  m('potion', 'Healing Potion', '!', 24, '1 potion: heal 50% below 30%', { potions: 1 }),
  m('charm', 'Lucky Charm', '*', 27, 'Crit +2', { crit: 2 }),
  m('mace', 'Mace', ')', 27, '+8 ATK, +8 HP', { atk: 8, maxHp: 8 }),
  m('ring', 'Ring of Vigor', '=', 30, '+50 HP', { maxHp: 50 }),
  m('robe', 'Mage Robe', ']', 30, '+7 RES, +25 MP, +2 DEF', { res: 7, maxMp: 25, def: 2 }),
  m('knives', 'Throwing Knives', ')', 33, 'Battle start: 15 dmg + Bleed 2 to all', { opener: 15 }, undefined, [{ on: 'start', do: [{ k: 'st', s: 'bleed', n: 2, to: 'all' }] }]),
  m('sword', 'Long Sword', ')', 36, '+13 ATK', { atk: 13 }),
  m('gauntlet', 'Spiked Gauntlets', '[', 36, '+5 ATK, reflect 35%', { atk: 5, thorns: 0.35 }),
  m('bandolier', 'Potion Bandolier', '!', 42, '2 potions', { potions: 2 }),
  m('chain', 'Chain Mail', ']', 42, '+10 DEF, +25 HP', { def: 10, maxHp: 25 }),
  m('boots', 'Boots of Haste', '[', 45, '+8 SPD', { spd: 8 }),
  m('elixir', 'Elixir of Life', '!', 45, '+5 HP per turn, +25 HP', { regen: 5, maxHp: 25 }),
  m('cloak', 'Elven Cloak', '[', 48, 'Evade +2', { evade: 2 }),
  m('rapier', 'Rapier', ')', 48, '+8 ATK, +4 SPD, crit +1', { atk: 8, spd: 4, crit: 1 }),
  m('crossbow', 'Crossbow', '}', 51, 'Battle start: 35 dmg + Mark 1 to all', { opener: 35 }, undefined, [{ on: 'start', do: [{ k: 'st', s: 'mark', n: 1, to: 'all' }] }]),
  m('thorn', 'Thorned Shield', ']', 54, '+5 DEF, reflect 100%', { def: 5, thorns: 1 }),
  m('sorcery', 'Ring of Sorcery', '=', 54, '+10 MAG, +2 MP per turn', { mag: 10, mpRegen: 2 }),
  m('pendant', 'Ruby Pendant', '"', 57, '+150% crit damage, crit +1', { critMult: 1.5, crit: 1 }),
  m('fang', 'Vampire Fang', '/', 60, '45% lifesteal. Hits Bleed 1', { lifesteal: 0.45 }, undefined, [{ on: 'hit', do: [{ k: 'st', s: 'bleed', n: 1 }] }]),
  m('tower', 'Tower Shield', ']', 60, '+15 DEF, +25 HP, -2 SPD', { def: 15, maxHp: 25, spd: -2 }),
  m('axe', 'Battle Axe', ')', 66, '+25 ATK, -3 SPD', { atk: 25, spd: -3 }),
  m('brand', 'Flame Brand', ')', 66, '+8 ATK, 70% splash. Hits Burn 2', { atk: 8, splash: 0.7 }, undefined, [{ on: 'hit', do: [{ k: 'st', s: 'burn', n: 2 }] }]),
  m('wand', 'Wand of Lightning', '/', 69, 'Battle start: 55 dmg + Shock 2 to all', { opener: 55 }, undefined, [{ on: 'start', do: [{ k: 'st', s: 'shock', n: 2, to: 'all' }] }]),
  m('helm', 'Berserker Helm', ']', 72, '+5 ATK, +100% ATK below 50% HP', { atk: 5, rage: 1 }),
  m('shadow', 'Cloak of Shadows', '[', 72, 'Evade +3, act first', { evade: 3 }, ['firstStrike']),
  m('plate', 'Plate Armor', ']', 75, '+20 DEF, -2 SPD', { def: 20, spd: -2 }),
  m('crown', 'Crown of Thorns', '^', 78, 'Reflect 150%, +35 HP', { thorns: 1.5, maxHp: 35 }),
  m('power', 'Gauntlets of Power', '[', 78, '+18 ATK, crit +1', { atk: 18, crit: 1 }),
  m('mithril', 'Mithril Coat', ']', 81, '+15 DEF, +8 RES, +25 HP', { def: 15, res: 8, maxHp: 25 }),
  m('staff', 'Archmage Staff', '/', 84, '+18 MAG, +35 MP', { mag: 18, maxMp: 35 }),
  m('dragon', 'Dragonscale Shield', ']', 87, '+18 DEF, reflect 50%, +25 HP', { def: 18, thorns: 0.5, maxHp: 25 }),
  m('vorpal', 'Vorpal Blade', ')', 90, '+15 ATK, kill foes below 30%', { atk: 15, execute: 0.3 }),
  m('amulet', 'Amulet of Yendor', '"', 90, 'Revive once at 50% HP, +20 HP', { revives: 1, maxHp: 20 }),
];

// 40 skills, xp 6..36
export const SKILLS: Mod[] = [
  m('tough', 'Toughness', '+', 6, '+25 HP', { maxHp: 25 }),
  m('grit', 'Grit', '+', 6, '+3 DEF, +3 RES', { def: 3, res: 3 }),
  m('missile', 'Magic Missile', '+', 9, 'Spell (4 MP): 1.3x MAG to one foe', {}, ['sp:missile']),
  m('precision', 'Precision', '+', 9, 'Crit +1', { crit: 1 }),
  m('manaflow', 'Mana Flow', '+', 9, '+2 MP per turn', { mpRegen: 2 }),
  m('brawler', 'Brawler', '+', 9, '+5 ATK', { atk: 5 }),
  m('quick', 'Quickness', '+', 12, '+5 SPD', { spd: 5 }),
  m('meditate', 'Meditation', '+', 12, '+15 Rest', { rest: 15 }),
  m('hide', 'Thick Hide', '+', 12, '+45 HP', { maxHp: 45 }),
  m('training', 'Weapon Training', '+', 12, '+8 ATK', { atk: 8 }),
  m('ironskin', 'Iron Skin', '+', 15, '+8 DEF', { def: 8 }),
  m('keen', 'Keen Eye', '+', 15, 'Crit +2', { crit: 2 }),
  m('arcane', 'Arcane Mind', '+', 15, '+8 MAG, +20 MP', { mag: 8, maxMp: 20 }),
  m('retaliate', 'Retaliate', '+', 15, 'Reflect 60%', { thorns: 0.6 }),
  m('pstrike', 'Power Strike', '+', 18, 'Every 3rd attack x3', {}, ['powerStrike']),
  m('endure', 'Endurance', '+', 18, '+75 HP', { maxHp: 75 }),
  m('wall', 'Shield Wall', '+', 18, '+10 DEF, +12 HP, -2 SPD', { def: 10, maxHp: 12, spd: -2 }),
  m('spellward', 'Spell Ward', '+', 18, '+12 RES', { res: 12 }),
  m('deadly', 'Deadly Aim', '+', 18, '+150% crit damage', { critMult: 1.5 }),
  m('regen', 'Regeneration', '+', 21, '+5 HP per turn', { regen: 5 }),
  m('ambi', 'Ambidextrous', '+', 21, 'Double +2', { double: 2 }),
  m('heal', 'Heal', '+', 21, 'Spell (8 MP): heal 3x MAG + 10 below 45%', {}, ['sp:heal']),
  m('cleave', 'Cleave', '+', 21, '80% splash', { splash: 0.8 }),
  m('wind', 'Second Wind', '+', 24, 'Each battle: heal 50% once below 25%', {}, ['secondWind']),
  m('evade', 'Evasion', '+', 24, 'Evade +2', { evade: 2 }),
  m('frost', 'Frost Nova', '+', 24, 'Spell (9 MP): 1x MAG + Chill 2 to all, slows them', {}, ['sp:frost']),
  m('drain', 'Drain Life', '+', 24, 'Spell (7 MP): 1.6x MAG, heals you', {}, ['sp:drain']),
  m('ambush', 'Ambush', '+', 27, 'Always act first, +3 SPD', { spd: 3 }, ['firstStrike']),
  m('flurry', 'Flurry', '+', 27, 'Double +3', { double: 3 }),
  m('assassin', 'Assassinate', '+', 27, 'Kill foes below 25%', { execute: 0.25 }),
  m('bolt', 'Lightning Bolt', '+', 27, 'Spell (8 MP): 2.6x MAG + Shock 3 to one foe', {}, ['sp:bolt']),
  m('berserk', 'Berserk', '+', 30, '+150% ATK below 50% HP', { rage: 1.5 }),
  m('laststand', 'Last Stand', '+', 30, 'Each battle: survive a lethal hit at 1 HP', {}, ['lastStand']),
  m('vamp', 'Vampirism', '+', 30, '45% lifesteal', { lifesteal: 0.45 }),
  m('shield', 'Arcane Shield', '+', 30, 'Spell (6 MP): battle start, absorb 4x MAG', {}, ['sp:shield']),
  m('giant', "Giant's Strength", '+', 33, '+20 ATK', { atk: 20 }),
  m('fireball', 'Fireball', '+', 36, 'Spell (12 MP): 1.6x MAG + Burn 3 to all', {}, ['sp:fireball']),
  m('trance', 'Battle Trance', '+', 36, '+10 SPD, crit +2', { spd: 10, crit: 2 }),
  m('ward', 'Holy Ward', '+', 36, 'Each battle: block first 3 hits, +8 DEF', { def: 8 }, ['ward']),
  m('phoenix', 'Phoenix Soul', '+', 36, 'Revive once at 50% HP', { revives: 1 }),
];

ITEMS.push(...NEW_ITEMS);
SKILLS.push(...NEW_SKILLS);
Object.assign(SPELLS, NEW_SPELLS);

export type Ability = 'swift' | 'poison' | 'drain' | 'regen' | 'enrage' | 'bolt' | 'heal' | 'breath' | 'ethereal' | 'armored';
export const ABILITY_DESC: Record<Ability, string> = {
  swift: 'evades every 6th blow', poison: 'poisons', drain: 'drains life', regen: 'regenerates', enrage: 'enrages',
  bolt: 'casts bolts', heal: 'heals allies', breath: 'breathes fire', ethereal: 'magic attacks', armored: 'armored',
};

export interface MonsterType {
  ch: string; name: string; hp: number; atk: number; def: number; mag: number; res: number; spd: number; abil: Ability[]; minRoom: number; art: string[];
}

export const MONSTERS: MonsterType[] = [
  { ch: 'r', name: 'rat', hp: 8, atk: 3, def: 0, mag: 0, res: 0, spd: 12, abil: ['swift'], minRoom: 1, art: ['', ' (\\_/)', '~( r )>'] },
  { ch: 'k', name: 'kobold', hp: 12, atk: 4, def: 0, mag: 0, res: 1, spd: 10, abil: [], minRoom: 1, art: [' k ', '/|\\-', '/ \\'] },
  { ch: 'b', name: 'bat', hp: 9, atk: 3, def: 0, mag: 0, res: 0, spd: 16, abil: ['swift'], minRoom: 1, art: ['/\\ /\\', '  b  ', ''] },
  { ch: 'j', name: 'jackal', hp: 11, atk: 5, def: 0, mag: 0, res: 0, spd: 13, abil: [], minRoom: 2, art: ['    _j', '~(___)', ' // \\\\'] },
  { ch: 'h', name: 'hobgoblin', hp: 18, atk: 6, def: 1, mag: 0, res: 1, spd: 9, abil: [], minRoom: 3, art: [' (h)', '-/|\\', ' / \\'] },
  { ch: 'g', name: 'goblin shaman', hp: 12, atk: 3, def: 0, mag: 7, res: 3, spd: 10, abil: ['bolt', 'heal'], minRoom: 3, art: [' (g)~', '-/|\\', ' / \\'] },
  { ch: 'S', name: 'snake', hp: 14, atk: 7, def: 1, mag: 0, res: 1, spd: 14, abil: ['poison'], minRoom: 4, art: ['   _S', '  ( )', '~~~~/'] },
  { ch: 'o', name: 'orc', hp: 24, atk: 8, def: 2, mag: 0, res: 1, spd: 9, abil: ['enrage'], minRoom: 5, art: [' [o]', '-/#\\-', ' / \\'] },
  { ch: 'Z', name: 'zombie', hp: 34, atk: 7, def: 2, mag: 0, res: 4, spd: 6, abil: ['poison'], minRoom: 7, art: [' (Z)', '--|--', ' / \\'] },
  { ch: 'C', name: 'centaur', hp: 28, atk: 10, def: 2, mag: 4, res: 2, spd: 13, abil: ['swift'], minRoom: 10, art: ['    C/', '   /|', '~(___)', ' /| |\\'] },
  { ch: 'T', name: 'troll', hp: 45, atk: 12, def: 3, mag: 0, res: 2, spd: 8, abil: ['regen'], minRoom: 13, art: [' (TT)', '/|##|\\', ' |  |', ' /  \\'] },
  { ch: 'W', name: 'wraith', hp: 30, atk: 13, def: 4, mag: 12, res: 8, spd: 12, abil: ['ethereal', 'drain'], minRoom: 16, art: [' .W.', '(   )', ' \\~~/', '  ~~'] },
  { ch: 'V', name: 'vampire', hp: 50, atk: 15, def: 4, mag: 10, res: 5, spd: 11, abil: ['drain'], minRoom: 20, art: [' /V\\', '/(V)\\', ' / \\'] },
];

export const BOSSES: MonsterType[] = [
  { ch: 'G', name: 'goblin king', hp: 60, atk: 9, def: 2, mag: 8, res: 3, spd: 10, abil: ['heal', 'enrage'], minRoom: 5, art: [' vVv', ' (G)', '/|#|\\', ' | |', ' / \\'] },
  { ch: 'O', name: 'ogre', hp: 90, atk: 13, def: 3, mag: 0, res: 1, spd: 7, abil: ['enrage'], minRoom: 5, art: ['  ___', ' ( O )', '/|###|\\', ' |###|', ' /   \\'] },
  { ch: 'X', name: 'xorn', hp: 110, atk: 16, def: 9, mag: 0, res: 6, spd: 9, abil: ['armored'], minRoom: 5, art: [' /X X\\', '| XXX |', ' \\___/', ' /| |\\'] },
  { ch: 'M', name: 'minotaur', hp: 100, atk: 15, def: 4, mag: 0, res: 2, spd: 9, abil: ['enrage'], minRoom: 5, art: ['  \\_M_/', '  ( oo )', ' /|####|\\', '  |#  #|', '  /    \\'] },
  { ch: 'L', name: 'lich', hp: 75, atk: 17, def: 3, mag: 20, res: 10, spd: 11, abil: ['bolt', 'drain'], minRoom: 5, art: ['  _L_', ' (x x)', '/|~~~|\\', ' |~~~|', ' /___\\'] },
  { ch: 'D', name: 'dragon', hp: 140, atk: 19, def: 6, mag: 16, res: 6, spd: 10, abil: ['breath'], minRoom: 5, art: ['      __/D\\', ' /\\  /  __/', '/  \\/  (', '\\_/\\  __)', '   /_/ \\_'] },
];

export const HERO_ART = ['\\ @', ' \\|\\', '  / \\'];

export const BOSS_NAMES = ['Grubnash', 'Morwick', 'Vexa', 'Throg', 'Skarn', 'Ilmenor', 'Belzug', 'Quorra', 'Haldrek', 'Nyx', 'Ozric', 'Fenwyth', 'Krull', 'Zebulon', 'Mardok', 'Ysolde'];
export const BOSS_EPITHETS = ['the Cruel', 'the Unwashed', 'the Hungry', 'the Ancient', 'Bonegnawer', 'the Hollow', 'of the Deep', 'the Patient', 'Ironhide', 'the Mad', 'Gravecaller', 'the Gilded'];
export const HERO_NAMES = ['Rodney', 'Brin', 'Tamsin', 'Oswin', 'Mira', 'Corvin', 'Elsbet', 'Garrick', 'Wren', 'Ulric', 'Isolde', 'Fennick'];

// 3-char box icons for skills (items use their glyph)
export const SKILL_ICON: Record<string, string> = {
  tough: '<3', grit: '[+]', missile: '-*', precision: '.:.', manaflow: '~o~', brawler: '/+',
  quick: '>>', meditate: '(o)', hide: '<3+', training: '/++', ironskin: '[#]', keen: '(*)',
  arcane: '{o}', retaliate: '<|>', pstrike: '!!!', endure: '<3!', wall: '[=]', spellward: '{+}', deadly: '-*-',
  regen: '+~', ambi: '//', heal: '+o+', cleave: '\\_/', wind: '~~~', evade: '~)', frost: '*#*',
  drain: 'v~', ambush: '!>', flurry: '///', assassin: 'x_x', bolt: '-z-', berserk: '>:(', laststand: '|1|',
  vamp: 'v^v', shield: '(O)', giant: 'ooo', fireball: '*@*', trance: '>*<',
  ward: '(+)', phoenix: '^v^',
};
