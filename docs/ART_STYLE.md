# dunge.io art style

Small, cute chibi pixel art in the spirit of the reference sheets: clean silhouettes, a heavy dark outline, chunky 3-tone shading, readable gear.

## Canvas and proportions
- Sprite canvas: 24x24. A figure sits on a 16x20 grid (12 columns wide plus room for weapons), with a ground shadow under the feet.
- Grounded, not chibi: the head is about 1/3.5 of the height. Head and neck take 6 rows (about 7 px wide), the body takes 11 rows.
- Body: shoulders, 4 rows of torso with arms at the sides, hands, hips, 3 rows of legs, feet. Hands are skin pixels at the end of each arm.

## Gender
- Every class has a set gender, so the roster reads as distinct people.
- Men: broader shoulders (8 px), short hair by default, can carry a beard.
- Women: narrower shoulders (6 px) and waist, a skirt or dress line, long hair falling behind the shoulders by default, and a blush pixel on the cheek.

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
- Two eyes on the 3rd head row: the far eye at x 5, the near eye at x 8, and a nose pixel at x 9.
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
