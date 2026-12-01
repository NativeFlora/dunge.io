function mix(a, b, f) { const x = hx(a), y = hx(b); return th(x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f, x[2] + (y[2] - x[2]) * f) }
function vivid(hex, sat = .85, lit = 1) { const [h, s, l] = rgb2hsl(hx(hex)); return hsl2hex(h, Math.min(1, s * sat), Math.min(.72, l * lit)) }
const BASE = { m: "#8c8892", w: "#86603e", e: "#7e5844", c: "#c09a44", b: "#cfc0a0", s: "#c8907e" }
function grid(rows) { const rs = rows.split("\n").filter(r => r.trim().length); const ind = Math.min(...rs.map(r => r.length - r.trimStart().length)); return rs.map(r => r.slice(ind)) }
function centred(c, rows, L, W = 14, H = 14) { const g = grid(rows), w = Math.max(...g.map(r => r.length)), h = g.length; G(c, Math.floor((W - w) / 2), Math.floor((H - h) / 2), g.join("\n"), L) }

// ---------- items ----------
function itemLegend(shape, col, tint) {
  const rows = SHAPE[shape] ?? SHAPE.potion, hasG = /[g8G*]/.test(rows)
  const own = vivid(col, .8), glow = tint ? vivid(tint, .95) : own
  const m = { ...Object.fromEntries(Object.entries(BASE).map(([k, v]) => [k, R(v, { k: .9, shift: 14 })])),
    a: R(mute(own, .75, .9), { k: .9 }), h: R(mute(own, .8, .95), { k: .9 }), g: R(glow, { k: .9 }) }
  if (tint && !hasG) m.m = R(mix(BASE.m, tint, .45), { k: .9 })   // no gem or liquid: the effect colours the metal
  return legend(m)
}
for (const [id, shape, col, tint] of GAME.items)
  sprite("item_" + id, { w: 14, h: 14, outline: "z" }, (c) => centred(c, SHAPE[shape] ?? SHAPE.potion, itemLegend(shape, col, tint)))
// boons: the stranger's gifts, in gold and violet
for (const shape of GAME.boons) sprite("boon_" + shape, { w: 14, h: 14, outline: "z" }, (c) => centred(c, SHAPE[shape] ?? SHAPE.gem, legend({
  m: R("#f0c850"), w: R("#e0a840"), e: R("#c88a3a"), c: R("#ffe07a"), b: R("#fff0b0"), s: R("#f0c850"), a: R("#a070f0"), h: R("#a070f0"), g: R("#b88aff") })))

// ---------- skills: a rune glyph lit in the skill's colour on a dark stone tablet ----------
const STONE = R("#544a50", { k: .7 })
function tablet(c) {
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) {
    const cut = (x + y < 2) || (13 - x + y < 2) || (x + 13 - y < 2) || (26 - x - y < 2); if (cut) continue
    const edge = x === 0 || y === 0 || x === 13 || y === 13 || x + y === 2 || 13 - x + y === 2 || x + 13 - y === 2 || 26 - x - y === 2
    const lit = edge && (y <= 1 || x <= 1) && !(x >= 12 || y >= 12)
    c.px(x, y, edge ? (lit ? STONE[3] : STONE[1]) : (x === 1 || y === 1 ? STONE[2] : STONE[0]))
  }
}
function glyphOn(c, rows, col) {
  const g = grid(rows), w = Math.max(...g.map(r => r.length)), h = g.length, ox = Math.floor((14 - w) / 2), oy = Math.floor((14 - h) / 2)
  const r = R(vivid(col, .9, 1.05), { k: 1 }), halo = mix(STONE[0], r[2], .32)
  const on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && g[y][x] && g[y][x] !== "."
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!on(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => on(x + dx, y + dy))) c.px(ox + x, oy + y, halo)
  g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === ".") return; c.px(ox + x, oy + y, ch === "8" ? r[3] : ch === "G" ? r[1] : ch === "k" ? STONE[0] : r[2]) }))
}
// ---------- spells: the effect itself, glowing on a dark orb ----------
const ORB = R("#3a3238", { k: .6 })
function spellOn(c, rows, ramp) {
  c.circ(6.5, 6.5, 7, ORB[1]); c.circ(6.5, 6.5, 6, ORB[0])
  for (const [x, y] of [[3, 2], [2, 3], [4, 1], [2, 4]]) c.px(x, y, ORB[2])
  const g = grid(rows), w = Math.max(...g.map(r => r.length)), h = g.length, ox = Math.floor((14 - w) / 2), oy = Math.floor((14 - h) / 2)
  const on = (x, y) => y >= 0 && y < h && x >= 0 && x < w && g[y][x] && g[y][x] !== "."
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!on(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => on(x + dx, y + dy))) c.px(ox + x, oy + y, mix(ORB[0], ramp[1], .38))
  g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === ".") return; c.px(ox + x, oy + y, ramp["1234".indexOf(ch)] ?? ramp[1]) }))
}
for (const [id, sym, col, spell] of GAME.skills)
  sprite("skill_" + id, { w: 14, h: 14, outline: "z" }, spell ? (c) => spellOn(c, SPELL[spell[0]] ?? SPELL.bolt, GAME.ramps[spell[1]] ?? GAME.ramps.arcane) : (c) => { tablet(c); glyphOn(c, GLYPH[sym] ?? GLYPH.star, col) })

// ---------- currency ----------
sprite("ui_coin", { w: 12, h: 12, outline: "z" }, (c) => G(c, 1, 1, `
  ...6cccC..
  ..6c6ccCC.
  .6c6cCccCC
  .6c6cCccCC
  .6c6ccCcCC
  .6c6cCccCC
  ..cccccCC.
  ...CCCCC..`, legend({ c: R("#e8b83a") })))
sprite("ui_star", { w: 12, h: 12, outline: "z" }, (c) => G(c, 0, 0, `
  .....g......
  ....g8G.....
  ....g8G.....
  gggg888ggggG
  .ggg888gggG.
  ..gg8gggGG..
  ..ggggggGG..
  .gggG.GgggG.
  .gG.....gGG.`, legend({ g: R("#a888f0") })))
