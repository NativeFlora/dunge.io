// The optional "HD" skin: sprites cut from the GandalfHardcore packs (see scripts/skin.py).
// Off by default; the classic Kenney art stays the default. Anything the skin has no sprite for falls back to classic.
import { SKIN_DATA } from './skindata';

export interface SkinData {
  hero: Record<string, string>;      // class id -> animated idle (APNG)
  foe: Record<string, string>;       // monster kind -> animated idle, already facing left
  town: string[];                    // townsfolk pool; an NPC picks one by its id
  item: Record<string, string[]>;    // icon family -> tiers (wooden, bronze, iron, golden, diamond) or one icon
  fx: Record<string, string>;        // 5-frame 80x64 effect strips
  arena: Record<string, string>;     // 'normal' | 'autumn' | 'winter' backdrops
  coin: string;
}

const KEY = 'dunge.skin';
export const skinAvailable = !!SKIN_DATA;
let on = false;
try {
  const q = new URLSearchParams(location.search).get('skin');
  on = skinAvailable && (q ? q === 'hd' : localStorage.getItem(KEY) === 'hd');
} catch { /* private mode */ }
export const skinOn = () => on;
export function setSkin(v: boolean) {
  try { localStorage.setItem(KEY, v ? 'hd' : 'classic'); } catch { /* private mode */ }
  const u = new URL(location.href); u.searchParams.delete('skin'); location.replace(u.toString()); // sprites are cached all over; a fresh page is simplest
}
const S = () => (on ? SKIN_DATA : null);

export const skinHero = (id: string) => S()?.hero[id];
export const skinFoe = (kind: string) => S()?.foe[kind];
export function skinTown(seed: string) {
  const t = S()?.town; if (!t?.length) return undefined;
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return t[h % t.length];
}
/** Item shapes the packs can draw. Weapons pick a material by price: wooden, bronze, iron, golden, diamond. */
const ITEM_FAMILY: Record<string, string> = {
  sword: 'sword', dagger: 'sword', rapier: 'sword', scimitar: 'sword', knives: 'sword', greatsword: 'sword',
  axe: 'axe', pick: 'pick', staff: 'stick', wand: 'stick', rod: 'stick', buckler: 'shield', shieldRound: 'shield', tower: 'shield', shieldSpike: 'shield',
  lamp: 'lamp', candle: 'lamp', herbs: 'flower', clover: 'flower', helm: 'helm', hornhelm: 'horns', mask: 'mask', hood: 'hood', slime: 'slime',
};
export function skinItem(shape: string, cost: number) {
  const fam = ITEM_FAMILY[shape], icons = fam ? S()?.item[fam] : undefined; if (!icons?.length) return undefined;
  const tier = icons.length === 1 ? 0 : Math.min(icons.length - 1, cost < 30 ? 0 : cost < 45 ? 1 : cost < 60 ? 2 : cost < 80 ? 3 : 4);
  return icons[tier];
}
export const skinCoin = () => S()?.coin;
/** Backdrop by the day's boss: winter for the Ice King, autumn for the undead and the hive. */
export function skinArena(boss: string) {
  const a = S()?.arena; if (!a) return undefined;
  return boss === 'ice king' ? a.winter : ['lich', 'deathknight', 'fungus hive'].includes(boss) ? a.autumn : a.normal;
}
export const skinFx = (k: string) => S()?.fx[k];
