#!/usr/bin/env python3
"""Build the optional "HD" skin from the GandalfHardcore sprite packs.

The packs' licence allows using them in a game but not redistributing them, so neither the packs nor
anything cut from them is committed. This script reads the unzipped packs from a local folder and writes
src/skin.gen.ts (git-ignored). `npm run build` bundles it when present; without it the game ships the
classic art only and the skin toggle is hidden.

    python3 scripts/skin.py [PACKS_DIR]     # default: $GH_PACKS or ../gh-packs

PACKS_DIR holds one folder per unzipped pack (any names); files are found by their names inside.
Needs Pillow.
"""
import base64, glob, io, json, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PACKS = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('GH_PACKS', os.path.join(ROOT, '..', 'gh-packs'))
OUT = os.path.join(ROOT, 'src', 'skin.gen.ts')

FILES = {}
for p in glob.glob(os.path.join(PACKS, '**', '*.png'), recursive=True):
    rel = p.replace('\\', '/')
    FILES.setdefault(os.path.basename(p)[:-4].strip().lower(), []).append(rel)

def find(name, prefer=''):
    """A pack file by name; `prefer` picks among same-named files (e.g. 'Male Hand' vs 'Female Hand')."""
    c = FILES.get(name.lower())
    if not c: raise SystemExit(f'missing sprite: {name!r} (is {PACKS} the unzipped packs?)')
    for p in c:
        if prefer and prefer.lower() in p.lower(): return p
    return c[0]

_img = {}
def img(path):
    if path not in _img: _img[path] = Image.open(path).convert('RGBA')
    return _img[path]

FW, FH = 80, 64            # character sheet frame
CROP = (14, 10, 66, 62)    # 52x52 square round the figure (room for tall hats), feet near the bottom
IDLE = [(0, c) for c in range(5)]

def layer_path(name, g):
    """Resolve a layer name for a gender: hand items, masks, gloves and hats come in male and female cuts."""
    gender = 'Female' if g == 'f' else 'Male'
    for cand in (f'{gender} {name}', f'{name} {g.upper()}', name):
        if cand.lower() in FILES: return find(cand, f'{gender} ')
    return find(name, f'{gender} ')

def compose(spec, frames=IDLE, flip=False):
    """Stack layers (back to front) for each frame; returns cropped 52x52 frames."""
    g = spec['g']
    paths = [layer_path(n, g) for n in spec.get('back', [])]
    paths.append(find(spec['skin']) if ' skin' in spec['skin'].lower() and 'colors' not in spec['skin'] else find(spec['skin']))
    paths += [layer_path(n, g) for n in spec.get('wear', [])]
    paths += [layer_path(n, g) for n in spec.get('front', [])]
    out = []
    for r, c in frames:
        f = Image.new('RGBA', (FW, FH))
        for p in paths:
            f.alpha_composite(img(p).crop((c * FW, r * FH, c * FW + FW, r * FH + FH)))
        f = f.crop(CROP)
        out.append(f.transpose(Image.FLIP_LEFT_RIGHT) if flip else f)
    return out

def small(sheet, frames=5, size=32, flip=False, row=0):
    """A 32x32 creature sheet's first row, bottom-centred on the 52x52 canvas so it reads smaller than people."""
    im = img(find(sheet)); out = []
    for c in range(frames):
        f = im.crop((c * size, row * size, c * size + size, row * size + size))
        if flip: f = f.transpose(Image.FLIP_LEFT_RIGHT)
        cv = Image.new('RGBA', (52, 52)); cv.alpha_composite(f, ((52 - size) // 2, 52 - size)); out.append(cv)
    return out

def apng(frames, ms=170):
    b = io.BytesIO()
    if len(frames) == 1: frames[0].save(b, 'PNG', optimize=True)
    else: frames[0].save(b, 'PNG', save_all=True, append_images=frames[1:], duration=ms, loop=0, disposal=1, optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

def png(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

def S(g, skin, wear=(), back=(), front=()):
    skin = {'m1': 'Male Skin1', 'm2': 'Male Skin2', 'm3': 'Male Skin3', 'm4': 'Male Skin4', 'm5': 'Male Skin5',
            'f1': 'Female Skin1', 'f2': 'Female Skin2', 'f3': 'Female Skin3', 'f4': 'Female Skin4', 'f5': 'Female Skin5'}.get(skin, skin)
    return {'g': g, 'skin': skin, 'wear': list(wear), 'back': list(back), 'front': list(front)}

# ---------- heroes: one dressed figure per class (gender as in folk.ts) ----------
# wear order: boots/legs, body, gloves, mask, hair, hat, hand item. back: capes and packs. front: shields, lanterns.
HEROES = {
    'knight': S('m', 'm2', ['Boots', 'Pants', 'Chainmail', 'Glove white', 'Male Hair24', 'Guard Helmet', 'Iron Sword'], ['Cape blue'], ['Circle Shield']),
    'rogue': S('f', 'f3', ['Black Thigh-High Boots', 'Corset v2 Long Sleeves', 'Opera Gloves brown', 'Female Hair17', 'Bronze Sword']),
    'mage': S('m', 'm1', ['Shoes', 'Purple Pants', 'Purple Shirt v2', 'Male Hair20', 'Witch hat', 'Stick'], ['Cape purple']),
    'cleric': S('f', 'f2', ['Skirt', 'Blue Bodice Long Sleeves', 'Female Hair14', 'Headdress'], [], ['Lantern']),
    'ranger': S('f', 'f3', ['Brown Thigh-High Boots', 'Green Bodice Long Sleeves', 'Female Hair19', 'Female Hat3', 'Wooden Sword'], ['Cape green']),
    'berserker': S('m', 'm2', ['Boots', 'Split hose', 'Male Hair18', 'Viking Helmet with horns', 'Iron Axe']),
    'monk': S('m', 'm4', ['Shoes', 'Orange Pants', 'Glove orange']),
    'warlock': S('f', 'f1', ['Long dress purple', 'Opera Gloves purple', 'Female Hair35', 'Stick']),
    'druid': S('f', 'f3', ['Long dress green', 'Elven Ears2', 'Female Hair24', 'Stick']),
    'paladin': S('m', 'm1', ['Boots', 'Pants', 'Chainmail', 'Male Hair14', 'Golden Sword'], ['Cape orange'], ['Circle Shield']),
    'necro': S('m', 'm1', ['Shoes', 'Purple Pants', 'Purple Shirt v2', 'Chaperon', 'Hoe'], ['Cape purple']),
    'bard': S('m', 'm2', ['Shoes', 'Green Pants', 'orange Shirt v2', 'Male Hair23', 'Male Hat2', 'Bronze Sword'], ['Cape red']),
    'alchemist': S('f', 'f2', ['Orange Socks', 'Short Skirt', 'Orange Corset Long Sleeves', 'Female Hair20', 'Female Mining Helmet'], ['Small Backpack'], ['Lantern']),
    'shaman': S('m', 'm4', ['Split hose', 'Glove green', 'Male Hair30', 'Bandit Scarf', 'Stick'], ['Small Backpack']),
    'samurai': S('m', 'm3', ['Boots', 'Split hose', 'Shirt', 'Male Hair11', 'Diamond Sword']),
    'gladiator': S('m', 'm3', ['Boots', 'Red swim trunks', 'Glove red', 'Guard Helmet', 'Iron Sword'], [], ['Circle Shield']),
    'witch': S('f', 'f1', ['Black Thigh-High Boots', 'Purple Corset v2 Long Sleeves', 'Short Skirt', 'Female Hair26', 'Witch hat', 'Stick']),
    'templar': S('m', 'm2', ['Boots', 'Pants', 'Chainmail', 'Male Hair21', 'Viking Helmet', 'Diamond Sword'], ['Cape red'], ['Circle Shield']),
    'pyro': S('f', 'f2', ['Long dress red', 'Opera Gloves orange', 'Female Hair13', 'Stick'], ['Cape orange']),
    'cryo': S('f', 'f1', ['Long dress blue', 'Blue Face paint', 'Female Hair34', 'Diamond Pickaxe'], ['Cape blue']),
    'pirate': S('m', 'm3', ['Boots', 'Blue Pants', 'Shirt', 'Male Hair17', 'Male Red cap', 'Bronze Sword']),
    'valkyrie': S('f', 'f1', ['Brown Thigh-High Boots', 'Armored Corset', 'Shield Maiden hair', 'Iron Sword'], ['Cape blue'], ['Circle Shield']),
    'fallen': S('f', 'Female Demon skin', ['Fancy Blue Dress', 'Female Hair21', 'Diamond Sword'], ['Cape purple']),
    'goblin': S('m', 'Male Orc skin', ['Split hose', 'Elven Ears3', 'Bandit Scarf', 'Bronze Sword'], ['Small Backpack']),
    'plague': S('m', 'm2', ['Boots', 'Purple Pants', 'Purple Shirt v2', 'Plague Mask'], [], ['Lantern']),
    'clock': S('m', 'm3', ['Boots', 'Pants', 'Chainmail', 'Gloves', 'Male Mining Helmet', 'Iron Pickaxe'], ['Backpack']),
    'vampire': S('f', 'f1', ['Long dress red', 'Opera Gloves red', 'Female Hair30'], ['Cape red']),
    'ghost': S('f', 'Female Ghost skin', ['Skirt', 'Female Hair33'], [], ['Lantern']),
    'lich': S('m', 'Male Ghost skin', ['Purple Pants', 'Purple Shirt v2', 'Mask', 'Stick'], ['Cape green']),
    'merchant': S('m', 'm4', ['Shoes', 'Orange Pants', 'orange Shirt v2', 'Male Hair16', 'Farming Hat M'], ['Backpack']),
    'scholar': S('f', 'f2', ['Skirt', 'Blue Bodice Long Sleeves', 'Female Hair12', 'Female Blue cap']),
    'dragonborn': S('m', 'Male Devil skin', ['Boots', 'Split hose', 'Chainmail', 'Male Hair13', 'Golden Sword']),
    'jester': S('f', 'f2', ['Orange Socks', 'Short Skirt', 'Purple Corset', 'Female Hair6', 'Bunny ears2']),
}

# ---------- foes: humanoids from the special skins, beasts from the pet and slime packs ----------
# kinds missing here (rat, snake, spider, centaur, drake, xorn, yeti, dragon, spider broodmother) keep the classic art
FOES = {
    'kobold': S('m', 'Male Orc skin', ['Red Underwear', 'Elven Ears1', 'Wooden Sword']),
    'goblin': S('f', 'Female Orc skin', ['Short Skirt', 'Elven Ears3', 'Bronze Sword']),
    'hobgoblin': S('m', 'Male Orc skin', ['Boots', 'Pants', 'Chainmail', 'Iron Axe']),
    'goblin shaman': S('f', 'Female Orc skin', ['Long dress purple', 'Elven Ears4', 'Female Hair35', 'Stick']),
    'orc': S('m', 'Male Orc skin', ['Boots', 'Split hose', 'Chainmail', 'Viking Helmet', 'Iron Axe']),
    'skeleton': S('m', 'Male Ghost skin', ['Split hose', 'Mask', 'Iron Sword']),
    'zombie': S('m', 'Male Zombie skin', ['Pants', 'Shirt']),
    'troll': S('m', 'Male Zombie skin', ['Green Underwear', 'Male Hair30', 'Stick']),
    'wraith': S('f', 'Female Ghost skin', ['Long dress purple', 'Mask']),
    'vampire': S('m', 'm1', ['Boots', 'Split hose', 'Shirt', 'Fancy Hair', 'Diamond Sword'], ['Cape red']),
    'goblin king': S('m', 'Male Orc skin', ['Boots', 'Purple Pants', 'Chainmail', 'Golden Sword'], ['Cape red']),
    'ogre': S('m', 'Male Orc skin', ['Orange Underwear', 'Male Hair16', 'Viking Helmet with horns', 'Golden Axe']),
    'minotaur': S('m', 'Male Demon skin', ['Boots', 'Split hose', 'Viking Helmet with horns', 'Diamond Axe']),
    'lich': S('m', 'Male Ghost skin', ['Purple Pants', 'Purple Shirt v2', 'Mask', 'Witch hat', 'Stick'], ['Cape purple']),
    'deathknight': S('m', 'Male Demon skin', ['Boots', 'Split hose', 'Chainmail', 'Gloves', 'Guard Helmet', 'Diamond Sword'], ['Cape purple'], ['Circle Shield']),
    'ice king': S('m', 'Male Ghost skin', ['Boots', 'Blue Pants', 'Chainmail', 'Male Hair19', 'Diamond Sword'], ['Cape blue']),
    'snowman': S('m', 'Male Ghost skin', ['Male Santa hat']),
}
BEASTS = {  # kind: (sheet, frames)
    'jackal': ('GandalfHardcore fox', 5), 'bat': ('Wisp with outline', 5), 'sporeling': ('Slime green', 5),
    'fungus hive': ('Slime red', 5), 'yeti': ('GandalfHardcore doggy sheet 2', 5),
}

# ---------- townsfolk: a pool of dressed people; each NPC picks one by its id ----------
TOWN = [
    S('m', 'm2', ['Shoes', 'Pants', 'Shirt', 'Male Hair16', 'Farming Hat M'], ['Backpack']),
    S('f', 'f1', ['Long dress orange', 'Female Hair11'], [], ['Lantern']),
    S('m', 'm4', ['Boots', 'Blue Pants', 'Blue Shirt v2', 'Male Hair7', 'Male Blue cap']),
    S('f', 'f3', ['Skirt', 'Green Corset Long Sleeves', 'Female Hair28', 'Female Hat1']),
    S('m', 'm1', ['Shoes', 'Purple Pants', 'Purple Shirt v2', 'Male Hair17', 'Male Hat4']),
    S('f', 'f2', ['Queen Dress', 'Queen hair']),
    S('m', 'm3', ['Boots', 'Pants', 'Chainmail', 'Male Hair10', 'Guard Helmet', 'Iron Sword']),
    S('f', 'f4', ['Red Socks', 'Short Skirt', 'Red Bodice Long Sleeves', 'Female Hair7', 'Female Red cap']),
    S('m', 'm5', ['Shoes', 'Green Pants', 'Green Shirt v2', 'Male Hair9', 'Male Hat1']),
    S('f', 'f5', ['Long dress blue', 'Female Hair32', 'Witch hat']),
    S('m', 'm2', ['Boots', 'Orange Pants', 'orange Shirt v2', 'Male Hair8', 'Male Mining Helmet', 'Iron Pickaxe']),
    S('f', 'f1', ['Pink Thigh-High Boots', 'Purple Bodice Mid Sleeves', 'Short Skirt', 'Female Hair9', 'Bunny ears3']),
    S('m', 'm1', ['Shoes', 'Pants', 'Shirt v2', 'Male Hair28', 'Chaperon']),
    S('f', 'f2', ['Skirt', 'Orange Bodice Long Sleeves', 'Female Hair16', 'Farming Hat F', 'Basket']),
    S('m', 'm4', ['Split hose', 'Shirt', 'Male Hair26', 'Pumpkin hat']),
    S('f', 'f3', ['Long dress green', 'Elven Ears5', 'Female Hair29', 'Flower']),
    S('m', 'm3', ['Shoes', 'Purple Pants', 'Shirt', 'Plague Mask'], [], ['Lantern']),
    S('f', 'f2', ['Blue dress', 'Female Hair22', 'Female Santa hat']),
    S('m', 'm2', ['Boots', 'Green Pants', 'Shirt', 'Male Hair22', 'Male Hat8', 'Wooden Axe']),
    S('f', 'f4', ['Brown Thigh-High Boots', 'Green Bodice', 'Short Skirt', 'Female Hair31', 'Female Hat4']),
]

# ---------- items: icons cut from the held-item layers, tiered by price ----------
TIER = ['Wooden', 'Bronze', 'Iron', 'Golden', 'Diamond']
def item_icon(layer, g='m'):
    f = img(layer_path(layer, g)).crop((0, 0, FW, FH))
    bb = f.getbbox(); f = f.crop(bb)
    s = max(f.size) + 2
    cv = Image.new('RGBA', (s, s)); cv.alpha_composite(f, ((s - f.width) // 2, (s - f.height) // 2))
    return png(cv)

def effect_strip(name):
    im = img(find(name)); return png(im)

def arena(folder):
    fs = sorted(p for p in glob.glob(os.path.join(PACKS, '**', '*Background layers', folder, '*.png'), recursive=True))
    castle = [p for p in fs if 'castle' in p.lower()]
    layers = sorted((p for p in fs if 'layer' in os.path.basename(p).lower()), key=lambda p: -int(p[-5]))
    order = layers[:2] + castle + layers[2:]  # sky, mountains, castle, then the forests front-most last
    base = Image.new('RGBA', img(order[0]).size)
    for p in order: base.alpha_composite(img(p))
    return png(base)

def main():
    data = {'hero': {}, 'foe': {}, 'town': [], 'item': {}, 'fx': {}, 'arena': {}, 'coin': ''}
    for k, s in HEROES.items(): data['hero'][k] = apng(compose(s))
    for k, s in FOES.items(): data['foe'][k] = apng(compose(s, flip=True))
    for k, (sheet, n) in BEASTS.items(): data['foe'][k] = apng(small(sheet, n, flip=True))
    for s in TOWN: data['town'].append(apng(compose(s)))
    for kind in ('Sword', 'Axe'):
        data['item'][kind.lower()] = [item_icon(f'{t} {kind}') for t in TIER]
    data['item']['pick'] = [item_icon(f'{t} Pickaxe') for t in TIER]
    data['item']['stick'] = [item_icon('Stick')]
    data['item']['shield'] = [item_icon('Circle Shield')]
    data['item']['lamp'] = [item_icon('Lantern')]
    data['item']['flower'] = [item_icon('Flower', 'f')]
    data['item']['helm'] = [item_icon('Guard Helmet')]
    data['item']['horns'] = [item_icon('Viking Helmet with horns')]
    data['item']['mask'] = [item_icon('Mask')]
    data['item']['plague'] = [item_icon('Plague Mask')]
    data['item']['hood'] = [item_icon('Chaperon')]
    data['item']['slime'] = [png(img(find('Slime green')).crop((0, 0, 32, 32)).crop(img(find('Slime green')).crop((0, 0, 32, 32)).getbbox()))]
    for k, n in {'heal': 'Character effects hearts pink', 'buff': 'Character effects buff', 'debuff': 'Character effects debuff',
                 'stars': 'Character effects stars', 'blood': 'Character effects blood', 'shield': 'Character effects buff blue',
                 'poison': 'Character effects blood green', 'magic': 'Character effects stars v2'}.items():
        data['fx'][k] = effect_strip(n)
    data['arena'] = {'normal': arena('Normal BG'), 'autumn': arena('Autumn BG'), 'winter': arena('Winter BG')}
    coin = img(find('Coin')); data['coin'] = apng([coin.crop((i * 16, 0, i * 16 + 16, 16)) for i in range(coin.width // 16)], 90)
    with open(OUT, 'w') as f:
        f.write('// GENERATED by scripts/skin.py from the GandalfHardcore packs. Not committed: the pack licence forbids redistribution.\n')
        f.write('export const SKIN_DATA: import(\'./skin\').SkinData | null = ' + json.dumps(data) + ';\n')
    print(OUT, f'{os.path.getsize(OUT) / 1024:.0f}KB', f"{len(data['hero'])} heroes, {len(data['foe'])} foes, {len(data['town'])} townsfolk")

if __name__ == '__main__':
    main()
