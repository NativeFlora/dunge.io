// dunge.io art kit for pxl: colour ramps, shaded solids, grid parts with material legends.
// Lighting: top-left. One outline per figure (sprite `outline`), never inner black lines.
pal({ z: "#170f14" })            // the one outline colour

// ---------- colour ----------
function hx(h) { h = h.replace("#", ""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
function th(r, g, b) { return "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("") }
function rgb2hsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60 }
  return [h, s, l] }
function hsl2hex(h, s, l) { h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l))
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return th((r + m) * 255, (g + m) * 255, (b + m) * 255) }
// toward a target hue by up to deg
function hueTo(h, t, deg) { let d = ((t - h + 540) % 360) - 180; return h + Math.max(-deg, Math.min(deg, d)) }
/** Hue-shifted ramp around a base: [deep, dark, base, light]. Shadows cool toward violet, lights warm toward yellow. */
function R(base, o = {}) {
  const [h, s, l] = rgb2hsl(hx(base)), k = o.k ?? 1, shift = o.shift ?? 18
  return [
    hsl2hex(hueTo(h, 265, shift * 1.4), Math.min(1, s * 1.05 + .05), l - .30 * k),
    hsl2hex(hueTo(h, 265, shift * .8), Math.min(1, s * 1.05), l - .15 * k),
    base,
    hsl2hex(hueTo(h, 60, shift * .7), s * .95, l + .14 * k),
  ]
}
const INK = "#1d1220", WHITE = "#fff6e6"

// ---------- drawing helpers (all take a pxl canvas c) ----------
/** Draw a grid string at (x, y) with a legend char -> colour. flip mirrors it horizontally. */
function G(c, x, y, rows, L, flip = false) {
  const rs = rows.split("\n").map(r => r.replace(/\s+$/, "")).filter((r, i, a) => r.trim().length || (i > 0 && i < a.length - 1))
  const lines = rs.map(r => r.replace(/^ {2}/, ""))
  let minIndent = Infinity
  for (const r of rs) if (r.trim().length) minIndent = Math.min(minIndent, r.length - r.trimStart().length)
  const W = Math.max(...rs.map(r => r.length)) - minIndent
  rs.forEach((r, j) => { const s = r.slice(minIndent); for (let i = 0; i < s.length; i++) { const ch = s[i]; if (ch === "." || ch === " ") continue
    const col = ch === "_" ? "_" : L[ch]; if (col === undefined) throw new Error("no colour for '" + ch + "'"); if (col === null) continue
    c.px(x + (flip ? W - 1 - i : i), y + j, col) } })
}
/** A solid lit from the top left: base fill, light top edge and left edge, dark bottom and right edges. */
function solid(c, x, y, w, h, r, o = {}) {
  const round = o.round ?? 0
  const inside = (i, j) => !(round && ((i === 0 || i === w - 1) && (j === 0 || j === h - 1)))
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!inside(i, j)) continue
    let t = 2
    if (j === h - 1 || i === w - 1) t = 1
    if ((j === 0 && i < w - 1) || (i === 0 && j < h - 1 && o.leftLight !== false)) t = 3
    if (o.flat) t = 2
    c.px(x + i, y + j, r[t])
  }
}
/** Legend for a figure: material letters lower = base, UPPER = shadow, digit = light; deep shadow in `deep`. */
function legend(m) {
  const L = { k: INK, o: WHITE, O: "#c9b9b0", x: "#f27c8c", _: "_" }
  const pairs = { h: "1", s: "2", a: "3", b: "4", m: "5", c: "6", w: "7", g: "8", e: "9", f: "0" }
  const deep = { h: "!", s: "@", a: "#", b: "$", m: "%", c: "^", w: "&", g: "*", e: "(", f: ")" }
  for (const [k, d] of Object.entries(pairs)) { const r = m[k]; if (!r) continue
    L[k] = r[2]; L[k.toUpperCase()] = r[1]; L[d] = r[3]; L[deep[k]] = r[0] }
  return L
}
/** Muted, darker version of a colour: for the world, monsters and townsfolk (only heroes are bright). */
function mute(hex, sat = .35, lit = .85) { const [h, s, l] = rgb2hsl(hx(hex)); return hsl2hex(hueTo(h, 30, 25), s * sat, l * lit) }
