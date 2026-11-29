# dunge.io art style

Small, cute chibi pixel art in the spirit of the reference sheets: clean silhouettes, a heavy dark outline, chunky 3-tone shading, readable gear.

## Canvas and proportions
- Sprite canvas: 20x20. Characters sit on a 16x18 grid with a 1px ground shadow under the feet.
- The head is about two thirds of the height: 12 rows of head (7 hair/hat + 5 face), 6 rows of body.
- The head is 13–14 px wide. The body is 8–10 px wide, so the head always overhangs the shoulders.
- Short, stubby body: 2–3 rows of torso, 1 row of legs, 1 row of feet. Hands are single skin pixels sticking out at the sides.

## View and facing
- 3/4 view. Heroes face right, foes are mirrored to face left, so the two sides look at each other in battle.
- The back of the head (left) shows hair down to the jaw. The face window takes the right two thirds.
- The weapon is held in the back hand and drawn in front of the back of the head, like the reference knight. Shields sit on the near side, over the body.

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
- Eyes sit on the 2nd and 3rd face rows, right under the bangs: a white pixel then a dark pupil on the top row, pupil only on the row below.
- Far eye at x 5–6, near eye at x 10–11.
- Soft blush pixels on the 4th face row under each eye. No mouth.
- Bang tips dip into the first face row.

## Colour
- Saturated but earthy: brick reds, moss greens, slate blues, warm browns, bone whites. Avoid pure black fills or neon except on glows (q).
- Each class has one signature colour on the body (its class colour) and one accent (hat, cape or gear).
- Glows (gems, eyes of undead, potions) use the unshaded `q` material.

## Monsters
- Humanoids use the same chibi base, mirrored, with skin colour and headgear telling them apart (green goblins, grey-green orcs, bone skeletons).
- Beasts use their own masks with the same black outline, top-lit highlight and underside shadow.
- Bosses keep the same rules but can be wider than 16 px.

## Where it lives
- `src/folk.ts`: grids for heads, bodies, backs, worn gear, weapons; the palette ramps (`shadowOf`, `lightOf`); `CLASS_FOLK` and `MON_FOLK` specs; beast masks.
- Material letters: lowercase = base, UPPERCASE = shadow, highlight letters `i o v u y z j r f` map to `h c m w g x t p s`.
