// Final shop prices, set by hand in the balance spreadsheet (dungeio-items-skills-spells.xlsx) and applied after
// the strategy nudges in data.ts. Items: gold, as Tom priced them. Skills: xp, priced with the same rules
// (stat values from his item prices, SPD worth the most, small or spread-out effects cheap, about as good per xp
// as a level-up), with keystones and the reworked skills set by hand.
export const ITEM_PRICE: Record<string, number> = {
  w_giantclub: 37,
  w_hungrysword: 100,
  axe: 33,
  greataxe: 45,
  w_thorncrown: 120,
  glacieraxe: 52,
  warhammer: 27,
  thundermaul: 41,
  cinderaxe: 31,
  power: 57,
  hammer: 61,
  vorpal: 63,
  flametongue: 51,
  cursedblade: 48,
  bloodaxe: 35,
  sword: 39,
  cleaver: 47,
  frostbrand: 30,
  longsword: 36,
  frostspear: 43,
  harpoon: 60,
  trident: 54,
  plaguesword: 62,
  berserkhelm: 23,
  longbow: 45,
  voltblade: 56,
  hunterbow: 45,
  viperfang: 24,
  emberblade: 30,
  mace: 25,
  flamewhip: 43,
  rapier: 50,
  ritualknife: 28,
  brand: 45,
  madmask: 26,
  sawblade: 25,
  flintlock: 20,
  blightbow: 22,
  foil: 35,
  dagger: 15,
  frostdagger: 19,
  gauntlet: 22,
  venomdagger: 18,
  knuckles: 20,
  skinknife: 18,
  helm: 25,
  serrated: 13,
  pepper: 12,
  icicle: 11,
  staticgloves: 11,
  greasy: 11,
  torch: 8,
  fangnecklace: 9,
  w_midas: 5,
  w_ancientshell: 5,
  w_beggarbowl: 5,
  hood: 26,
  wand0: 27,
  copper: 20,
  ration: 5,
  warding: 3,
  pillow: 11,
  battery: 12,
  manacrystal: 14,
  leather: 15,
  tinder: 20,
  nightshade: 9,
  cushion: 14,
  herbs: 21,
  mushroom: 16,
  pistol: 11,
  oilflask: 17,
  buckler: 16,
  robe: 31,
  cinder: 18,
  lampoil: 15,
  wizardhat: 21,
  potion: 10,
  serpentring: 18,
  piggy: 5,
  toxflask: 14,
  waterskin: 14,
  overring: 20,
  skates: 25,
  lunchbox: 15,
  gambeson: 20,
  moonamulet: 25,
  goldapple: 20,
  bubblewand: 21,
  tidering: 21,
  fireflask: 15,
  coldflask: 10,
  hook: 22,
  fish: 22,
  spyglass: 25,
  tarpot: 20,
  hellfire: 22,
  witchlamp: 16,
  snowglobe: 24,
  stormbottle: 24,
  blowgun: 18,
  snare: 15,
  glasshalo: 24,
  rageband: 15,
  spellbook: 31,
  lifeflask: 17,
  w_volcano: 25,
  w_manabomb: 17,
  hemoring: 10,
  octopus: 26,
  gland: 27,
  whip: 20,
  horn: 35,
  caltrops: 20,
  bloodstone: 27,
  conch: 27,
  jesterbells: 10,
  w_oathring: 35,
  crab: 35,
  overflowcup: 29,
  kiteshield: 40,
  lodestone: 29,
  charm: 10,
  knives: 30,
  sorcery: 40,
  cloud: 10,
  molotov: 5,
  bee: 30,
  ghost: 30,
  brazier: 15,
  conductor: 20,
  tarboots: 10,
  trackboots: 35,
  arcaneorb: 30,
  w_ragemask: 20,
  chain: 40,
  bellows: 32,
  slime: 32,
  beetle: 32,
  trapkit: 23,
  frostlantern: 17,
  fishnet: 20,
  smokebomb: 19,
  trophybelt: 12,
  cursedcoin: 28,
  bloodpact: 32,
  echobell: 33,
  spikebuckler: 46,
  wardstone: 20,
  w_featherboots: 34,
  sparkboots: 35,
  toad: 35,
  batpet: 35,
  prism: 20,
  snowman: 35,
  acidvial: 35,
  sludge: 35,
  hypnomirror: 18,
  runestaff: 42,
  ring: 21,
  mirror: 36,
  permafrost: 20,
  lavaboots: 38,
  penguin: 38,
  owl: 38,
  leechjar: 38,
  bounty: 32,
  shell: 38,
  eel: 38,
  falcon: 38,
  lotus: 38,
  puppet: 23,
  w_leadboots: 33,
  w_leechjar: 15,
  winterboots: 39,
  horseshoe: 19,
  whispercrown: 40,
  thorn: 27,
  salamander: 41,
  sling: 41,
  tidecharm: 41,
  oillamp: 30,
  hawk: 41,
  idol: 41,
  iceshield: 50,
  scorpion: 41,
  ledger: 30,
  parrot: 41,
  tarot: 41,
  w_monocle: 41,
  bandolier: 17,
  drum: 24,
  glasssword: 35,
  stormhelm: 43,
  thundercrown: 43,
  warhorn: 22,
  kaleidoscope: 27,
  trollblood: 17,
  voodoo: 43,
  hunterhood: 44,
  boots: 45,
  elixir: 39,
  tower: 45,
  stormstaff: 55,
  guardidol: 26,
  w_lightningrod: 26,
  crossbow: 46,
  yeti: 46,
  wintercrown: 38,
  divinghelm: 57,
  grudge: 30,
  capacitor: 36,
  witchbrew: 38,
  wolf: 32,
  firebomb: 46,
  thornshield: 46,
  coincannon: 5,
  spidersilk: 30,
  plume: 23,
  rod: 41,
  chalice: 34,
  contagion: 49,
  scorchmail: 49,
  coralarmor: 56,
  bloodhound: 49,
  dreamdust: 35,
  doll: 50,
  phoenixegg: 50,
  w_censer: 28,
  w_unstable: 40,
  frostcharm: 26,
  censer: 39,
  keg: 22,
  dragonscale: 51,
  rotmail: 51,
  cat: 32,
  fang: 25,
  fireworks: 30,
  hydrafang: 15,
  glacierheart: 54,
  refinery: 32,
  mimic: 32,
  w_icecoffin: 80,
  w_die: 35,
  plate: 43,
  rime: 57,
  apron: 22,
  magmacore: 57,
  crown: 59,
  kiln: 32,
  tesla: 36,
  plaguemask: 59,
  fortress: 65,
  mithril: 85,
  barbcloak: 50,
  heartcharm: 21,
  wand: 62,
  razormail: 53,
  pendant: 37,
  whistle: 75,
  aegis: 80,
  dragon: 65,
  lantern: 50,
  galvanic: 65,
  mistcloak: 50,
  w_ghostlantern: 55,
  amulet: 68,
  staff: 80,
  cloak: 70,
  windcloak: 71,
  hourglass: 100,
  shadow: 152,
};
export const SKILL_PRICE: Record<string, number> = {
  tough: 5,
  grit: 6,
  precision: 3,
  manaflow: 4,
  brawler: 6,
  quick: 12,
  meditate: 3,
  hide: 9,
  training: 10,
  ironskin: 10,
  keen: 4,
  arcane: 15,
  retaliate: 3,
  pstrike: 8,
  endure: 15,
  wall: 10,
  spellward: 9,
  deadly: 12,
  regen: 12,
  brace: 5,
  cleave: 10,
  wind: 13,
  evade: 20,
  ambush: 26,
  steady: 3,
  assassin: 17,
  berserk: 7,
  laststand: 15,
  vamp: 8,
  giant: 25,
  trance: 27,
  ward: 18,
  phoenix: 12,
  firefist: 3,
  hotblood: 3,
  kindling: 4,
  pyromancy: 8,
  heatwave: 3,
  combust: 3,
  wildfire: 3,
  frosttouch: 3,
  coldheart: 5,
  snowfight: 3,
  icearmor: 9,
  lullaby: 5,
  brittle: 3,
  grasp: 7,
  static: 3,
  surge: 5,
  reflexes: 11,
  overcharge: 14,
  thunderstruck: 7,
  stormheart: 10,
  envenom: 3,
  toxicskin: 3,
  miasma: 3,
  plaguebearer: 6,
  virulence: 12,
  lacerate: 3,
  vamptouch: 3,
  openveins: 15,
  bloodlust: 3,
  martyr: 3,
  soak: 3,
  sneeze: 3,
  hydro: 4,
  downpour: 3,
  riptide: 3,
  flood: 3,
  grease: 3,
  fuel: 3,
  demolition: 7,
  glare: 3,
  prey: 3,
  exploit: 16,
  predator: 3,
  thrill: 3,
  steampower: 3,
  catalyst: 3,
  chainreact: 6,
  mastery: 20,
  frogsummon: 3,
  wisp: 10,
  familiar: 6,
  beastbond: 25,
  nap: 3,
  picnic: 4,
  hug: 3,
  panic: 3,
  counter: 3,
  bulwark: 3,
  sing: 3,
  adrenaline: 5,
  barriermastery: 5,
  parry: 23,
  sharpen: 3,
  hiccups: 5,
  warmup: 3,
  quickdraw: 5,
  combo: 18,
  momentum: 3,
  rampage: 3,
  overkill: 12,
  whirlwind: 3,
  grudgeskill: 3,
  manatap: 3,
  clarity: 4,
  tome: 6,
  arcanestrike: 3,
  ouroboros: 8,
  spellweave: 12,
  pincher: 4,
  treasure: 3,
  sparks: 5,
  firewalk: 8,
  fireward: 7,
  ashheart: 3,
  blaze: 3,
  scorch: 3,
  ignition: 3,
  chillwind: 5,
  numb: 3,
  frostfang: 3,
  iceveins: 7,
  coldsnap: 3,
  deepfreeze: 3,
  hoarfrost: 3,
  chargeup: 4,
  staticskin: 3,
  arcflash: 3,
  thunderguard: 9,
  galvanize: 3,
  ionize: 4,
  spores: 3,
  toxicedge: 3,
  venomspit: 3,
  rot: 3,
  corrosion: 3,
  blight: 3,
  neurotoxin: 3,
  rend: 3,
  thornskin: 3,
  bloodscent: 3,
  hemophage: 3,
  bloodmoon: 16,
  gore: 3,
  sanguine: 4,
  splash: 3,
  drench: 12,
  springwater: 3,
  tidecall: 3,
  mistform: 12,
  undertow: 3,
  slippery: 3,
  oilslick: 6,
  tarpit: 4,
  sabotage: 4,
  flashpoint: 3,
  firebrand: 3,
  stalk: 3,
  huntersmark: 3,
  bloodtrail: 6,
  deadeye: 14,
  pursuit: 3,
  throat: 3,
  trophyhunter: 3,
  jest: 3,
  taunt: 3,
  illusion: 3,
  dazzle: 3,
  bewilder: 3,
  hysteria: 3,
  vertigo: 3,
  mindbreak: 3,
  guardup: 3,
  turtleup: 3,
  deflect: 3,
  shieldwall: 3,
  bastion: 4,
  heavyblow: 6,
  fury: 3,
  headsman: 10,
  drive: 3,
  bladedance: 3,
  overpower: 10,
  channel: 3,
  manashield: 3,
  spellsurge: 3,
  overload: 3,
  dressing: 3,
  secondwind: 3,
  feast: 3,
  regrowth: 3,
  jinx: 3,
  prankster: 3,
  chaos: 6,
  raven: 4,
  imp: 7,
  serpent: 13,
  reckless: 5,
  bloodrage: 3,
  painengine: 3,
  overclock: 13,
  deathwish: 9,
  coldblood: 10,
  burnout: 8,
  w_bloodrage: 17,
  w_glassmind: 19,
  w_turtle: 7,
  w_frenzy: 17,
  w_martyr: 3,
  w_overload: 12,
  w_pyrophile: 21,
  w_deathmark: 7,
  w_shortfuse: 5,
  w_hoarder: 3,
  w_icewall: 3,
  w_toxicblood: 3,
  w_reckless: 3,
  w_stoneskin: 12,
  w_manaburn: 4,
  w_thunderbody: 18,
  w_bloodfeast: 3,
  w_hairtrigger: 19,
  w_darkpact: 28,
  w_meatshield: 3,
};

/** Final cost overrides, applied after every other price step. The existing prices were kept as a set and reassigned by
 *  measured value (balance/valuation/reprice.csv): universal mods by rooms gained over a no-free-mod baseline, situational
 *  and build-around mods by how many other mods fit a build with them and how strong it and they are in that build.
 *  Each kind (items, skills, spells) and each group (universal / other) keeps its own price list. */
export const REPRICE: Record<string, number> = {
  acidvial: 43, // Acid Vial 35 -> 43 (universal)
  amulet: 59, // Amulet of Yendor 68 -> 59 (universal)
  apron: 38, // Alchemist Apron 22 -> 38 (situational)
  axe: 41, // Battle Axe 33 -> 41 (build-around)
  bandolier: 35, // Potion Bandolier 17 -> 35 (universal)
  barbcloak: 35, // Barbed Cloak 50 -> 35 (universal)
  batpet: 23, // Pet Bat 35 -> 23 (universal)
  battery: 11, // Battery 12 -> 11 (universal)
  bee: 31, // Pet Bee 30 -> 31 (universal)
  beetle: 30, // Pet Beetle 32 -> 30 (situational)
  bellows: 33, // Bellows 32 -> 33 (universal)
  berserkhelm: 32, // Berserker Helm 23 -> 32 (universal)
  blightbow: 43, // Blight Bow 22 -> 43 (universal)
  bloodhound: 22, // Pet Bloodhound 49 -> 22 (universal)
  bloodpact: 35, // Blood Pact 32 -> 35 (universal)
  bloodstone: 39, // Bloodstone 27 -> 39 (universal)
  blowgun: 15, // Blowgun 18 -> 15 (universal)
  boots: 42, // Boots of Haste 45 -> 42 (universal)
  bounty: 15, // Bounty Poster 32 -> 15 (universal)
  brand: 61, // Flame Brand 45 -> 61 (universal)
  brazier: 14, // Brazier 15 -> 14 (universal)
  bubblewand: 15, // Bubble Wand 21 -> 15 (universal)
  buckler: 25, // Buckler 16 -> 25 (universal)
  caltrops: 24, // Caltrops 20 -> 24 (universal)
  capacitor: 55, // Capacitor 36 -> 55 (situational)
  cat: 15, // Pet Cat 32 -> 15 (situational)
  censer: 44, // Smoking Censer 39 -> 44 (universal)
  chain: 62, // Chain Mail 40 -> 62 (universal)
  chalice: 32, // Blood Chalice 34 -> 32 (universal)
  charm: 8, // Lucky Charm 10 -> 8 (universal)
  cinder: 38, // Cinder Ring 18 -> 38 (situational)
  cinderaxe: 38, // Cinder Axe 31 -> 38 (universal)
  cleaver: 41, // Butcher Cleaver 47 -> 41 (universal)
  cloak: 14, // Elven Cloak 70 -> 14 (universal)
  cloud: 18, // Rain Cloud 10 -> 18 (situational)
  coincannon: 11, // Coin Cannon 5 -> 11 (situational)
  coldflask: 9, // Cold Snap Flask 10 -> 9 (universal)
  conch: 10, // Conch 27 -> 10 (universal)
  contagion: 21, // Contagion Jar 49 -> 21 (universal)
  copper: 36, // Copper Ring 20 -> 36 (situational)
  coralarmor: 54, // Coral Armor 56 -> 54 (universal)
  crossbow: 60, // Crossbow 46 -> 60 (universal)
  crown: 50, // Crown of Spikes 59 -> 50 (universal)
  cursedblade: 36, // Cursed Blade 48 -> 36 (universal)
  cursedcoin: 20, // Cursed Coin 28 -> 20 (build-around)
  cushion: 23, // Feather Cushion 14 -> 23 (universal)
  dagger: 25, // Dagger 15 -> 25 (universal)
  divinghelm: 52, // Diving Helm 57 -> 52 (universal)
  doll: 45, // Nesting Doll 50 -> 45 (universal)
  dragon: 80, // Dragonscale Shield 65 -> 80 (universal)
  dragonscale: 80, // Dragon Scale 51 -> 80 (universal)
  dreamdust: 20, // Dream Dust 35 -> 20 (universal)
  drum: 22, // Thunder Drum 24 -> 22 (universal)
  echobell: 17, // Echo Bell 33 -> 17 (situational)
  eel: 24, // Pet Eel 38 -> 24 (universal)
  elixir: 50, // Elixir of Life 39 -> 50 (universal)
  emberblade: 49, // Ember Blade 30 -> 49 (universal)
  falcon: 21, // Pet Falcon 38 -> 21 (universal)
  fangnecklace: 28, // Fang Necklace 9 -> 28 (situational)
  firebomb: 35, // Fire Bomb Kit 46 -> 35 (universal)
  fireflask: 26, // Fire Flask 15 -> 26 (universal)
  fireworks: 21, // Firework Crate 30 -> 21 (universal)
  fish: 29, // Pet Fish 22 -> 29 (universal)
  fishnet: 32, // Fishing Net 20 -> 32 (universal)
  flametongue: 45, // Flametongue 51 -> 45 (universal)
  flamewhip: 47, // Flame Whip 43 -> 47 (universal)
  flintlock: 22, // Flintlock 20 -> 22 (situational)
  foil: 43, // Fencing Foil 35 -> 43 (universal)
  fortress: 100, // Fortress Plate 65 -> 100 (universal)
  frostbrand: 40, // Frostbrand 30 -> 40 (universal)
  frostcharm: 14, // Frostbite Charm 26 -> 14 (build-around)
  frostdagger: 27, // Frost Dagger 19 -> 27 (universal)
  frostlantern: 20, // Frost Lantern 17 -> 20 (situational)
  frostspear: 41, // Frost Spear 43 -> 41 (universal)
  galvanic: 63, // Galvanic Plate 65 -> 63 (universal)
  gambeson: 46, // Gambeson 20 -> 46 (universal)
  gauntlet: 27, // Spiked Gauntlets 22 -> 27 (universal)
  ghost: 22, // Pet Ghost 30 -> 22 (universal)
  glacieraxe: 56, // Glacier Axe 52 -> 56 (universal)
  glacierheart: 62, // Glacier Heart 54 -> 62 (universal)
  gland: 15, // Venom Gland 27 -> 15 (situational)
  glasshalo: 41, // Glass Halo 24 -> 41 (situational)
  glasssword: 16, // Glass Sword 35 -> 16 (universal)
  goldapple: 40, // Golden Apple 20 -> 40 (universal)
  greasy: 17, // Greasy Gloves 11 -> 17 (universal)
  greataxe: 36, // Greataxe 45 -> 36 (build-around)
  grudge: 24, // Grudge Stone 30 -> 24 (universal)
  guardidol: 41, // Guardian Idol 26 -> 41 (universal)
  hammer: 51, // Thunder Hammer 61 -> 51 (universal)
  harpoon: 57, // Harpoon 60 -> 57 (universal)
  hawk: 23, // Pet Hawk 41 -> 23 (universal)
  heartcharm: 35, // Heart Charm 21 -> 35 (universal)
  hellfire: 30, // Hellfire Tome 22 -> 30 (universal)
  helm: 38, // Berserker Helm 25 -> 38 (universal)
  hemoring: 26, // Hemomancer Ring 10 -> 26 (build-around)
  herbs: 20, // Healing Herbs 21 -> 20 (universal)
  hood: 10, // Hood of Wisdom 26 -> 10 (universal)
  hook: 10, // Butcher Hook 22 -> 10 (situational)
  horn: 27, // Hunting Horn 35 -> 27 (universal)
  hourglass: 38, // Hourglass 100 -> 38 (universal)
  hunterbow: 38, // Hunter Bow 45 -> 38 (universal)
  hunterhood: 26, // Hunter's Hood 44 -> 26 (universal)
  hydrafang: 29, // Hydra Fang 15 -> 29 (situational)
  hypnomirror: 20, // Hypno Mirror 18 -> 20 (situational)
  iceshield: 59, // Ice Shield 50 -> 59 (universal)
  icicle: 32, // Icicle 11 -> 32 (situational)
  idol: 20, // Cursed Idol 41 -> 20 (situational)
  jesterbells: 15, // Jester Bells 10 -> 15 (situational)
  kaleidoscope: 45, // Kaleidoscope 27 -> 45 (situational)
  keg: 30, // Powder Keg 22 -> 30 (universal)
  kiln: 15, // Dwarven Kiln 32 -> 15 (universal)
  kiteshield: 45, // Kite Shield 40 -> 45 (universal)
  knives: 35, // Throwing Knives 30 -> 35 (universal)
  knuckles: 18, // Brass Knuckles 20 -> 18 (situational)
  lampoil: 32, // Lamp Oil 15 -> 32 (situational)
  lantern: 26, // Everflame Lantern 50 -> 26 (situational)
  lavaboots: 45, // Lava Boots 38 -> 45 (universal)
  leather: 28, // Leather Armor 15 -> 28 (universal)
  ledger: 5, // Bounty Ledger 30 -> 5 (situational)
  leechjar: 21, // Leech Jar 38 -> 21 (situational)
  lifeflask: 3, // Life Flask 17 -> 3 (universal)
  lodestone: 43, // Lodestone Shield 29 -> 43 (universal)
  longbow: 40, // Longbow 45 -> 40 (universal)
  longsword: 40, // Longsword 36 -> 40 (universal)
  lotus: 46, // Lotus Incense 38 -> 46 (situational)
  lunchbox: 30, // Lunchbox 15 -> 30 (universal)
  mace: 41, // Mace 25 -> 41 (universal)
  madmask: 31, // Mask of Madness 26 -> 31 (universal)
  magmacore: 65, // Magma Core 57 -> 65 (universal)
  manacrystal: 27, // Mana Crystal 14 -> 27 (situational)
  mimic: 14, // Pet Mimic 32 -> 14 (universal)
  mirror: 20, // Mirror Shield 36 -> 20 (situational)
  mistcloak: 11, // Mist Cloak 50 -> 11 (universal)
  mithril: 100, // Mithril Coat 85 -> 100 (universal)
  moonamulet: 21, // Moon Amulet 25 -> 21 (universal)
  mushroom: 46, // Witchcap Mushroom 16 -> 46 (universal)
  nightshade: 15, // Nightshade 9 -> 15 (universal)
  octopus: 30, // Pet Octopus 26 -> 30 (universal)
  oilflask: 11, // Oil Flask 17 -> 11 (universal)
  oillamp: 20, // Oil Lamp 30 -> 20 (universal)
  overflowcup: 23, // Overflow Cup 29 -> 23 (build-around)
  overring: 35, // Overcharged Ring 20 -> 35 (situational)
  owl: 16, // Pet Owl 38 -> 16 (universal)
  parrot: 18, // Pet Parrot 41 -> 18 (situational)
  pendant: 10, // Ruby Pendant 37 -> 10 (universal)
  penguin: 12, // Pet Penguin 38 -> 12 (universal)
  pepper: 32, // Hot Pepper 12 -> 32 (situational)
  permafrost: 37, // Permafrost Ring 20 -> 37 (situational)
  phoenixegg: 39, // Phoenix Egg 50 -> 39 (universal)
  piggy: 10, // Piggy Bank 5 -> 10 (build-around)
  pillow: 21, // Comfy Pillow 11 -> 21 (universal)
  plaguemask: 51, // Plague Mask 59 -> 51 (universal)
  plaguesword: 53, // Plague Sword 62 -> 53 (universal)
  plate: 57, // Plate Armor 43 -> 57 (universal)
  plume: 30, // Phoenix Plume 23 -> 30 (universal)
  potion: 24, // Healing Potion 10 -> 24 (universal)
  power: 51, // Gauntlets of Power 57 -> 51 (universal)
  prism: 36, // Prism 20 -> 36 (situational)
  puppet: 5, // Puppet Strings 23 -> 5 (situational)
  rageband: 20, // Rage Band 15 -> 20 (universal)
  rapier: 48, // Rapier 50 -> 48 (universal)
  ration: 10, // Food Ration 5 -> 10 (situational)
  razormail: 50, // Razor Mail 53 -> 50 (universal)
  refinery: 50, // Refinery 32 -> 50 (situational)
  rime: 50, // Rime Mail 57 -> 50 (universal)
  ring: 56, // Ring of Vigor 21 -> 56 (universal)
  ritualknife: 40, // Ritual Knife 28 -> 40 (universal)
  robe: 30, // Mage Robe 31 -> 30 (universal)
  rod: 50, // Lightning Rod 41 -> 50 (universal)
  rotmail: 65, // Rotting Mail 51 -> 65 (universal)
  runestaff: 32, // Rune Staff 42 -> 32 (universal)
  salamander: 32, // Pet Salamander 41 -> 32 (universal)
  sawblade: 32, // Sawblade 25 -> 32 (universal)
  scorchmail: 54, // Scorched Mail 49 -> 54 (universal)
  scorpion: 26, // Pet Scorpion 41 -> 26 (universal)
  serpentring: 35, // Serpent Ring 18 -> 35 (situational)
  serrated: 25, // Serrated Knife 13 -> 25 (universal)
  shadow: 49, // Cloak of Shadows 152 -> 49 (universal)
  shell: 46, // Turtle Shell 38 -> 46 (universal)
  skates: 41, // Ice Skates 25 -> 41 (situational)
  skinknife: 33, // Skinning Knife 18 -> 33 (situational)
  slime: 17, // Pet Slime 32 -> 17 (universal)
  sling: 12, // Snowball Sling 41 -> 12 (situational)
  sludge: 34, // Pet Sludge 35 -> 34 (situational)
  smokebomb: 10, // Smoke Bomb 19 -> 10 (universal)
  snare: 20, // Snare 15 -> 20 (situational)
  snowglobe: 16, // Snow Globe 24 -> 16 (universal)
  snowman: 41, // Pet Snowman 35 -> 41 (universal)
  sorcery: 34, // Ring of Sorcery 40 -> 34 (universal)
  sparkboots: 39, // Spark Boots 35 -> 39 (universal)
  spellbook: 27, // Spellbook 31 -> 27 (universal)
  spidersilk: 20, // Spider Silk 30 -> 20 (universal)
  spikebuckler: 38, // Spiked Buckler 46 -> 38 (situational)
  spyglass: 20, // Spyglass 25 -> 20 (universal)
  staff: 46, // Archmage Staff 80 -> 46 (universal)
  staticgloves: 25, // Static Gloves 11 -> 25 (universal)
  stormbottle: 18, // Storm in a Bottle 24 -> 18 (universal)
  stormhelm: 30, // Storm Helm 43 -> 30 (universal)
  stormstaff: 50, // Stormcaller Staff 55 -> 50 (universal)
  sword: 41, // Long Sword 39 -> 41 (universal)
  tarboots: 30, // Tar Boots 10 -> 30 (universal)
  tarot: 39, // Tarot Deck 41 -> 39 (universal)
  tesla: 18, // Tesla Coil 36 -> 18 (situational)
  thorn: 35, // Spiked Shield 27 -> 35 (universal)
  thornshield: 43, // Thorn Shield 46 -> 43 (universal)
  thundercrown: 41, // Thunder Crown 43 -> 41 (universal)
  thundermaul: 38, // Thunder Maul 41 -> 38 (universal)
  tidecharm: 15, // Tide Charm 41 -> 15 (situational)
  tidering: 35, // Tide Ring 21 -> 35 (situational)
  tinder: 35, // Tinderbox 20 -> 35 (universal)
  toad: 22, // Pet Toad 35 -> 22 (situational)
  torch: 27, // Torch 8 -> 27 (universal)
  tower: 70, // Tower Shield 45 -> 70 (universal)
  toxflask: 26, // Toxic Flask 14 -> 26 (universal)
  trapkit: 15, // Trap Kit 23 -> 15 (universal)
  trident: 49, // Trident 54 -> 49 (universal)
  trophybelt: 5, // Trophy Belt 12 -> 5 (situational)
  venomdagger: 32, // Venom Dagger 18 -> 32 (universal)
  viperfang: 37, // Viper Fang 24 -> 37 (universal)
  voltblade: 38, // Volt Blade 56 -> 38 (universal)
  voodoo: 22, // Voodoo Doll 43 -> 22 (universal)
  vorpal: 68, // Vorpal Blade 63 -> 68 (universal)
  w_ancientshell: 20, // Ancient Shell 5 -> 20 (build-around)
  w_censer: 25, // Plague Censer 28 -> 25 (situational)
  w_die: 12, // Loaded Die 35 -> 12 (build-around)
  w_featherboots: 41, // Featherweight Boots 34 -> 41 (build-around)
  w_ghostlantern: 17, // Ghost Lantern 55 -> 17 (build-around)
  w_giantclub: 33, // Giant's Club 37 -> 33 (build-around)
  w_hungrysword: 65, // Hungry Sword 100 -> 65 (universal)
  w_icecoffin: 152, // Ice Coffin 80 -> 152 (universal)
  w_leadboots: 85, // Lead Boots 33 -> 85 (universal)
  w_leechjar: 5, // Leech Jar 15 -> 5 (build-around)
  w_lightningrod: 27, // Lightning Rod 26 -> 27 (situational)
  w_manabomb: 24, // Mana Bomb 17 -> 24 (build-around)
  w_monocle: 31, // Cursed Monocle 41 -> 31 (universal)
  w_oathring: 45, // Oath Ring 35 -> 45 (universal)
  w_ragemask: 28, // Rage Mask 20 -> 28 (build-around)
  w_thorncrown: 71, // Crown of Thorns 120 -> 71 (universal)
  w_unstable: 57, // Unstable Bomb 40 -> 57 (universal)
  w_volcano: 55, // Volcano Heart 25 -> 55 (universal)
  wand: 120, // Wand of Lightning 62 -> 120 (universal)
  wand0: 18, // Apprentice Wand 27 -> 18 (universal)
  warding: 13, // Charm of Warding 3 -> 13 (universal)
  wardstone: 22, // Ward Stone 20 -> 22 (universal)
  warhammer: 35, // War Hammer 27 -> 35 (universal)
  warhorn: 19, // War Horn 22 -> 19 (universal)
  waterskin: 25, // Waterskin 14 -> 25 (universal)
  whip: 38, // Briar Whip 20 -> 38 (universal)
  whispercrown: 25, // Crown of Whispers 40 -> 25 (universal)
  whistle: 9, // Pack Whistle 75 -> 9 (situational)
  windcloak: 20, // Wind Cloak 71 -> 20 (universal)
  winterboots: 22, // Winter Boots 39 -> 22 (universal)
  wintercrown: 30, // Winter Crown 38 -> 30 (universal)
  witchbrew: 75, // Witch Brew 38 -> 75 (situational)
  witchlamp: 43, // Witchfire Lantern 16 -> 43 (universal)
  wizardhat: 17, // Wizard Hat 21 -> 17 (universal)
  wolf: 19, // Pet Wolf 32 -> 19 (universal)
  yeti: 57, // Yeti Fur 46 -> 57 (universal)
  ambush: 23, // Ambush 33 -> 23 (universal)
  arcane: 13, // Arcane Mind 20 -> 13 (universal)
  arcflash: 10, // Arc Flash 6 -> 10 (situational)
  ashheart: 8, // Ash Heart 6 -> 8 (situational)
  assassin: 10, // Assassinate 23 -> 10 (universal)
  barriermastery: 16, // Barrier Mastery 9 -> 16 (universal)
  bastion: 18, // Bastion 8 -> 18 (universal)
  beastbond: 6, // Beast Bond 31 -> 6 (situational)
  berserk: 11, // Berserk 10 -> 11 (universal)
  bloodlust: 9, // Bloodlust 6 -> 9 (universal)
  bloodmoon: 6, // Blood Moon 21 -> 6 (build-around)
  bloodscent: 8, // Blood Scent 6 -> 8 (situational)
  bloodtrail: 6, // Blood Trail 10 -> 6 (universal)
  brace: 18, // Brace 9 -> 18 (universal)
  brawler: 9, // Brawler 10 -> 9 (universal)
  burnout: 9, // Burnout 11 -> 9 (universal)
  catalyst: 19, // Catalyst 6 -> 19 (situational)
  chainreact: 13, // Chain Reaction 10 -> 13 (situational)
  chaos: 19, // Chaos Theory 10 -> 19 (situational)
  chargeup: 6, // Charge Up 8 -> 6 (universal)
  chillwind: 10, // Chill Wind 9 -> 10 (universal)
  clarity: 6, // Clarity 8 -> 6 (universal)
  cleave: 9, // Cleave 14 -> 9 (universal)
  coldblood: 10, // Cold Blood 14 -> 10 (universal)
  combo: 6, // Combo 24 -> 6 (universal)
  dazzle: 8, // Dazzle 6 -> 8 (universal)
  deadeye: 6, // Deadeye 19 -> 6 (situational)
  deadly: 6, // Deadly Aim 16 -> 6 (situational)
  deathwish: 6, // Death Wish 13 -> 6 (situational)
  deflect: 10, // Deflect 6 -> 10 (situational)
  demolition: 25, // Demolitions 10 -> 25 (situational)
  downpour: 8, // Downpour 6 -> 8 (universal)
  drench: 14, // Backwash 16 -> 14 (universal)
  endure: 34, // Endurance 20 -> 34 (universal)
  evade: 6, // Evasion 26 -> 6 (universal)
  exploit: 6, // Exploit Weakness 21 -> 6 (situational)
  familiar: 6, // Familiar 10 -> 6 (situational)
  feast: 9, // Feast 6 -> 9 (universal)
  firefist: 8, // Fire Fist 6 -> 8 (universal)
  firewalk: 6, // Fire Walk 11 -> 6 (universal)
  fireward: 8, // Fire Ward 10 -> 8 (universal)
  flashpoint: 10, // Flashpoint 6 -> 10 (situational)
  giant: 26, // Giant's Strength 31 -> 26 (universal)
  grasp: 14, // Winter's Grasp 10 -> 14 (situational)
  guardup: 14, // Guard Up 6 -> 14 (universal)
  headsman: 6, // Headsman 14 -> 6 (universal)
  heatwave: 13, // Heatwave 6 -> 13 (universal)
  heavyblow: 16, // Heavy Blow 10 -> 16 (situational)
  hiccups: 6, // Hiccups 9 -> 6 (universal)
  hide: 24, // Thick Hide 13 -> 24 (universal)
  hoarfrost: 29, // Hoarfrost 6 -> 29 (situational)
  hotblood: 13, // Hot Blood 6 -> 13 (universal)
  hug: 9, // Hug 6 -> 9 (universal)
  hydro: 6, // Hydrotherapy 8 -> 6 (universal)
  icearmor: 18, // Ice Armor 13 -> 18 (universal)
  iceveins: 16, // Ice Veins 10 -> 16 (universal)
  imp: 6, // Summon Imp 10 -> 6 (universal)
  ionize: 31, // Ionize 8 -> 31 (situational)
  ironskin: 20, // Iron Skin 14 -> 20 (universal)
  keen: 6, // Keen Eye 8 -> 6 (universal)
  kindling: 10, // Kindling 8 -> 10 (situational)
  laststand: 6, // Last Stand 20 -> 6 (universal)
  manaflow: 6, // Mana Flow 8 -> 6 (situational)
  mastery: 14, // Elemental Mastery 26 -> 14 (universal)
  mistform: 6, // Mist Form 16 -> 6 (universal)
  neurotoxin: 9, // Neurotoxin 6 -> 9 (situational)
  numb: 8, // Numbing Cold 6 -> 8 (universal)
  openveins: 6, // Exsanguinate 20 -> 6 (build-around)
  ouroboros: 8, // Ouroboros 11 -> 8 (build-around)
  overcharge: 10, // Overcharge 19 -> 10 (build-around)
  overclock: 11, // Overclock 18 -> 11 (universal)
  overkill: 6, // Overkill 16 -> 6 (situational)
  overload: 10, // Overload 6 -> 10 (situational)
  overpower: 6, // Wild Magic 14 -> 6 (build-around)
  panic: 15, // Panic Button 6 -> 15 (universal)
  parry: 16, // Parry 29 -> 16 (situational)
  phoenix: 20, // Phoenix Soul 16 -> 20 (universal)
  picnic: 6, // Picnic 8 -> 6 (situational)
  pincher: 6, // Penny Pincher 8 -> 6 (situational)
  plaguebearer: 14, // Plague Bearer 10 -> 14 (universal)
  pstrike: 16, // Power Strike 11 -> 16 (universal)
  pyromancy: 16, // Pyromancy 11 -> 16 (situational)
  quick: 10, // Quickness 16 -> 10 (universal)
  raven: 6, // Summon Raven 8 -> 6 (universal)
  reckless: 11, // Reckless Swing 9 -> 11 (build-around)
  reflexes: 9, // Lightning Reflexes 15 -> 9 (universal)
  regen: 10, // Regeneration 16 -> 10 (universal)
  rot: 10, // Rot 6 -> 10 (universal)
  scorch: 35, // Scorch 6 -> 35 (situational)
  serpent: 10, // Summon Serpent 18 -> 10 (universal)
  sing: 10, // Sing 6 -> 10 (universal)
  sparks: 14, // Sparks 9 -> 14 (universal)
  spellward: 8, // Spell Ward 13 -> 8 (universal)
  spellweave: 6, // Spellweave 16 -> 6 (universal)
  steady: 8, // Steady Breath 6 -> 8 (build-around)
  steampower: 21, // Steam Power 6 -> 21 (situational)
  stormheart: 6, // Storm Heart 14 -> 6 (situational)
  surge: 6, // Storm Surge 9 -> 6 (universal)
  tarpit: 6, // Tar Pit 8 -> 6 (universal)
  taunt: 14, // Taunt 6 -> 14 (situational)
  thrill: 21, // Thrill 6 -> 21 (situational)
  thunderguard: 16, // Thunder Guard 13 -> 16 (universal)
  thunderstruck: 6, // Thunderstruck 10 -> 6 (universal)
  tome: 6, // Scholar 10 -> 6 (build-around)
  tough: 16, // Toughness 9 -> 16 (universal)
  toxicskin: 14, // Toxic Skin 6 -> 14 (universal)
  trance: 26, // Battle Trance 34 -> 26 (universal)
  turtleup: 10, // Turtle Up 6 -> 10 (universal)
  undertow: 25, // Undertow 6 -> 25 (situational)
  vamp: 6, // Vampirism 11 -> 6 (universal)
  venomspit: 10, // Venom Spit 6 -> 10 (situational)
  vertigo: 20, // Vertigo 6 -> 20 (situational)
  virulence: 8, // Virulence 16 -> 8 (build-around)
  w_bloodrage: 20, // Blood Rage 23 -> 20 (universal)
  w_darkpact: 11, // Dark Pact 35 -> 11 (situational)
  w_deathmark: 6, // Death Mark 10 -> 6 (situational)
  w_frenzy: 11, // Frenzied Pace 23 -> 11 (universal)
  w_glassmind: 8, // Glass Mind 25 -> 8 (build-around)
  w_hairtrigger: 24, // Hair Trigger 25 -> 24 (situational)
  w_icewall: 23, // Ice Wall 6 -> 23 (universal)
  w_manaburn: 6, // Mana Burn 8 -> 6 (build-around)
  w_meatshield: 23, // Meat Shield 6 -> 23 (universal)
  w_overload: 6, // Overload 16 -> 6 (situational)
  w_pyrophile: 16, // Pyrophile 26 -> 16 (universal)
  w_reckless: 10, // Reckless Abandon 6 -> 10 (build-around)
  w_shortfuse: 8, // Short Fuse 9 -> 8 (universal)
  w_stoneskin: 31, // Stone Skin 16 -> 31 (universal)
  w_thunderbody: 16, // Thunder Body 24 -> 16 (build-around)
  w_toxicblood: 16, // Toxic Blood 6 -> 16 (universal)
  w_turtle: 24, // Turtle Stance 10 -> 24 (universal)
  wall: 26, // Shield Wall 14 -> 26 (universal)
  ward: 33, // Holy Ward 24 -> 33 (universal)
  wildfire: 11, // Wildfire 6 -> 11 (universal)
  wind: 13, // Second Wind 18 -> 13 (universal)
  wisp: 9, // Summon Wisp 14 -> 9 (universal)
  barrage: 5, // Arcane Barrage 13 -> 5 (situational)
  befuddle: 5, // Befuddle 6 -> 5 (situational)
  blizzard: 6, // Blizzard 14 -> 6 (universal)
  bloodleech: 5, // Blood Leech 6 -> 5 (situational)
  bloodlet: 10, // Hemorrhage 6 -> 10 (situational)
  bloodrain: 6, // Blood Rain 10 -> 6 (situational)
  bolt: 10, // Lightning Bolt 13 -> 10 (universal)
  bubble: 13, // Bubble 6 -> 13 (universal)
  chainl: 10, // Chain Lightning 13 -> 10 (situational)
  ember: 14, // Ember 5 -> 14 (situational)
  frost: 16, // Frost Nova 10 -> 16 (universal)
  frostbolt: 5, // Frostbolt 6 -> 5 (situational)
  frostnova: 13, // Frost Nova 10 -> 13 (situational)
  hex: 9, // Hex 5 -> 9 (situational)
  inferno: 13, // Inferno 14 -> 13 (universal)
  madness: 6, // Madness 14 -> 6 (situational)
  manaleech: 4, // Mana Leech 6 -> 4 (situational)
  meteor: 14, // Meteor 16 -> 14 (universal)
  napalm: 6, // Napalm 9 -> 6 (situational)
  slick: 6, // Slick 5 -> 6 (situational)
  spark: 6, // Spark 5 -> 6 (situational)
  staticfield: 10, // Static Field 6 -> 10 (situational)
  stoneskin: 14, // Stone Skin 6 -> 14 (universal)
  sunbeam: 6, // Sunbeam 13 -> 6 (universal)
  tempest: 13, // Tempest 14 -> 13 (situational)
  thunder: 6, // Thunderclap 10 -> 6 (situational)
  tidal: 6, // Tidal Wave 10 -> 6 (situational)
  toxin: 14, // Toxin 5 -> 14 (situational)
  venombolt: 10, // Venom Bolt 6 -> 10 (situational)
  waterjet: 5, // Water Jet 4 -> 5 (situational)
};
