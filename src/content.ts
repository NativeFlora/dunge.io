// The interacting pool: 100 items and 100 skills built on statuses, reactions, triggers, pets and keystones.
import type { Act, Fx, Mod, Spec, SpellDef, Src, Stats, Status, Trig, Who } from './data';

// ---------- builders ----------
const st = (s: Status, n: number, to: Who = 'target'): Act => ({ k: 'st', s, n, to });
const dmg = (src: Src, x: number, to: Who = 'target', magic = false): Act => ({ k: 'dmg', src, x, to, magic });
const heal = (src: Src, x: number): Act => ({ k: 'heal', src, x });
const bar = (src: Src, x: number): Act => ({ k: 'bar', src, x });
const mp = (n: number): Act => ({ k: 'mp', n });
const buff = (stat: 'atk' | 'mag' | 'def' | 'res' | 'spd', n: number): Act => ({ k: 'buff', stat, n });
const gold = (n: number): Act => ({ k: 'gold', n });
const on = (t: Trig, ...d: Act[]): Fx => ({ on: t, do: d });
const nth = (t: Trig, n: number, ...d: Act[]): Fx => ({ on: t, n, do: d });
const vs = (t: Trig, s: Status, ...d: Act[]): Fx => ({ on: t, if: s, do: d });
const pet = (say: string, ...d: Act[]): Fx => ({ on: 'turn', do: d, say });

type Art = [string, (string | undefined)[]];
export const NEW_ITEM_ART: Record<string, Art> = {};
export const NEW_SKILL_ART: Record<string, [string, string]> = {};
export const MOD_ELEM: Record<string, string> = {};
export const PETS = new Set<string>();

interface Extra { stats?: Partial<Stats>; fx?: Fx[]; spec?: Spec[]; spell?: string }
function I(id: string, name: string, cost: number, desc: string, elem: string, art: Art, x: Extra = {}): Mod {
  NEW_ITEM_ART[id] = art; MOD_ELEM[id] = elem;
  if (x.fx?.some(f => f.say)) PETS.add(id);
  return { id, name, glyph: '*', cost, desc, stats: x.stats, fx: x.fx, spec: x.spec, flags: x.spell ? [`sp:${x.spell}`] : undefined };
}
function K(id: string, name: string, cost: number, desc: string, elem: string, sym: string, x: Extra = {}): Mod {
  NEW_SKILL_ART[id] = [sym, ELEM_COLOR[elem] ?? '#c09a30']; MOD_ELEM[id] = elem;
  if (x.fx?.some(f => f.say)) PETS.add(id);
  return { id, name, glyph: '+', cost, desc, stats: x.stats, fx: x.fx, spec: x.spec, flags: x.spell ? [`sp:${x.spell}`] : undefined };
}

export const ELEM_COLOR: Record<string, string> = {
  fire: '#e8602a', frost: '#3a9ad8', storm: '#c9a420', poison: '#4aa84a', blood: '#c83a5a', water: '#2a7ad8', oil: '#8a6a3a',
  hunt: '#c8407a', pet: '#e07ab0', guard: '#3f6fcf', odd: '#9a5ad8', power: '#c84a52', mana: '#7d52d6', life: '#3aa05a', gold: '#c09a30',
};
// palettes: [main, dark, light, accent]
const P = {
  fire: ['#ff7a3c', '#c8382a', '#ffd84a', '#fff1a8'], frost: ['#8ae0ff', '#3a8ad0', '#e8fbff', '#ffffff'],
  storm: ['#ffe14a', '#8a6ad0', '#fff7c0', '#6cc8ff'], poison: ['#7ae05a', '#3a8a3a', '#d0ff8a', '#c05ad0'],
  blood: ['#ff4a6a', '#8a1a3a', '#ff9aaa', '#ffd84a'], water: ['#4ab0ff', '#2a5ab0', '#bfe8ff', '#ffffff'],
  oil: ['#6a5040', '#2e2218', '#d0a860', '#ffb050'], hunt: ['#c8864a', '#6a4a2a', '#ff5a9a', '#f0e8d8'],
  pink: ['#ff8ac8', '#c04a8a', '#ffd0e8', '#ffffff'], gold: ['#ffd84a', '#b08020', '#fff3a0', '#ff6a6a'],
  steel: ['#c8d4e8', '#6a7a9a', '#ffffff', '#ffd84a'], glass: ['#c8f4ff', '#6ab0d0', '#ffffff', '#ff8ac8'],
  violet: ['#b48aff', '#5a3aa0', '#e8d8ff', '#ffd84a'], green: ['#6ad08a', '#2a7a4a', '#c8ffd8', '#ffd84a'],
} as const;
const pal = (k: keyof typeof P) => [...P[k]];

// ---------- new spells ----------
export const NEW_SPELLS: Record<string, SpellDef> = {
  ember: { name: 'Ember', mp: 5, acts: [dmg('mag', 0.8, 'lowest', true), st('burn', 4, 'lowest')] },
  frostbolt: { name: 'Frostbolt', mp: 6, acts: [dmg('mag', 1, 'lowest', true), st('chill', 2, 'lowest')] },
  spark: { name: 'Spark', mp: 4, acts: [dmg('mag', 0.6, 'lowest', true), st('shock', 2, 'lowest')] },
  toxin: { name: 'Toxin', mp: 5, acts: [st('poison', 4, 'highest')] },
  waterjet: { name: 'Water Jet', mp: 4, acts: [dmg('mag', 0.6, 'lowest', true), st('wet', 2, 'lowest')] },
  tidal: { name: 'Tidal Wave', mp: 10, acts: [dmg('mag', 0.8, 'all', true), st('wet', 2, 'all')] },
  rain: { name: 'Rain Dance', mp: 5, acts: [st('wet', 2, 'all')] },
  chainl: { name: 'Chain Lightning', mp: 11, acts: [dmg('mag', 1, 'all', true), st('shock', 1, 'all')] },
  blizzard: { name: 'Blizzard', mp: 14, acts: [dmg('mag', 1.2, 'all', true), st('chill', 2, 'all')] },
  inferno: { name: 'Inferno', mp: 16, acts: [dmg('mag', 1, 'all', true), st('burn', 5, 'all')] },
  plague: { name: 'Plague', mp: 12, acts: [st('poison', 3, 'all')] },
  hex: { name: 'Hex', mp: 5, acts: [st('mark', 3, 'highest')] },
  bloodlet: { name: 'Hemorrhage', mp: 6, acts: [dmg('mag', 1, 'lowest', true), st('bleed', 4, 'lowest')] },
  slick: { name: 'Slick', mp: 4, acts: [st('oil', 3, 'all')] },
  meteor: { name: 'Meteor', mp: 20, acts: [dmg('mag', 2.6, 'all', true), st('burn', 3, 'all')] },
  mend: { name: 'Mend', mp: 5, acts: [heal('mag', 2)] },
  bubble: { name: 'Bubble', mp: 5, acts: [bar('mag', 2), st('wet', 1, 'all')] },
  thunder: { name: 'Thunderclap', mp: 9, acts: [dmg('mag', 1.8, 'highest', true), st('shock', 3, 'highest')] },
  manaleech: { name: 'Mana Leech', mp: 6, acts: [dmg('mag', 1, 'lowest', true), mp(3)] },
  sunbeam: { name: 'Sunbeam', mp: 9, acts: [dmg('mag', 1.4, 'all', true), heal('mag', 0.5)] },
};

// ---------- 100 items ----------
export const NEW_ITEMS: Mod[] = [
  // fire
  I('tinder', 'Tinderbox', 15, 'Battle start: Burn 3 to all', 'fire', ['candle', pal('fire')], { fx: [on('start', st('burn', 3, 'all'))] }),
  I('pepper', 'Hot Pepper', 18, '+3 ATK. Hits on burning foes deal +30% ATK', 'fire', ['pepper', pal('fire')], { stats: { atk: 3 }, fx: [vs('hit', 'burn', dmg('atk', 0.3))] }),
  I('fireflask', 'Fire Flask', 24, 'Battle start: Burn 6 to the strongest foe', 'fire', ['flask', pal('fire')], { fx: [on('start', st('burn', 6, 'highest'))] }),
  I('cinder', 'Cinder Ring', 30, '+4 MAG. Your spells Burn 2', 'fire', ['ring', pal('fire')], { stats: { mag: 4 }, fx: [on('cast', st('burn', 2))] }),
  I('bellows', 'Bellows', 36, 'Each turn: Burn 1 to all', 'fire', ['bellows', pal('oil')], { fx: [on('turn', st('burn', 1, 'all'))] }),
  I('emberblade', 'Ember Blade', 39, '+9 ATK. Hits Burn 2', 'fire', ['sword', pal('fire')], { stats: { atk: 9 }, fx: [on('hit', st('burn', 2))] }),
  I('lavaboots', 'Lava Boots', 42, '+4 SPD. When hurt: Burn 4 the attacker', 'fire', ['boots', pal('fire')], { stats: { spd: 4 }, fx: [on('hurt', st('burn', 4))] }),
  I('salamander', 'Pet Salamander', 45, 'Each turn it bites the weakest foe: 3 dmg + Burn 2', 'fire', ['lizard', pal('fire')], { fx: [pet('Your salamander bites', dmg('flat', 3, 'lowest'), st('burn', 2, 'lowest'))] }),
  I('plume', 'Phoenix Plume', 54, 'When a foe falls: Burn 4 to all', 'fire', ['feather', pal('fire')], { fx: [on('kill', st('burn', 4, 'all'))] }),
  I('fireworks', 'Firework Crate', 60, 'Every 3rd hit: 10 dmg + Burn 2 to all', 'fire', ['rocket', pal('pink')], { fx: [nth('hit', 3, dmg('flat', 10, 'all'), st('burn', 2, 'all'))] }),
  I('kiln', 'Dwarven Kiln', 66, 'Burn you apply is doubled', 'fire', ['kiln', pal('oil')], { spec: ['kiln'] }),
  I('lantern', 'Everflame Lantern', 72, 'Burn never fades', 'fire', ['lamp', pal('fire')], { spec: ['pyro'] }),
  I('flametongue', 'Flametongue', 78, '+15 ATK. Crits Burn 6', 'fire', ['scimitar', pal('fire')], { stats: { atk: 15 }, fx: [on('crit', st('burn', 6))] }),
  // frost
  I('frostdagger', 'Frost Dagger', 21, '+5 ATK. Hits Chill 1', 'frost', ['dagger', pal('frost')], { stats: { atk: 5 }, fx: [on('hit', st('chill', 1))] }),
  I('coldflask', 'Cold Snap Flask', 24, 'Battle start: Chill 3 to the strongest foe', 'frost', ['flask', pal('frost')], { fx: [on('start', st('chill', 3, 'highest'))] }),
  I('snowglobe', 'Snow Globe', 27, 'Battle start: Chill 2 to all', 'frost', ['globe', pal('frost')], { fx: [on('start', st('chill', 2, 'all'))] }),
  I('skates', 'Ice Skates', 33, '+5 SPD. Hits on chilled foes deal +40% ATK', 'frost', ['boots', pal('frost')], { stats: { spd: 5 }, fx: [vs('hit', 'chill', dmg('atk', 0.4))] }),
  I('penguin', 'Pet Penguin', 42, 'Each turn it pecks the weakest foe: 2 dmg + Chill 1', 'frost', ['penguin', ['#2a3a5a', '#141c2e', '#f4f8ff', '#ffb03a']], { fx: [pet('Your penguin pecks', dmg('flat', 2, 'lowest'), st('chill', 1, 'lowest'))] }),
  I('sling', 'Snowball Sling', 45, 'Hits deal +3 per Chill on the target', 'frost', ['sling', pal('frost')], { spec: ['snowball'] }),
  I('yeti', 'Yeti Fur', 51, '+40 HP, +6 RES. Blocks Chill 2 the attacker', 'frost', ['cloak', ['#f4f8ff', '#a0b8d0', '#ffffff', '#8ae0ff']], { stats: { maxHp: 40, res: 6 }, fx: [on('block', st('chill', 2))] }),
  I('frostcharm', 'Frostbite Charm', 57, 'Frozen foes take +150% from hits instead of +50%', 'frost', ['amulet', pal('frost')], { spec: ['frostbite'] }),
  I('rime', 'Rime Mail', 63, '+12 DEF. When hurt: Chill 2 the attacker', 'frost', ['armor', pal('frost')], { stats: { def: 12 }, fx: [on('hurt', st('chill', 2))] }),
  I('glacieraxe', 'Glacier Axe', 69, '+20 ATK, -2 SPD. Hits Chill 2', 'frost', ['axe', pal('frost')], { stats: { atk: 20, spd: -2 }, fx: [on('hit', st('chill', 2))] }),
  I('wintercrown', 'Winter Crown', 84, '+6 MAG. Each turn: Chill 1 to all', 'frost', ['crown', pal('frost')], { stats: { mag: 6 }, fx: [on('turn', st('chill', 1, 'all'))] }),
  // storm
  I('copper', 'Copper Ring', 18, '+3 MAG, +8 MP. Your spells Shock 1', 'storm', ['ring', ['#e08a4a', '#8a4a2a', '#ffc08a', '#6cc8ff']], { stats: { mag: 3, maxMp: 8 }, fx: [on('cast', st('shock', 1))] }),
  I('staticgloves', 'Static Gloves', 24, '+3 ATK. Hits Shock 1', 'storm', ['gauntlet', pal('storm')], { stats: { atk: 3 }, fx: [on('hit', st('shock', 1))] }),
  I('stormbottle', 'Storm in a Bottle', 27, 'Battle start: Shock 3 to all', 'storm', ['flask', pal('storm')], { fx: [on('start', st('shock', 3, 'all'))] }),
  I('sparkboots', 'Spark Boots', 39, '+6 SPD. Every 2nd turn: Shock 2 the weakest foe', 'storm', ['boots', pal('storm')], { stats: { spd: 6 }, fx: [nth('turn', 2, st('shock', 2, 'lowest'))] }),
  I('owl', 'Pet Owl', 42, 'Each turn it swoops the strongest foe: 2 dmg + Shock 2', 'storm', ['owl', ['#c8a070', '#6a4a2a', '#fff3d0', '#ffe14a']], { fx: [pet('Your owl swoops', dmg('flat', 2, 'highest'), st('shock', 2, 'highest'))] }),
  I('drum', 'Thunder Drum', 48, 'When a foe falls: Shock 4 to all', 'storm', ['drum', pal('storm')], { fx: [on('kill', st('shock', 4, 'all'))] }),
  I('rod', 'Lightning Rod', 54, '+8 DEF. When hurt: Shock 2 to all', 'storm', ['rod', pal('steel')], { stats: { def: 8 }, fx: [on('hurt', st('shock', 2, 'all'))] }),
  I('tesla', 'Tesla Coil', 66, 'When a hit uses up Shock, half of it jumps to the next foe', 'storm', ['coil', pal('storm')], { spec: ['chain'] }),
  I('galvanic', 'Galvanic Plate', 72, '+16 DEF. Blocks zap the attacker: 12 dmg + Shock 3', 'storm', ['plate', pal('storm')], { stats: { def: 16 }, fx: [on('block', dmg('flat', 12), st('shock', 3))] }),
  I('hammer', 'Thunder Hammer', 75, '+16 ATK. Every 3rd hit: 8 dmg + Shock 2 to all', 'storm', ['mace', pal('storm')], { stats: { atk: 16 }, fx: [nth('hit', 3, dmg('flat', 8, 'all'), st('shock', 2, 'all'))] }),
  I('stormstaff', 'Stormcaller Staff', 81, '+12 MAG, +20 MP. Your spells Shock 2 to all', 'storm', ['staff', pal('storm')], { stats: { mag: 12, maxMp: 20 }, fx: [on('cast', st('shock', 2, 'all'))] }),
  // poison
  I('mushroom', 'Witchcap Mushroom', 18, '+15 HP. When hurt: Poison 2 the attacker', 'poison', ['mushroom', pal('poison')], { stats: { maxHp: 15 }, fx: [on('hurt', st('poison', 2))] }),
  I('toxflask', 'Toxic Flask', 21, 'Battle start: Poison 3 to the strongest foe', 'poison', ['flask', pal('poison')], { fx: [on('start', st('poison', 3, 'highest'))] }),
  I('venomdagger', 'Venom Dagger', 27, '+5 ATK. Hits Poison 1', 'poison', ['dagger', pal('poison')], { stats: { atk: 5 }, fx: [on('hit', st('poison', 1))] }),
  I('serpentring', 'Serpent Ring', 33, '+4 MAG. Your spells Poison 2', 'poison', ['ring', pal('poison')], { stats: { mag: 4 }, fx: [on('cast', st('poison', 2))] }),
  I('toad', 'Pet Toad', 39, 'Each turn it licks the weakest foe: 1 dmg + Poison 1', 'poison', ['frog', pal('green')], { fx: [pet('Your toad licks', dmg('flat', 1, 'lowest'), st('poison', 1, 'lowest'))] }),
  I('gland', 'Venom Gland', 45, 'Hits on poisoned foes deal +30% ATK', 'poison', ['gland', pal('poison')], { fx: [vs('hit', 'poison', dmg('atk', 0.3))] }),
  I('blightbow', 'Blight Bow', 54, '+6 ATK. Hits Poison 2', 'poison', ['bow', pal('poison')], { stats: { atk: 6 }, fx: [on('hit', st('poison', 2))] }),
  I('censer', 'Smoking Censer', 57, 'Battle start: Poison 2 and Burn 1 to all (toxic smoke!)', 'poison', ['lamp', pal('poison')], { fx: [on('start', st('poison', 2, 'all'), st('burn', 1, 'all'))] }),
  I('hydrafang', 'Hydra Fang', 60, 'Poison damage heals you for half', 'poison', ['fang', pal('poison')], { spec: ['hydra'] }),
  I('plaguemask', 'Plague Mask', 66, '+6 DEF. Each turn: Poison 1 to all', 'poison', ['mask', pal('oil')], { stats: { def: 6 }, fx: [on('turn', st('poison', 1, 'all'))] }),
  // blood
  I('serrated', 'Serrated Knife', 21, '+4 ATK. Hits Bleed 1', 'blood', ['dagger', pal('blood')], { stats: { atk: 4 }, fx: [on('hit', st('bleed', 1))] }),
  I('whip', 'Briar Whip', 30, '+15 HP. When hurt: Bleed 2 the attacker', 'blood', ['whip', pal('green')], { stats: { maxHp: 15 }, fx: [on('hurt', st('bleed', 2))] }),
  I('hook', 'Butcher Hook', 36, 'Hits on bleeding foes deal +30% ATK', 'blood', ['hook', pal('steel')], { fx: [vs('hit', 'bleed', dmg('atk', 0.3))] }),
  I('batpet', 'Pet Bat', 39, 'Each turn it nips the weakest foe: 2 dmg + Bleed 1, and you heal 2', 'blood', ['batpet', ['#7a5aa8', '#3a2a5a', '#c8b0ff', '#ff5a7a']], { fx: [pet('Your bat nips', dmg('flat', 2, 'lowest'), st('bleed', 1, 'lowest'), heal('flat', 2))] }),
  I('leechjar', 'Leech Jar', 42, 'You heal for all Bleed damage foes take', 'blood', ['jar', pal('blood')], { spec: ['leech'] }),
  I('hemoring', 'Hemomancer Ring', 48, 'Out of MP? Spells cost 2 HP per MP instead', 'blood', ['ring', pal('blood')], { spec: ['bloodmagic'] }),
  I('chalice', 'Blood Chalice', 54, 'When a foe falls: heal 8, Bleed 2 to all', 'blood', ['chalice', pal('blood')], { fx: [on('kill', heal('flat', 8), st('bleed', 2, 'all'))] }),
  I('bloodaxe', 'Bloodthirsty Axe', 63, '+14 ATK. Crits Bleed 5', 'blood', ['axe', pal('blood')], { stats: { atk: 14 }, fx: [on('crit', st('bleed', 5))] }),
  I('razormail', 'Razor Mail', 69, '+10 DEF. When hurt or blocking: Bleed 2 the attacker', 'blood', ['armor', pal('blood')], { stats: { def: 10 }, fx: [on('hurt', st('bleed', 2)), on('block', st('bleed', 2))] }),
  // water
  I('pistol', 'Water Pistol', 18, 'Hits make foes Wet 1', 'water', ['pistol', pal('water')], { fx: [on('hit', st('wet', 1))] }),
  I('fish', 'Pet Fish', 24, 'Each turn it splashes the weakest foe: 1 dmg + Wet 1', 'water', ['fish', ['#ff9a3c', '#c0502a', '#ffe0a0', '#ffffff']], { fx: [pet('Your fish splashes', dmg('flat', 1, 'lowest'), st('wet', 1, 'lowest'))] }),
  I('cloud', 'Rain Cloud', 33, 'Every 2nd turn: Wet 1 to all', 'water', ['cloud', pal('water')], { fx: [nth('turn', 2, st('wet', 1, 'all'))] }),
  I('slime', 'Pet Slime', 36, 'Each turn it bounces on the weakest foe: 2 dmg + Wet 2', 'water', ['slime', ['#5ad0ff', '#2a7ab0', '#d0f4ff', '#ffffff']], { fx: [pet('Your slime boings', dmg('flat', 2, 'lowest'), st('wet', 2, 'lowest'))] }),
  I('bubblewand', 'Bubble Wand', 39, '+4 MAG. Blocks blow bubbles: Wet 2 to all', 'water', ['wand', pal('water')], { stats: { mag: 4 }, fx: [on('block', st('wet', 2, 'all'))] }),
  I('tidecharm', 'Tide Charm', 45, 'Wet foes take +20% damage', 'water', ['shell', pal('pink')], { spec: ['tidal'] }),
  I('divinghelm', 'Diving Helm', 51, '+8 DEF, +8 RES. Battle start: Wet 2 to all', 'water', ['helm', ['#e0a040', '#8a5a20', '#bfe8ff', '#4ab0ff']], { stats: { def: 8, res: 8 }, fx: [on('start', st('wet', 2, 'all'))] }),
  I('trident', 'Trident', 60, '+12 ATK. Hits Wet 2', 'water', ['trident', pal('water')], { stats: { atk: 12 }, fx: [on('hit', st('wet', 2))] }),
  // oil
  I('oilflask', 'Oil Flask', 18, 'Battle start: Oil 2 to all', 'oil', ['flask', pal('oil')], { fx: [on('start', st('oil', 2, 'all'))] }),
  I('greasy', 'Greasy Gloves', 27, '+3 ATK. Hits Oil 1', 'oil', ['gauntlet', pal('oil')], { stats: { atk: 3 }, fx: [on('hit', st('oil', 1))] }),
  I('molotov', 'Molotov', 33, 'Every 4th hit: Oil 2 + Burn 2 the target', 'oil', ['potion', pal('fire')], { fx: [nth('hit', 4, st('oil', 2), st('burn', 2))] }),
  I('beetle', 'Pet Beetle', 36, 'Each turn it rolls into the weakest foe: 2 dmg + Oil 1', 'oil', ['beetle', ['#4a8a6a', '#1e3a2e', '#8ae0b0', '#ffd84a']], { fx: [pet('Your beetle rolls', dmg('flat', 2, 'lowest'), st('oil', 1, 'lowest'))] }),
  I('oillamp', 'Oil Lamp', 45, 'Battle start: Oil 2 to all, then Burn 1 the strongest (boom)', 'oil', ['lamp', pal('gold')], { fx: [on('start', st('oil', 2, 'all'), st('burn', 1, 'highest'))] }),
  I('keg', 'Powder Keg', 57, 'When a foe falls: 12 dmg + Oil 1 to all', 'oil', ['bomb', ['#3a3a4a', '#16161e', '#8a8aa0', '#ff7a3c']], { fx: [on('kill', dmg('flat', 12, 'all'), st('oil', 1, 'all'))] }),
  I('apron', 'Alchemist Apron', 63, 'Reactions deal double damage', 'oil', ['robe', pal('violet')], { spec: ['alchemy'] }),
  // hunt / mark
  I('spyglass', 'Spyglass', 24, 'Battle start: Mark 3 the strongest foe', 'hunt', ['spyglass', pal('gold')], { fx: [on('start', st('mark', 3, 'highest'))] }),
  I('horn', 'Hunting Horn', 30, 'Battle start: Mark 2 to all', 'hunt', ['horn', pal('hunt')], { fx: [on('start', st('mark', 2, 'all'))] }),
  I('trapkit', 'Trap Kit', 36, 'Battle start: 10 dmg + Bleed 2 to the strongest foe', 'hunt', ['trap', pal('steel')], { fx: [on('start', dmg('flat', 10, 'highest'), st('bleed', 2, 'highest'))] }),
  I('bounty', 'Bounty Poster', 42, 'When a foe falls: +1 gold, Mark 1 to all', 'hunt', ['scroll', pal('hunt')], { fx: [on('kill', gold(1), st('mark', 1, 'all'))] }),
  I('hawk', 'Pet Hawk', 45, 'Each turn it dives at the strongest foe: 3 dmg + Mark 1', 'hunt', ['owl', ['#a86a3a', '#5a3418', '#f0d8b0', '#ffd84a']], { fx: [pet('Your hawk dives', dmg('flat', 3, 'highest'), st('mark', 1, 'highest'))] }),
  I('grudge', 'Grudge Stone', 51, 'When hurt: Mark 1 the attacker, +1 ATK this battle', 'hunt', ['stone', pal('violet')], { fx: [on('hurt', st('mark', 1), buff('atk', 1))] }),
  I('hunterbow', 'Hunter Bow', 66, '+10 ATK. Crits Mark 3', 'hunt', ['bow', pal('hunt')], { stats: { atk: 10 }, fx: [on('crit', st('mark', 3))] }),
  // pets & friends
  I('bee', 'Pet Bee', 33, 'Each turn it stings the weakest foe: 2 dmg + Poison 1', 'pet', ['bee', ['#ffd84a', '#3a2a1a', '#ffffff', '#c8f4ff']], { fx: [pet('Your bee stings', dmg('flat', 2, 'lowest'), st('poison', 1, 'lowest'))] }),
  I('crab', 'Pet Crab', 39, '+6 DEF. Blocks: it pinches the attacker for 6', 'pet', ['crab', ['#ff6a4a', '#a02a1a', '#ffb0a0', '#ffffff']], { stats: { def: 6 }, fx: [on('block', dmg('flat', 6))] }),
  I('cat', 'Pet Cat', 48, 'Crit +1. Crits find a coin: +1 gold', 'pet', ['cat', ['#ffb05a', '#a8602a', '#fff0d8', '#ff8ac8']], { stats: { crit: 1 }, fx: [on('crit', gold(1))] }),
  I('ghost', 'Pet Ghost', 54, 'Each turn it spooks the weakest foe for 0.5x MAG (magic)', 'pet', ['ghost', ['#e8f0ff', '#8a9ac8', '#ffffff', '#ff8ac8']], { fx: [pet('Your ghost spooks', dmg('mag', 0.5, 'lowest', true))] }),
  I('whistle', 'Pack Whistle', 63, 'Your pets act twice each turn', 'pet', ['whistle', pal('gold')], { spec: ['pack'] }),
  // guard
  I('pillow', 'Comfy Pillow', 15, '+3 Rest, +10 HP', 'guard', ['pillow', pal('pink')], { stats: { rest: 3, maxHp: 10 } }),
  I('buckler', 'Buckler', 21, 'Battle start: 12 barrier', 'guard', ['buckler', pal('steel')], { fx: [on('start', bar('flat', 12))] }),
  I('overflowcup', 'Overflow Cup', 39, 'Healing past full HP becomes barrier', 'guard', ['chalice', pal('gold')], { spec: ['overflow'] }),
  I('spikebuckler', 'Spiked Buckler', 45, 'Barrier hits back: deals what it absorbs to the attacker. Battle start: 10 barrier', 'guard', ['buckler', pal('blood')], { spec: ['bash'], fx: [on('start', bar('flat', 10))] }),
  I('windcloak', 'Wind Cloak', 48, 'Evade +2. Evades cut the attacker for 8', 'guard', ['cloak', pal('glass')], { stats: { evade: 2 }, fx: [on('evade', dmg('flat', 8))] }),
  I('shell', 'Turtle Shell', 51, '+10 DEF, -2 SPD. Each turn: 3 barrier', 'guard', ['turtle', pal('green')], { stats: { def: 10, spd: -2 }, fx: [on('turn', bar('flat', 3))] }),
  I('mirror', 'Mirror Shield', 66, 'Reflect all spell damage you take', 'guard', ['mirror', pal('glass')], { spec: ['mirror'] }),
  I('aegis', 'Aegis', 84, '+12 DEF. Battle start: 30 barrier. Blocks heal 5', 'guard', ['tower', pal('gold')], { stats: { def: 12 }, fx: [on('start', bar('flat', 30)), on('block', heal('flat', 5))] }),
  // oddities
  I('lunchbox', 'Lunchbox', 27, '+10 Rest, +15 HP', 'odd', ['lunchbox', pal('pink')], { stats: { rest: 10, maxHp: 15 } }),
  I('piggy', 'Piggy Bank', 30, '+1 ATK for every 6 unspent gold', 'odd', ['piggy', pal('pink')], { spec: ['piggy'] }),
  I('horseshoe', 'Lucky Horseshoe', 36, 'Crit +2. Crits heal 4', 'odd', ['horseshoe', pal('steel')], { stats: { crit: 2 }, fx: [on('crit', heal('flat', 4))] }),
  I('idol', 'Cursed Idol', 45, '-15 HP. Battle start: Mark 4 to all', 'odd', ['idol', pal('violet')], { stats: { maxHp: -15 }, fx: [on('start', st('mark', 4, 'all'))] }),
  I('coincannon', 'Coin Cannon', 48, 'Battle start: shoot your unspent gold at the strongest foe (1 dmg each)', 'odd', ['cannon', pal('gold')], { fx: [on('start', dmg('gold', 1, 'highest'))] }),
  I('contagion', 'Contagion Jar', 54, 'When a foe falls, its statuses spread to every other foe', 'odd', ['jar', pal('poison')], { spec: ['contagion'] }),
  I('glasssword', 'Glass Sword', 57, 'Deal +60% damage. Max HP -40%', 'odd', ['sword', pal('glass')], { spec: ['glass'] }),
  I('echobell', 'Echo Bell', 60, 'Every 2nd spell chimes: 0.6x MAG to all (magic)', 'odd', ['bell', pal('gold')], { fx: [nth('cast', 2, dmg('mag', 0.6, 'all', true))] }),
  I('prism', 'Prism', 63, 'Your spells also apply Burn 2, then Chill 2, then Shock 2, in turn', 'odd', ['gem', pal('glass')], { spec: ['prism'] }),
  I('doll', 'Nesting Doll', 66, 'Revive once at 50% HP. When a foe falls: heal 3', 'odd', ['doll', pal('blood')], { stats: { revives: 1 }, fx: [on('kill', heal('flat', 3))] }),
  I('hourglass', 'Hourglass', 69, 'Take a free turn at the start of every battle', 'odd', ['hourglass', pal('gold')], { spec: ['hourglass'] }),
];

// ---------- 100 skills ----------
export const NEW_SKILLS: Mod[] = [
  // spells
  K('ember', 'Ember', 9, 'Spell (5 MP): 0.8x MAG + Burn 4 to the weakest foe', 'fire', 'flame', { spell: 'ember' }),
  K('frostbolt', 'Frostbolt', 12, 'Spell (6 MP): 1x MAG + Chill 2 to the weakest foe', 'frost', 'flake', { spell: 'frostbolt' }),
  K('spark', 'Spark', 9, 'Spell (4 MP): 0.6x MAG + Shock 2 to the weakest foe', 'storm', 'bolt', { spell: 'spark' }),
  K('toxin', 'Toxin', 9, 'Spell (5 MP): Poison 4 the strongest foe', 'poison', 'dropskull', { spell: 'toxin' }),
  K('waterjet', 'Water Jet', 6, 'Spell (4 MP): 0.6x MAG + Wet 2 to the weakest foe', 'water', 'drop', { spell: 'waterjet' }),
  K('rain', 'Rain Dance', 12, 'Spell (5 MP): Wet 2 to all', 'water', 'cloud', { spell: 'rain' }),
  K('hex', 'Hex', 9, 'Spell (5 MP): Mark 3 the strongest foe', 'hunt', 'target', { spell: 'hex' }),
  K('slick', 'Slick', 9, 'Spell (4 MP): Oil 3 to all', 'oil', 'barrel', { spell: 'slick' }),
  K('mend', 'Mend', 12, 'Spell (5 MP): heal 2x MAG', 'life', 'heartplus', { spell: 'mend' }),
  K('manaleech', 'Mana Leech', 12, 'Spell (6 MP): 1x MAG to the weakest foe, regain 3 MP', 'mana', 'swirl', { spell: 'manaleech' }),
  K('bloodlet', 'Hemorrhage', 15, 'Spell (6 MP): 1x MAG + Bleed 4 to the weakest foe', 'blood', 'fangs', { spell: 'bloodlet' }),
  K('bubble', 'Bubble', 15, 'Spell (5 MP): barrier 2x MAG, Wet 1 to all', 'water', 'bubble', { spell: 'bubble' }),
  K('thunder', 'Thunderclap', 21, 'Spell (9 MP): 1.8x MAG + Shock 3 to the strongest foe', 'storm', 'bolt', { spell: 'thunder' }),
  K('tidal', 'Tidal Wave', 24, 'Spell (10 MP): 0.8x MAG + Wet 2 to all', 'water', 'wave', { spell: 'tidal' }),
  K('plague', 'Plague', 24, 'Spell (12 MP): Poison 3 to all', 'poison', 'skull', { spell: 'plague' }),
  K('chainl', 'Chain Lightning', 27, 'Spell (11 MP): 1x MAG + Shock 1 to all', 'storm', 'arc', { spell: 'chainl' }),
  K('sunbeam', 'Sunbeam', 27, 'Spell (9 MP): 1.4x MAG to all, heal 0.5x MAG', 'life', 'sun', { spell: 'sunbeam' }),
  K('blizzard', 'Blizzard', 30, 'Spell (14 MP): 1.2x MAG + Chill 2 to all', 'frost', 'flake', { spell: 'blizzard' }),
  K('inferno', 'Inferno', 33, 'Spell (16 MP): 1x MAG + Burn 5 to all', 'fire', 'fireball', { spell: 'inferno' }),
  K('meteor', 'Meteor', 36, 'Spell (20 MP): 2.6x MAG + Burn 3 to all', 'fire', 'burst', { spell: 'meteor' }),
  // fire
  K('firefist', 'Fire Fist', 12, 'Hits Burn 1', 'fire', 'fist', { fx: [on('hit', st('burn', 1))] }),
  K('hotblood', 'Hot Blood', 12, 'When hurt: Burn 2 the attacker', 'fire', 'flame', { fx: [on('hurt', st('burn', 2))] }),
  K('kindling', 'Kindling', 12, 'When a burning foe falls: Burn 4 to all', 'fire', 'leaf', { fx: [vs('kill', 'burn', st('burn', 4, 'all'))] }),
  K('pyromancy', 'Pyromancy', 18, '+4 MAG. Your spells Burn 1 to all', 'fire', 'fireball', { stats: { mag: 4 }, fx: [on('cast', st('burn', 1, 'all'))] }),
  K('heatwave', 'Heatwave', 21, 'Battle start: Burn 2 to all', 'fire', 'sun', { fx: [on('start', st('burn', 2, 'all'))] }),
  K('combust', 'Combustion', 24, 'Hits on burning foes deal +40% ATK', 'fire', 'burst', { fx: [vs('hit', 'burn', dmg('atk', 0.4))] }),
  K('wildfire', 'Wildfire', 27, 'Every 3rd turn: Burn 3 to all', 'fire', 'flame', { fx: [nth('turn', 3, st('burn', 3, 'all'))] }),
  // frost
  K('frosttouch', 'Frost Touch', 12, 'Hits Chill 1', 'frost', 'flake', { fx: [on('hit', st('chill', 1))] }),
  K('coldheart', 'Cold Heart', 15, '+4 RES. When hurt: Chill 2 the attacker', 'frost', 'heart', { stats: { res: 4 }, fx: [on('hurt', st('chill', 2))] }),
  K('snowfight', 'Snowball Fight', 15, 'Every 3rd hit: Chill 2 to all', 'frost', 'orb', { fx: [nth('hit', 3, st('chill', 2, 'all'))] }),
  K('icearmor', 'Ice Armor', 18, '+6 DEF. Blocks Chill 3 the attacker', 'frost', 'shield', { stats: { def: 6 }, fx: [on('block', st('chill', 3))] }),
  K('lullaby', 'Lullaby', 21, 'Battle start: Chill 3 to all (so sleepy)', 'frost', 'note', { fx: [on('start', st('chill', 3, 'all'))] }),
  K('brittle', 'Brittle', 24, 'Hits on chilled foes deal +50% ATK', 'frost', 'spikes', { fx: [vs('hit', 'chill', dmg('atk', 0.5))] }),
  K('grasp', "Winter's Grasp", 27, 'Your spells Chill 2 to all', 'frost', 'swirl', { fx: [on('cast', st('chill', 2, 'all'))] }),
  // storm
  K('static', 'Static', 9, 'Hits Shock 1', 'storm', 'bolt', { fx: [on('hit', st('shock', 1))] }),
  K('surge', 'Storm Surge', 15, 'Battle start: Shock 2 to all', 'storm', 'arc', { fx: [on('start', st('shock', 2, 'all'))] }),
  K('reflexes', 'Lightning Reflexes', 18, '+4 SPD. Evades Shock 3 the attacker', 'storm', 'wing', { stats: { spd: 4 }, fx: [on('evade', st('shock', 3))] }),
  K('overcharge', 'Overcharge', 21, 'Crits zap all foes: 0.8x MAG (magic) + Shock 1', 'storm', 'burst', { fx: [on('crit', dmg('mag', 0.8, 'all', true), st('shock', 1, 'all'))] }),
  K('thunderstruck', 'Thunderstruck', 24, 'When a foe falls: Shock 3 to all', 'storm', 'arc', { fx: [on('kill', st('shock', 3, 'all'))] }),
  K('stormheart', 'Storm Heart', 27, 'Conduct arcs to every foe, wet or not', 'storm', 'heart', { spec: ['stormheart'] }),
  // poison
  K('envenom', 'Envenom', 12, 'Hits Poison 1', 'poison', 'drop', { fx: [on('hit', st('poison', 1))] }),
  K('toxicskin', 'Toxic Skin', 15, 'When hurt: Poison 2 the attacker', 'poison', 'dropskull', { fx: [on('hurt', st('poison', 2))] }),
  K('miasma', 'Miasma', 21, 'Every 2nd turn: Poison 1 to all', 'poison', 'swirl', { fx: [nth('turn', 2, st('poison', 1, 'all'))] }),
  K('plaguebearer', 'Plague Bearer', 24, 'When a foe falls: Poison 3 to all', 'poison', 'skull', { fx: [on('kill', st('poison', 3, 'all'))] }),
  K('virulence', 'Virulence', 27, 'Poison ticks deal double', 'poison', 'dropskull', { spec: ['venomblood'] }),
  // blood
  K('lacerate', 'Lacerate', 12, 'Hits Bleed 1', 'blood', 'blade', { fx: [on('hit', st('bleed', 1))] }),
  K('vamptouch', 'Vampiric Touch', 15, 'Hits heal 2', 'blood', 'fangs', { fx: [on('hit', heal('flat', 2))] }),
  K('openveins', 'Open Veins', 18, 'Crits Bleed 4', 'blood', 'blade', { fx: [on('crit', st('bleed', 4))] }),
  K('bloodlust', 'Bloodlust', 21, 'When a foe falls: heal 6, +2 ATK this battle', 'blood', 'fangs', { fx: [on('kill', heal('flat', 6), buff('atk', 2))] }),
  K('martyr', 'Martyr', 24, 'When hurt: 40% of the damage hits every foe', 'blood', 'cross', { fx: [on('hurt', dmg('amt', 0.4, 'all'))] }),
  // water
  K('soak', 'Soak', 9, 'Hits make foes Wet 1', 'water', 'drop', { fx: [on('hit', st('wet', 1))] }),
  K('sneeze', 'Sneeze', 6, 'Battle start: Wet 1 to all. Achoo!', 'water', 'bubble', { fx: [on('start', st('wet', 1, 'all'))] }),
  K('hydro', 'Hydrotherapy', 15, '+6 Rest. After each room: heal 10', 'water', 'drop', { stats: { rest: 6 }, fx: [on('clear', heal('flat', 10))] }),
  K('downpour', 'Downpour', 18, 'Battle start: Wet 2 to all', 'water', 'cloud', { fx: [on('start', st('wet', 2, 'all'))] }),
  K('riptide', 'Riptide', 24, 'Hits on wet foes deal +40% ATK', 'water', 'wave', { fx: [vs('hit', 'wet', dmg('atk', 0.4))] }),
  K('flood', 'Flood', 27, 'When a foe falls: Wet 3 to all', 'water', 'wave', { fx: [on('kill', st('wet', 3, 'all'))] }),
  // oil
  K('grease', 'Grease Fire', 15, 'Hits Oil 1', 'oil', 'barrel', { fx: [on('hit', st('oil', 1))] }),
  K('fuel', 'Fuel', 21, 'Battle start: Oil 2 to all', 'oil', 'barrel', { fx: [on('start', st('oil', 2, 'all'))] }),
  K('demolition', 'Demolitions', 27, 'Every reaction: 8 dmg to all', 'oil', 'burst', { fx: [on('react', dmg('flat', 8, 'all'))] }),
  // mark
  K('glare', 'Glare', 12, 'Battle start: Mark 1 to all', 'hunt', 'eye', { fx: [on('start', st('mark', 1, 'all'))] }),
  K('prey', 'Prey', 15, 'When a foe falls: Mark 2 the weakest', 'hunt', 'paw', { fx: [on('kill', st('mark', 2, 'lowest'))] }),
  K('exploit', 'Exploit Weakness', 21, 'Crits Mark 2', 'hunt', 'eye', { fx: [on('crit', st('mark', 2))] }),
  K('predator', 'Predator', 24, 'Hits on marked foes deal +30% ATK', 'hunt', 'paw', { fx: [vs('hit', 'mark', dmg('atk', 0.3))] }),
  // reactions
  K('thrill', 'Thrill', 15, 'Every reaction: heal 4', 'odd', 'sparkle', { fx: [on('react', heal('flat', 4))] }),
  K('steampower', 'Steam Power', 18, 'Every reaction: 8 barrier', 'odd', 'cloud', { fx: [on('react', bar('flat', 8))] }),
  K('catalyst', 'Catalyst', 21, 'Every reaction: +3 MP, +1 MAG this battle', 'mana', 'sparkle', { fx: [on('react', mp(3), buff('mag', 1))] }),
  K('chainreact', 'Chain Reaction', 27, 'Every reaction: 0.5x MAG to all (magic)', 'odd', 'burst', { fx: [on('react', dmg('mag', 0.5, 'all', true))] }),
  K('mastery', 'Elemental Mastery', 33, 'Every status you apply gets +1 stack', 'odd', 'star', { spec: ['sage'] }),
  // summons
  K('frogsummon', 'Summon Frog', 15, 'A frog friend: each turn 1 dmg + Wet 1 to the weakest foe', 'pet', 'paw', { fx: [pet('Your frog croaks', dmg('flat', 1, 'lowest'), st('wet', 1, 'lowest'))] }),
  K('wisp', 'Summon Wisp', 18, 'A wisp: each turn 0.4x MAG (magic) + Burn 1 to the weakest foe', 'pet', 'flame', { fx: [pet('Your wisp flickers', dmg('mag', 0.4, 'lowest', true), st('burn', 1, 'lowest'))] }),
  K('familiar', 'Familiar', 24, 'A familiar: each turn 0.3x MAG (magic) to the weakest foe and +1 MP', 'pet', 'moon', { fx: [pet('Your familiar hisses', dmg('mag', 0.3, 'lowest', true), mp(1))] }),
  K('beastbond', 'Beast Bond', 27, 'Your pets act twice each turn', 'pet', 'paw', { spec: ['pack'] }),
  // guard & life
  K('nap', 'Nap', 6, '+6 Rest', 'life', 'moon', { stats: { rest: 6 } }),
  K('picnic', 'Picnic', 12, 'After each room: heal 15% max HP', 'life', 'heartplus', { fx: [on('clear', heal('maxHp', 0.15))] }),
  K('hug', 'Hug', 15, 'When hurt: heal 3', 'life', 'heart', { fx: [on('hurt', heal('flat', 3))] }),
  K('panic', 'Panic Button', 15, 'First drop under 50% HP each battle: 25 barrier', 'guard', 'shield', { fx: [on('low', bar('flat', 25))] }),
  K('counter', 'Counter', 15, 'Every 2nd time you are hurt: hit back for 0.5x ATK', 'power', 'fist', { fx: [nth('hurt', 2, dmg('atk', 0.5))] }),
  K('bulwark', 'Bulwark', 18, 'Blocks heal 4', 'guard', 'shield', { fx: [on('block', heal('flat', 4))] }),
  K('sing', 'Sing', 18, 'Every 3rd turn: heal 6', 'life', 'note', { fx: [nth('turn', 3, heal('flat', 6))] }),
  K('adrenaline', 'Adrenaline', 18, 'First drop under 50% HP each battle: +8 ATK, +4 SPD', 'power', 'muscle', { fx: [on('low', buff('atk', 8), buff('spd', 4))] }),
  K('barriermastery', 'Barrier Mastery', 21, 'Battle start: barrier 2x MAG', 'guard', 'shield', { fx: [on('start', bar('mag', 2))] }),
  K('parry', 'Parry', 24, 'Evade +1. Evades strike back for 1x ATK', 'guard', 'blade', { stats: { evade: 1 }, fx: [on('evade', dmg('atk', 1))] }),
  // power
  K('sharpen', 'Sharpen', 9, 'Battle start: +3 ATK this battle', 'power', 'blade', { fx: [on('start', buff('atk', 3))] }),
  K('hiccups', 'Hiccups', 6, 'Every 5th turn: 10 dmg to all. Hic!', 'odd', 'bubble', { fx: [nth('turn', 5, dmg('flat', 10, 'all'))] }),
  K('warmup', 'Warm Up', 18, 'Each turn: +1 ATK this battle', 'power', 'muscle', { fx: [on('turn', buff('atk', 1))] }),
  K('quickdraw', 'Quick Draw', 18, 'Battle start: 1.5x ATK to the weakest foe', 'power', 'dagger', { fx: [on('start', dmg('atk', 1.5, 'lowest'))] }),
  K('combo', 'Combo', 21, 'Crits follow up for 0.5x ATK', 'power', 'twin', { fx: [on('crit', dmg('atk', 0.5))] }),
  K('momentum', 'Momentum', 24, 'Every 4th hit: +2 ATK this battle', 'power', 'triple', { fx: [nth('hit', 4, buff('atk', 2))] }),
  K('rampage', 'Rampage', 24, 'When a foe falls: +4 ATK this battle', 'power', 'muscle', { fx: [on('kill', buff('atk', 4))] }),
  K('overkill', 'Overkill', 27, 'Overkill damage carries on to the next foe', 'power', 'skull', { spec: ['domino'] }),
  K('whirlwind', 'Whirlwind', 30, 'Every 3rd hit: 0.6x ATK to all', 'power', 'spiral', { fx: [nth('hit', 3, dmg('atk', 0.6, 'all'))] }),
  K('grudgeskill', 'Grudge', 24, 'Hits deal +15% of your missing HP', 'power', 'fist', { fx: [on('hit', dmg('missing', 0.15))] }),
  // mana & gold
  K('manatap', 'Mana Tap', 12, 'When a foe falls: +4 MP', 'mana', 'orb', { fx: [on('kill', mp(4))] }),
  K('clarity', 'Clarity', 12, '+12 MP. Spells heal 2', 'mana', 'eye', { stats: { maxMp: 12 }, fx: [on('cast', heal('flat', 2))] }),
  K('tome', 'Scholar', 18, '+1 MAG for every 3 unspent xp', 'mana', 'rune', { spec: ['tome'] }),
  K('arcanestrike', 'Arcane Strike', 21, 'Hits add 0.3x MAG (magic)', 'mana', 'missile', { fx: [on('hit', dmg('mag', 0.3, 'target', true))] }),
  K('ouroboros', 'Ouroboros', 27, 'Each time your spell rotation loops: regain half your MP', 'mana', 'spiral', { fx: [on('loop', mp(0))], spec: ['ouro'] }),
  K('spellweave', 'Spellweave', 33, 'Every 3rd spell is cast twice', 'mana', 'star', { spec: ['echo'] }),
  K('pincher', 'Penny Pincher', 12, 'Battle start: throw half your unspent gold at the strongest foe', 'gold', 'coin', { fx: [on('start', dmg('gold', 0.5, 'highest'))] }),
  K('treasure', 'Treasure Sense', 21, 'When a foe falls: +1 gold', 'gold', 'coin', { fx: [on('kill', gold(1))] }),
];
