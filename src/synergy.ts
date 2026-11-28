// Which mods feed each other: shared statuses, reactions, and keystones that use a status.
import { Mod, SPELLS, Status } from './data';

const PAIRS: [Status, Status, string][] = [
  ['burn', 'oil', 'Explosion'], ['burn', 'wet', 'Steam'], ['burn', 'chill', 'Thaw'], ['chill', 'wet', 'Freeze'],
  ['shock', 'wet', 'Conduct'], ['poison', 'burn', 'Toxic smoke'],
];
const SPEC_USES: Record<string, Status[]> = {
  snowball: ['chill'], kiln: ['burn'], pyro: ['burn'], frostbite: ['chill', 'wet'], tidal: ['wet'], hydra: ['poison'], venomblood: ['poison'],
  leech: ['bleed'], chain: ['shock'], stormheart: ['shock', 'wet'], contagion: ['burn', 'poison', 'bleed', 'chill'], alchemy: ['oil', 'wet', 'chill'],
  sage: ['burn', 'chill', 'shock', 'poison', 'bleed', 'wet', 'oil', 'mark'], prism: ['oil', 'wet'],
};

export interface Profile { gives: Set<Status>; uses: Set<Status>; reacts: boolean; pet: boolean; spell: boolean }
const cache = new Map<string, Profile>();
export function profile(m: Mod): Profile {
  const hit = cache.get(m.id); if (hit) return hit;
  const gives = new Set<Status>(), uses = new Set<Status>();
  let reacts = false, pet = false;
  const acts = [...(m.fx ?? []).flatMap(f => { if (f.if) uses.add(f.if); if (f.on === 'react') reacts = true; if (f.say) pet = true; return f.do; })];
  const sp = m.flags?.find(f => f.startsWith('sp:'))?.slice(3);
  if (sp) acts.push(...(SPELLS[sp]?.acts ?? []));
  if (sp === 'fireball') gives.add('burn'); if (sp === 'frost') gives.add('chill'); if (sp === 'bolt') gives.add('shock');
  for (const a of acts) if (a.k === 'st') gives.add(a.s);
  for (const x of m.spec ?? []) { SPEC_USES[x]?.forEach(s => uses.add(s)); if (x === 'alchemy') reacts = true; if (x === 'prism') ['burn', 'chill', 'shock'].forEach(s => gives.add(s as Status)); if (x === 'pack') uses.add('mark'), (pet = true); }
  if (m.id === 'whistle' || m.id === 'beastbond') pet = true;
  const p = { gives, uses, reacts, pet, spell: !!sp };
  cache.set(m.id, p); return p;
}

/** Why a and b work together, or '' if they don't. */
export function synergy(a: Mod, b: Mod): string {
  if (a.id === b.id) return '';
  const A = profile(a), B = profile(b);
  for (const [x, y, name] of PAIRS) {
    if ((A.gives.has(x) && B.gives.has(y)) || (A.gives.has(y) && B.gives.has(x))) return name;
  }
  for (const s of A.uses) if (B.gives.has(s)) return `${b.name} applies ${s}`;
  for (const s of B.uses) if (A.gives.has(s)) return `uses your ${s}`;
  const reactive = (p: Profile) => [...p.gives].some(s => PAIRS.some(([x, y]) => x === s || y === s));
  if ((A.reacts && reactive(B)) || (B.reacts && reactive(A))) return 'reactions';
  if ((A.pet && B.pet) && (a.spec?.includes('pack') || b.spec?.includes('pack'))) return 'pets';
  if (A.spell && b.spec?.some(x => ['echo', 'prism', 'ouro', 'bloodmagic'].includes(x))) return 'spells';
  if (B.spell && a.spec?.some(x => ['echo', 'prism', 'ouro', 'bloodmagic'].includes(x))) return 'spells';
  return '';
}
