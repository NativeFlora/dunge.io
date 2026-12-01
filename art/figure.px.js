// Chibi hero kit on a 22x22 canvas (24x24 after the outline). Faces right.
// Head x6..15, y5..13. Torso grid origin (5,14), 12 wide x 8 tall (feet on y21). Near hand (15,17)+(16,17); weapon grip '@' lands on (16,17).

function pk(hex) { const [r, g, b] = hx(hex); return ((r << 24) | (g << 16) | (b << 8) | 255) >>> 0 }

const HEAD = `
  .ssssssss.
  ssssssssss
  ssssssssss
  ssssssssss
  ssssssssss
  ssssssssss
  ssssssssss
  .ssssssss.
  ..SSSSSS..`

// ---------- faces (drawn at head origin 6,5; only on skin) ----------
const FACES = {
  // far eye x10, near eye x13, rows 9-10; blush under
  cute: `
    ..........
    ..........
    ..........
    ..........
    ....o..o..
    ....k..k..
    ...x....x.`,
  calm: `
    ..........
    ..........
    ..........
    ..........
    ....k..k..
    ....k..k..
    ..........`,
  grim: `
    ..........
    ..........
    ..........
    ...kk.kk..
    ....k..k..
    ..........
    ..........`,
  glow: `
    ..........
    ..........
    ..........
    ..........
    ....g..g..
    ....G..G..
    ..........`,
  fangs: `
    ..........
    ..........
    ..........
    ...kk.kk..
    ....c..c..
    ....k..k..
    .......o.o`,
  ghostface: `
    ..........
    ..........
    ..........
    ..........
    ....k..k..
    ....k..k..
    ...x.kk.x.`,
  shades: `
    ..........
    ..........
    ..........
    ...kkkkkk.
    ...k1k.k1k
    ....kk..kk
    ..........`,
}

// ---------- hair (origin 5,3; head occupies cols 1..10, rows 2..10) ----------
const HAIR = {
  short: `
    ............
    ....1111h...
    ..11hhhhhhh.
    .1hhhhhhhhhh
    .hhhhhhhHhhH
    .hhhhHhH.H..
    .hhhH.......
    .hhH........
    ..H.........`,
  spiky: `
    ...1..1..1..
    ..11h11h11h.
    .11hhhhhhhhh
    .1hhhhhhhhhh
    .hhhhhhHhHhH
    .hhhhHh.H.H.
    .hhhH.......
    .hhH........
    ..H.........`,
  long: `
    ............
    ....1111h...
    ..11hhhhhhh.
    .1hhhhhhhhhh
    .hhhhhhhhHhH
    .hhhhhHh.H.h
    .hhhhH.....h
    .hhhH......H
    .hhhH.......
    .hhhH.......
    ..hhH.......
    ..hHH.......
    ...H........`,
  bob: `
    ............
    ....1111h...
    ..11hhhhhhh.
    .1hhhhhhhhhh
    .hhhhhhhhhhh
    .hhhhhhH.HHh
    .hhhhH.....h
    .hhhH......H
    .hhhH.......
    .hHHH.......`,
  pony: `
    ............
    ....1111h...
    ..11hhhhhhh.
    11hhhhhhhhhh
    hhhhhhhhHhhH
    hhhhhHhH.H..
    hH.hH.......
    hH.hH.......
    H...H.......
    H...........`,
  wild: `
    ..1.1..1....
    .1h1hh1h1h..
    11hhhhhhhhh.
    1hhhhhhhhhhh
    hhhhhhhhhHhH
    hhhhhHhH.H.h
    hhhhH......h
    hhhH.......H
    hhhH........
    .hhH........
    .hH.........`,
  bald: `
    ............
    ............
    ............
    ............
    ............
    ............
    .H..........
    .H..........`,
  topknot: `
    ...hh.......
    ..1hhH......
    ...HH.......
    ..11hhhhhh..
    .1hhhhhhhhhh
    .hhhhhhhhhhH
    .hhhhH......
    .hhhH.......
    .hhH........
    ..H.........`,
}

// beards (origin 6,5 head-relative)
const BEARD = {
  full: `
    ..........
    ..........
    ..........
    ..........
    ..........
    ..h.......
    .hh..h1h1h
    .hhhhhhhhh
    ..hhhhhhhH
    ...hhhhhH.
    ....hhhH..
    .....HH...`,
  wizard: `
    ..........
    ..........
    ..........
    ..........
    ..........
    ..h.......
    .hh..1111h
    .hhh11hhhh
    ..hhhhhhhh
    ...hhhhhhH
    ....hhhhH.
    .....hhhH.
    .....hhH..
    ......H...`,
  goatee: `
    ..........
    ..........
    ..........
    ..........
    ..........
    ..........
    .....hhhhh
    .....H.hhH
    .......hH.`,
  stache: `
    ..........
    ..........
    ..........
    ..........
    ..........
    ..........
    ......hhhh
    .....H...H`,
}

// ---------- torsos (origin 5,14), 12 x 8 ----------
const TORSO = {
  tunic: `
    .A33aaaaAa..
    .A3aaaaaAa..
    .A3aaaaaAa..
    .SBBBcBBBss.
    ..bbbbbbB...
    ..bbB.bbB...
    ..bB..bB....
    ..WW..WWW...`,
  robe: `
    .A33aaaaAa..
    .A3aaaaaAa..
    .A3aaaaaAa..
    .SAbbcbbAss.
    ..3aaaaaA...
    .3aaaaaaaA..
    .3aaaaaaaA..
    .AAAAAAAAA..`,
  dress: `
    ..A3aaaAa...
    .A3aaaaaAa..
    .A3bbcbbAa..
    .S3aaaaaAss.
    .3aaaaaaaA..
    33aaaaaaaaA.
    .AAAAAAAAA..
    ..WW..WW....`,
  armor: `
    .5mm5mmmMM..
    .Mmm5mmmMm..
    ..M5mmmmMm..
    .SBBBcBBBss.
    ..5mmmmmM...
    ..mmM.mmM...
    ..mM..mM....
    ..MM..MMM...`,
  coat: `
    .A33abbaAa..
    .A3aabbaAa..
    .A3aabbaAa..
    .SBBBcBBBss.
    .3abbbbbbA..
    .3bbB.bbBA..
    ..bB..bB....
    ..WW..WWW...`,
  bare: `
    .S22sssssSs.
    .S2ssSssSSs.
    .S2sssssSs..
    .SBBBcBBBss.
    ..bbbbbbB...
    ..bbB.bbB...
    ..bB..bB....
    ..WW..WWW...`,
  tabard: `
    .5mm5mmmMM..
    .Mm3aaaAMm..
    ..M3acaAMm..
    .SBaaaaaBss.
    ..3aaaaaA...
    ..mmM.mmM...
    ..mM..mM....
    ..MM..MMM...`,
  crusader: `
    .5mm5mmmMM..
    .Mm3aacAMm..
    ..M3ccccMm..
    .SBaacaaBss.
    ..3aacaaA...
    ..mmM.mmM...
    ..mM..mM....
    ..MM..MMM...`,
  labcoat: `
    .333bbaaAa..
    .33abbaaAa..
    .33abbaaAa..
    .S3abbaaAss.
    .3aabbaaaA..
    .3abB.bbaA..
    ..bB..bB....
    ..WW..WWW...`,
  samurai: `
    .3aa3aaaAA..
    .Aa3aaaaAa..
    ..A3aaaaAa..
    .SBBBcBBBss.
    .3a3a3aAaA..
    .AaAaAaAaA..
    ..bB..bB....
    ..WW..WWW...`,
  vamp: `
    .A33acaaAa..
    .A3aaccaAa..
    .A3aaaaaAa..
    .SBBBBBBBss.
    ..bbbbbbB...
    ..bbB.bbB...
    ..bB..bB....
    ..WW..WWW...`,
  motley: `
    .A3bbaabAb..
    .Ab3aabbAa..
    .A3bbaabAb..
    .S6c6c6c6ss.
    ..aabbaaB...
    ..aaB.bbB...
    ..aA..bB....
    ..cc..ccc...`,
  gi: `
    .A33aasaAa..
    .A3aaasaAa..
    .A3aaaaaAa..
    .SBBBBBBBss.
    ..aaaaaaA...
    ..aaA.aaA...
    ..sS..sS....
    ..WW..WWW...`,
}

// ---------- backs (drawn first) ----------
const BACK = {
  cape: [4, 13, `
    .eeeeeeeee..
    eeeeeeeeeE..
    eeE......E..
    eeE......E..
    eeE......EE.
    eEE......EE.
    EE........E.
    E...........`],
  wings: [0, 7, `
    ...99.................
    ..9ee9............EE..
    .9eeee9..........EeeE.
    9eeeeeeE........EeeeeE
    9eeeeeeE........EeeeeE
    .9eeeeeE.......EeeeeE.
    ..9eeeeE.......EeeeE..
    ...9eeE.........EeE...
    ....EE...........E....`],
  shield: [2, 13, `
    .mmmmmm.
    m5ccc5mM
    m5ccc5mM
    m5ccc5mM
    mccccccM
    .mcc5cM.
    ..mccM..
    ...MM...`],
  quiver: [3, 12, `
    ..w1w.
    ..1w7.
    .7WWW.
    .wwwW.
    .wwwW.
    .WwwW.
    ..WW..`],
}

// ---------- headgear (origin given per hat). Drawn after hair. ----------
const HAT = {}
function hat(name, x, y, rows, opts = {}) { HAT[name] = { x, y, rows, ...opts } }

// ---------- weapons ('@' = grip, lands on 16,17) ----------
const WPN = {}
function wpn(name, rows, opts = {}) { WPN[name] = { rows, ...opts } }

function find(rows, ch) { const rs = rows.split("\n").filter(r => r.trim().length); const ind = Math.min(...rs.map(r => r.length - r.trimStart().length))
  for (let j = 0; j < rs.length; j++) { const i = rs[j].slice(ind).indexOf(ch); if (i >= 0) return [i, j] } return null }

/** A hero: { m: materials, hair, beard, face, torso, back, hat, wpn, extra(c, L) } */
function hero(name, o) {
  sprite(name, { w: 22, h: 22, outline: "z", ...(o.flip ? { flip: "x" } : {}) }, (c) => {
    const m = { w: R("#5a3a2a"), m: R("#c9d0dc"), g: R("#ffef7a"), c: R("#ffcf3a"), e: R("#7a5a4a"), b: R("#4a3a4a"), h: R("#3a2a30"), a: R("#8a8a9a"), ...o.m }, L = legend(m)
    L["@"] = null
    for (const b of [].concat(o.back ?? [])) { const [bx, by, rows] = BACK[b]; G(c, bx, by, rows, L) }
    if (o.wpn && (WPN[o.wpn].behind || o.wpnBehind)) drawW(c, o.wpn, L)
    if (o.torso !== "none") G(c, 5, 14, TORSO[o.torso ?? "tunic"], L)
    if (o.under) o.under(c, L)
    G(c, 6, 5, o.head ? HEADS[o.head] : HEAD, L)
    if (o.face !== false) G(c, 6, 5, FACES[o.face ?? "cute"], L)
    if (o.ears) G(c, 2, 7, EARS[o.ears], L)
    if (o.beard) G(c, 6, 5, BEARD[o.beard], L)
    if (o.hair) G(c, 5, 3, HAIR[o.hair], L)
    // bang shadow: skin directly under hair or hat takes the shadow tone
    if (o.hat) { const h = HAT[o.hat], HL = o.hatM ? legend({ ...m, ...Object.fromEntries(Object.entries(o.hatM).map(([k, v]) => [k, R(v)])) }) : L; G(c, h.x, h.y, h.rows, HL) }
    const sk = pk(m.s[2])
    for (let y = 6; y < 13; y++) for (let x = 6; x < 16; x++) if (c.get(x, y) === sk) { const up = c.get(x, y - 1); if (up !== sk && up !== pk(m.s[1]) && (up & 255) && up !== pk(INK) && up !== pk(WHITE)) c.px(x, y, m.s[1]) }
    if (o.wpn && !(WPN[o.wpn].behind || o.wpnBehind)) drawW(c, o.wpn, L)
    if (o.extra) o.extra(c, L)
    if (!o.noHand) { c.px(15, 17, L.s); c.px(16, 17, L.S) }
  })
}
function drawW(c, w, L) { const W = WPN[w], g = find(W.rows, "@"); G(c, 16 - g[0], 17 - g[1], W.rows, L) }
const HEADS = {
  skull: `
    .ssssssss.
    ssssssssss
    ssssssssss
    ssssssssss
    sssskkskkS
    sssskgskgS
    ssssssskSS
    .sSSsSsSS.
    ..SkSkSS..`,
  robot: `
    .mmmmmmmm.
    m55555mmmM
    m5mmmmmmmM
    m5mmkkkkkM
    m5mmk88kkM
    m5mmkkkkkM
    mmmmmmmmmM
    .MmMmMmMM.
    ..MMMMMM..`,
  mask: `
    .eeeeeeee.....
    eeeeeeeeee....
    eeeeeeeeee....
    eeeeeeeeee....
    eeeeeekkee....
    eeeeeek8keeee.
    eeeeeekkeeeeeE
    eeeeeeeeEEeeEE
    .eeeeeeE..EEE.
    ..EEEEE.......`,
  dragon: `
    .ssssssss.....
    ssssssssss....
    ss2sssssss....
    sssssssooss...
    sssssssokssss.
    sssssssssssskS
    sssssseeeeeeeS
    ssssseeeeeeeE.
    .sssseeeeE....
    ..SSSSS.......`,
  ghost: `
    .ssssssss.
    s2222ssssS
    s2ssssssss
    s2ssssssss
    sssskssksS
    sssskssksS
    ssssssssss
    sssssssssS
    ssssssssSS`,
}
const EARS = {
  goblin: `
    ss.............Ss.
    2sS...........sSS.
    .2sS.........sSS..
    ..SS.........SS...`,
}

/** A creature from one grid: drawn bottom-aligned on a w x h canvas, outlined, facing left. */
function beast(name, m, x, y, rows, o = {}) {
  sprite(name, { w: o.w ?? 22, h: o.h ?? 22, outline: "z", flip: o.face === "right" ? undefined : "x", ...(o.mx ? { mx: true } : {}) }, (c) => {
    const L = legend({ w: R("#4a3a30"), m: R("#8a8690"), c: R("#e8463a", { k: .8 }), e: R("#8a7a6a"), ...m }); G(c, x, y, rows, L); if (o.extra) o.extra(c, L) })
}
