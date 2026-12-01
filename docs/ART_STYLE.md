# Art style

**Current skin: drawn with [pxl](https://github.com/NativeFlora/pxl)** (pixel art as code). Every sprite lives in `art/*.px.js`; `npm run art` builds them and packs the PNGs into `src/art.gen.ts` as data URLs, which `src/sprites.ts` and `src/home.ts` look up by name. After adding items, skills or spells, run `npm run artdata` (dumps shapes and colours to `art/gamedata.gen.js`) then `npm run art`. pxl is found at `../pxl/bin/pxl.js` or `$PXL`.

- **Mood:** the world is dark: browns and greys of stone, earth and iron, lit by torches. Only the hero is bright.
- **Units** (heroes, foes, townsfolk) are drawn in the manner of small tactics-game units: chunky figures with big helmets, hoods and hats, tiny 1px eyes, and gear that says their role. Each is one 22x22 grid of material letters (`art/kit.px.js`): `s` skin, `h` hair, `m` steel, `a`/`b` cloth, `c` gold, `w` wood, `l` leather, `e` extra, `g` glow, `f` fur; `k` ink, `o` white. A shading pass lights every material from the top left (lit top and left rim, shaded bottom and right, a cast shadow under whatever overlaps it); an uppercase letter forces that material's shadow, its digit its light. One merged outline (`#211419`) around the figure.
- **Heroes** (`art/heroes.px.js`): bright, saturated, each drawn from its class: the Knight's plume and heater shield, the Pirate's peg leg, the Witch's cat.
- **Monsters** (`art/monsters.px.js`) and **bosses** (`art/bosses.px.js`, 30x30): muted browns and greys, colour only in eyes, embers and glows. Small things stay small in the grid. Drawn facing right, mirrored to face the hero.
- **Townsfolk** (`art/npcs.px.js`): muted, each reads as its trade (the cook's toque and ladle, the jeweler's loupe and gem).
- **Items** (`art/shapes.px.js`, 16x16): iron, wood, leather, brass and bone, with the item's colour (gem, liquid, enchantment) as the accent; an effect colour tints the metal when there is no gem.
- **Skills:** a rune glyph lit in the skill's colour on a dark stone tablet. **Spells:** the glowing effect on a dark orb.
- **World** (`art/world.px.js`): the arena wall and floor, the page's brick tile, the home scene's tiling strips (mountains, hills, grass, earth) and the cliff door, and `ui_frame`, the iron-bound stone nine-slice every panel is framed with.

## Earlier styles

The notes below describe the earlier hand-drawn style. They are kept for reference, and the fallback drawers in `folk.ts` still follow them.

# dunge.io art style

Small, cute chibi pixel art in the spirit of the reference sheets: clean silhouettes, a heavy dark outline, chunky 3-tone shading, readable gear.

## Canvas and proportions
- Sprite canvas: 24x24. A figure sits on a 16x16 grid with a ground shadow under the feet.
- Squat and sturdy: the body fits roughly in a square, about as wide as it is tall (around 12 wide by 14 tall). Weapons and staves may stick out of that square.
- Head: 5 rows, about 7 px wide, with no separate neck. Body: 8 rows: shoulders, 3 rows of torso with arms at the sides, hands on the belt row, hips, a short row of legs, feet.

## Gender
- Every class has a set gender, so the roster reads as distinct people.
- Men: broad shoulders (10 px), short hair by default, can carry a beard.
- Women: narrower shoulders (8 px) and waist, a flared skirt or dress line, long hair falling behind the shoulders by default, and a blush pixel on the cheek.

## View and facing
- 3/4 view. Heroes face right, foes are mirrored to face left, so the two sides look at each other in battle.
- The back of the head (left) shows hair; the face, eyes and a one-pixel nose are on the right.
- Weapons are held in the near hand, by a grip point (`@` in the weapon grids), so long weapons rise past the head. Shields are on the far arm, in front of the body.

## Outline
- One near-black outline (`#1a1216`) around the outer silhouette of every layer.
- No black lines inside a layer. Inner edges are separated with the shadow tone.
- Weapons, shields and capes are separate layers, so they get their own outline where they cross the body.

## Shading
- Light comes from the top left.
- Every material has three tones: highlight (warmer, lighter), base, shadow (darker, shifted slightly toward purple).
- The right and bottom edges of each shape automatically take the shadow tone.
- Skin directly under hair, hats or helmets gets a warm shadow (the bang shadow across the brow).
- Hair has a highlight streak upper left and a few shadow strands in the bangs. Keep clusters of 2+ pixels. Avoid single-pixel noise.

## Face
- Two eyes on the 3rd head row: the far eye at x 5, the near eye at x 9, and a nose pixel at x 10.
- Skin under hair, hats and helmets takes a warm shadow. No mouth.

## Colour
- Saturated but earthy: brick reds, moss greens, slate blues, warm browns, bone whites. Avoid pure black fills or neon except on glows (q).
- Each class has one signature colour on the body (its class colour) and one accent (hat, cape or gear).
- Glows (gems, eyes of undead, potions) use the unshaded `q` material.

## Monsters
- Humanoids use the same chibi base, mirrored, with skin colour and headgear telling them apart (green goblins, grey-green orcs, bone skeletons).
- Beasts use their own masks with the same black outline, top-lit highlight and underside shadow.
- Bosses keep the same rules but can be wider than 16 px.

## Stats screen
- Before the run, each stat is coloured against a standard hero (the median of every class over many days): green above, yellow about standard, orange a little below, red well below.

## Where it lives
- `src/folk.ts`: grids for heads, bodies, backs, worn gear, weapons; the palette ramps (`shadowOf`, `lightOf`); `CLASS_FOLK` and `MON_FOLK` specs; beast masks.
- Material letters: lowercase = base, UPPERCASE = shadow, highlight letters `i o v u y z j r f` map to `h c m w g x t p s`.
