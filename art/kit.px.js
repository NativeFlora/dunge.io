// Unit kit in the manner of chunky tactics units: each figure is one 22x22 grid of flat material letters
// (24x24 with its outline); a shading pass lights it from the top left, so every material gets a lit top and
// left rim, a shaded bottom and right, and a cast shadow under anything that overlaps it.
// Letters: lowercase = material (auto-shaded), UPPERCASE = that material's shadow, digit = its light,
// k = ink (eyes, seams), o = white, _ = erase. Materials: s skin, h hair, m steel, a/b cloth, c gold, w wood,
// l leather, e extra, g glow, f fur.
const UNIT_INK = "#211419"
pal({ z: UNIT_INK })
const LITKEY = { h: "1", s: "2", a: "3", b: "4", m: "5", c: "6", w: "7", g: "8", e: "9", f: "0", l: "+" }
const MAT_OF = {}; for (const [m, d] of Object.entries(LITKEY)) { MAT_OF[m] = [m, 2]; MAT_OF[m.toUpperCase()] = [m, 1]; MAT_OF[d] = [m, 3] }
MAT_OF["!"] = ["s", 0]   // deep skin (mouth, nostril)
function rows22(str) { const rs = str.split("\n").filter(r => r.trim().length); const ind = Math.min(...rs.map(r => r.length - r.trimStart().length)); return rs.map(r => r.slice(ind)) }
/** Paint a unit grid with materials m (each a 4-tone ramp, dark -> light). */
function paintUnit(c, grid, m, { ox = 0, oy = 0, W = 22, H = 22 } = {}) {
  const g = rows22(grid), at = (x, y) => (y >= 0 && y < g.length && x >= 0 && x < g[y].length ? g[y][x] : ".")
  const matAt = (x, y) => { const ch = at(x, y); return ch === "." || ch === " " ? null : (MAT_OF[ch]?.[0] ?? ch) }
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[y].length; x++) {
    const ch = g[y][x]; if (ch === "." || ch === " ") continue
    if (ch === "k") { c.px(ox + x, oy + y, INK); continue }
    if (ch === "o") { c.px(ox + x, oy + y, WHITE); continue }
    if (ch === "_") { c.px(ox + x, oy + y, "_"); continue }
    const mt = MAT_OF[ch]; if (!mt) throw new Error("no material for '" + ch + "'")
    const r = m[mt[0]]; if (!r) throw new Error("material '" + mt[0] + "' has no colour")
    let t = mt[1]
    if (ch === mt[0]) {   // lowercase: shade it
      const me = mt[0], up = matAt(x, y - 1), dn = matAt(x, y + 1), lf = matAt(x - 1, y), rt = matAt(x + 1, y)
      t = 2
      const skin = me === "s"
      if (up && up !== me && up !== "k" && up !== "o") t = 1   // cast shadow from what sits on top
      else if (!up) t = 3                                       // lit top rim
      else if (!lf && dn === me && (!matAt(x, y - 2) || !matAt(x - 1, y - 1) && !matAt(x - 1, y - 2))) t = 3  // lit left rim, near the top
      else if (!skin && lf && lf !== me && lf !== "k" && lf !== "o") t = 1  // tucked behind the part to its left
      if (t === 2 && (!rt || (dn !== me && dn !== "k"))) t = 1  // shaded bottom and outer right
      if (t === 1 && !rt && !dn) t = 0
    }
    c.px(ox + x, oy + y, r[t])
  }
}
/** A unit sprite: 22x22 grid, outlined in one dark line. Faces right; flip for foes. */
function unit(name, mats, grid, o = {}) {
  const m = {}; for (const [k, v] of Object.entries(mats)) m[k] = Array.isArray(v) ? v : R(v, k === "s" ? { k: .6, shift: 6 } : o.ramp)
  const W = o.w ?? 22, H = o.h ?? 22
  if (o.pad) { const rs = rows22(grid).map(r => r.padEnd(W, ".")); while (rs.length < H) rs.unshift(".".repeat(W)); grid = rs.join("\n") }
  const rs = rows22(grid); if (rs.length !== H || rs.some(r => r.length !== W)) throw new Error(name + ": grid " + rs.map((r, i) => i + ":" + r.length).filter((_, i) => rs[i].length !== W).join(" ") + " rows=" + rs.length)
  sprite(name, { w: W, h: H, outline: "z", ...(o.flip ? { flip: "x" } : {}) }, (c) => { paintUnit(c, grid, m); if (o.extra) o.extra(c, m) })
}
