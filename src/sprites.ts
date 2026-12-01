// Sprite lookups. Every sprite is drawn with pxl in art/*.px.js and packed into art.gen.ts by `npm run art`.
// ITEM_ART and SKILL_ART below are data for the art files (shape and colour per item, glyph and colour per skill).
import { NEW_ITEM_ART, NEW_SKILL_ART } from './content';
import { SKILLS } from './data';
import { ART } from './art.gen';

type Pal = [string, string?, string?, string?];
export const ITEM_ART: Record<string, [string, Pal]> = {
  dagger: ['dagger', ['#c8d0e0', '#7a4a2a', '#b08a3a']],
  ration: ['drumstick', ['#b5653a', , '#eee3c8', '#e08a50']],
  warding: ['amulet', ['#a0a8b8', '#6a5a3a', , '#4ad0ff']],
  hood: ['hood', ['#3a6a8a', '#16202e', '#8ac0e0', '#ffd84a']],
  leather: ['armor', ['#8a5a32', '#5a3a20', '#c09050']],
  wand0: ['wand', ['#7a5030', '#8a6040', , '#8affd8']],
  herbs: ['herbs', ['#4ac060', '#2a7a3a']],
  potion: ['potion', ['#e04050', '#c0d0e0', '#8a5a3a', '#ffb0b8']],
  charm: ['clover', ['#40c060', '#2a8040']],
  mace: ['mace', ['#9aa0b0', '#6a4a2a', '#c0c8d0']],
  ring: ['ring', ['#ffd84a', , , '#e04050']],
  robe: ['robe', ['#5a4ab0', '#c0b0ff', '#ffd84a']],
  knives: ['knives', ['#d0d8e8', '#5a3a20', '#b08a3a', '#3a2a1a']],
  sword: ['sword', ['#e0e8f0', '#5a3a20', '#d0a040']],
  gauntlet: ['gauntlet', ['#8a8a9a', '#5a3a20', '#c04040']],
  bandolier: ['bandolier', ['#e04050', '#c0d0e0', '#8a5a3a', '#6a4a2a']],
  chain: ['armor', ['#a0a8b8', '#6a7080', '#c0a050']],
  boots: ['boots', ['#4ad0ff', '#c0f0ff', '#ffffff']],
  elixir: ['elixir', ['#50e090', '#c0d0e0', '#ffd84a', '#ffffff']],
  cloak: ['cloak', ['#3aa060', '#2a6a40', '#ffd84a']],
  rapier: ['rapier', ['#f0f4ff', '#3a2a5a', '#ffd84a']],
  crossbow: ['crossbow', ['#8a6040', '#5a3a20', '#c0c8d0']],
  thorn: ['shieldSpike', ['#6a4a2a', '#3a7a3a', '#c0c040', '#d0d0d0']],
  sorcery: ['ring', ['#c0c8e0', , , '#b050ff']],
  pendant: ['amulet', ['#ffd84a', '#ffd84a', , '#ff3050']],
  fang: ['fang', ['#c04050', '#f4ecd8', , '#c00020']],
  tower: ['tower', ['#9aa0b0', '#3a5a9a', '#ffd84a']],
  axe: ['axe', ['#c0c8d0', '#6a4a2a']],
  brand: ['sword', ['#ff8a3a', '#5a2a1a', '#ffd84a']],
  wand: ['wand', ['#3a3a5a', '#5a5a8a', , '#ffe84a']],
  helm: ['hornhelm', ['#8a8a9a', '#3a3a3a', '#c04040', '#f0e8d0']],
  shadow: ['cloak', ['#2a2a4a', '#1a1a2a', '#b050ff']],
  plate: ['plate', ['#c0c8d8', '#8a90a0', '#ffd84a']],
  crown: ['crown', ['#6a8a3a', '#4a3a2a', , '#e04050']],
  power: ['gauntlet', ['#ffd84a', '#8a3a3a', '#ff5050']],
  mithril: ['armor', ['#d8f0ff', '#8ac0e0', '#4ad0ff']],
  staff: ['staff', ['#000', '#7a5030', '#6a3ab0', '#ffd84a']],
  dragon: ['shieldRound', ['#2a6a4a', '#3aa070', '#8af0b0', '#ff6040']],
  vorpal: ['scimitar', ['#b0f0ff', '#3a2a5a', '#b050ff']],
  amulet: ['ankh', ['#ffd84a', , , '#4ad0ff']],
};
const OFF = '#c84a52', DEF = '#3f6fcf', MAG = '#7d52d6', VIT = '#3aa05a', SPD = '#2a9fa8', SPC = '#c09a30';
export const SKILL_ART: Record<string, [string, string]> = {
  tough: ['heart', VIT], grit: ['shield', DEF], missile: ['missile', MAG], precision: ['target', OFF],
  manaflow: ['drop', MAG], brawler: ['fist', OFF], quick: ['wing', SPD], meditate: ['eye', VIT],
  hide: ['heartplus', VIT], training: ['blade', OFF], ironskin: ['plates', DEF], keen: ['eye', OFF],
  arcane: ['orb', MAG], retaliate: ['spikes', DEF], pstrike: ['burst', OFF], endure: ['heart', SPC],
  wall: ['bricks', DEF], spellward: ['rune', DEF], deadly: ['target', SPC], regen: ['leaf', VIT],
  brace: ['shield', SPC], heal: ['cross', VIT], cleave: ['arc', OFF], wind: ['swirl', VIT],
  evade: ['feather', SPD], frost: ['flake', MAG], drain: ['dropskull', MAG], ambush: ['dagger', SPD],
  steady: ['leaf', SPD], assassin: ['skull', OFF], bolt: ['bolt', MAG], berserk: ['flame', OFF],
  laststand: ['banner', SPC], vamp: ['fangs', OFF], shield: ['bubble', MAG], giant: ['muscle', OFF],
  fireball: ['fireball', MAG], trance: ['spiral', SPD], ward: ['halo', SPC], phoenix: ['phoenix', SPC],
};

Object.assign(ITEM_ART, NEW_ITEM_ART);
Object.assign(SKILL_ART, NEW_SKILL_ART);

/** Spell a skill teaches, if any. */
export function spellOf(id: string): string | undefined {
  const f = SKILLS.find(m => m.id === id)?.flags?.find(x => x.startsWith('sp:'));
  return f ? f.slice(3) : undefined;
}

/** A sprite by name, or a stand-in when new content has no art yet (run `npm run art`). */
const art = (name: string, ...fallbacks: string[]) => ART[name] ?? fallbacks.map(f => ART[f]).find(Boolean) ?? '';
export const itemSprite = (id: string) => art('item_' + id, 'item_potion', 'boon_gem');
export const skillSprite = (id: string) => art('skill_' + id, 'skill_tough');
export const coinSprite = () => art('ui_coin');
export const starSprite = () => art('ui_star');
/** A boon icon: an item shape in the stranger's gold and violet. */
export const shapeSprite = (shape: string, _key: string) => art('boon_' + shape, 'boon_gem');
/** A hero class (always bright). `color` and `unarmed` are kept for callers; the art is fixed per class. */
export const classSprite = (id: string, _color = '', _unarmed = false) => art('hero_' + id, 'hero_knight');
/** A monster or boss (dark, facing left). */
export const monsterSprite = (name: string) => art('boss_' + name, 'mon_' + name, 'mon_rat');
/** Townsfolk between rooms, by NPC id (Mumble the shopkeeper is "mumble"). */
export const kNpc = (seed: string, _role = '', _color = '') => art('npc_' + seed, 'npc_trader');
