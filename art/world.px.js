// The world: dark stone, earth and dusk, in browns and greys. Torchlight is the only warm colour.
const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const ST = R("#5c5452", { k: .7, shift: 10 }), ST2 = R("#544a44", { k: .7, shift: 10 }), MORTAR = "#262021"
function mixc(a, b, f) { const x = hx(a), y = hx(b); return th(x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f, x[2] + (y[2] - x[2]) * f) }

/** Staggered stone bricks over a w x h area; bw x bh bricks; wraps horizontally. */
function bricks(c, x0, y0, w, h, bw, bh, ramps, dark = 0) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const row = Math.floor(y / bh), off = (row % 2) * (bw / 2), bx = Math.floor(((x + off) % w) / bw), lx = (x + off) % bw, ly = y % bh
    const r = ramps[Math.floor(hash(bx, row, 3) * ramps.length)]
    let col = r[2]
    if (lx === bw - 1 || ly === bh - 1) col = MORTAR
    else if (ly === 0 || lx === 0) col = r[3]
    else if (ly === bh - 2 || lx === bw - 2) col = r[1]
    if (hash(bx, row, 9) < .12 && ly === 3 && lx > 3 && lx < bw - 4 && hash(lx, row, 2) < .5) col = r[1]   // a chip
    if (dark) col = mixc(col, "#141012", dark)
    c.px(x0 + x, y0 + y, col)
  }
}
function torch(c, x, y, glowR = 26) {
  // warm light spilling onto the wall (drawn first, then the torch on top)
  for (let j = -glowR; j <= glowR; j++) for (let i = -glowR; i <= glowR; i++) {
    const d = Math.hypot(i, j * 1.1) / glowR; if (d >= 1) continue
    const px = x + i, py = y + j; if (px < 0 || py < 0 || px >= c.w || py >= c.h) continue
    const f = Math.round((1 - d) * 4) / 4 * .38; if (!f) continue
    const cur = c.get(px, py); if (!(cur & 255)) continue
    const hex = "#" + (cur >>> 8).toString(16).padStart(6, "0"); c.px(px, py, mixc(hex, "#ff9a3a", f))
  }
  G(c, x - 3, y - 7, `
    ...g...
    ..g8g..
    ..g88g.
    .g888g.
    .gG8Gg.
    ..ccC..
    .5mmmM.
    ..mmM..
    ...M...
    ...M...`, legend({ g: R("#ff9a2a"), c: R("#c06a2a"), m: R("#5a5458") }))
}

// page background: a dark brick tile
sprite("world_wall", { w: 32, h: 32 }, (c) => bricks(c, 0, 0, 32, 32, 16, 8, [ST, ST2], .55))

// arena backdrop: wall band over a flagstone floor, tiling left to right
sprite("world_arena", { w: 192, h: 112 }, (c) => {
  bricks(c, 0, 0, 192, 76, 24, 10, [ST, ST2, R("#58504c", { k: .7 })], .25)
  // skirting and a cast shadow along the floor's back edge
  for (let x = 0; x < 192; x++) { c.px(x, 74, ST[0]); c.px(x, 75, MORTAR) }
  const FL = [R("#4c4440", { k: .6 }), R("#463e3a", { k: .6 }), R("#504642", { k: .6 })]
  for (let y = 76; y < 112; y++) for (let x = 0; x < 192; x++) {
    const ry = y - 76, row = Math.floor(ry / 9), bw = 32, off = (row % 2) * 16, lx = (x + off) % bw, ly = ry % 9, bx = Math.floor(((x + off) % 192) / bw)
    const r = FL[Math.floor(hash(bx, row, 7) * 3)]
    let col = ly === 8 || lx === bw - 1 ? MORTAR : ly === 0 ? r[3] : ly === 7 ? r[1] : r[2]
    if (ry < 5) col = mixc(col, "#100c0c", (5 - ry) * .12)
    c.px(x, y, col)
  }
  // a tattered banner and a chain, then two torches
  G(c, 128, 8, `
    mmmmmmmmmmmm
    .3aaaaaaaaA.
    .3aaaaaaaaA.
    .3aa6ccaaaA.
    .3a6cccCaaA.
    .3aacccCaaA.
    .3aaaCCaaaA.
    .3aaaaaaaaA.
    .3aaaaaaaaA.
    .3aaaaaaaaA.
    .3aaaaaaaaA.
    .3aaaAaaaaA.
    .3aaA.AaaaA.
    .3aA...AaaA.
    .3A.....AaA.
    .A.......AA.`, legend({ a: R("#6a3434", { k: .8 }), c: R("#a08040", { k: .8 }), m: R("#4a4448") }))
  for (let y = 0; y < 30; y += 2) { c.px(80, y, "#4a4448"); c.px(81, y + 1, "#5a5458") }
  torch(c, 40, 30); torch(c, 104, 30)
})

// ---------- home: dusk over the hills, a cliff with the dungeon door ----------
sprite("home_mountains", { w: 256, h: 64 }, (c) => {
  const P = Math.PI * 2 / 256
  const far = (x) => 18 + 12 * Math.sin(x * P * 2 + 1) + 7 * Math.sin(x * P * 5 + 2) + 4 * Math.sin(x * P * 11)
  const near = (x) => 30 + 10 * Math.sin(x * P * 3 + 4) + 6 * Math.abs(Math.sin(x * P * 7 + 1)) * -1 + 3 * Math.sin(x * P * 13)
  for (let x = 0; x < 256; x++) {
    const t = Math.round(far(x)), d = far(x + 1) - far(x - 1)
    for (let y = t; y < 64; y++) c.px(x, y, y < t + 4 && d < 0 ? "#6a6270" : y < t + 2 ? "#5e5664" : "#4e4856")
  }
  for (let x = 0; x < 256; x++) {
    const t = Math.round(near(x)), d = near(x + 1) - near(x - 1)
    for (let y = t; y < 64; y++) c.px(x, y, y === t ? (d < 0 ? "#5c524e" : "#3c3436") : d < 0 && y < t + 6 ? "#4a4040" : "#3e3638")
  }
})
sprite("home_hills", { w: 256, h: 48 }, (c) => {
  const P = Math.PI * 2 / 256, top = (x) => 20 + 6 * Math.sin(x * P * 2) + 4 * Math.sin(x * P * 5 + 1)
  for (let x = 0; x < 256; x++) { const t = Math.round(top(x)); for (let y = t; y < 48; y++) c.px(x, y, y === t ? "#4a4434" : "#2e2a24") }
  // pines and dead trees as dark silhouettes along the ridge
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(hash(i, 1, 5) * 240) + 8, t = Math.round(top(x)), hgt = 8 + Math.floor(hash(i, 2, 5) * 9)
    if (hash(i, 3, 5) < .7) for (let j = 0; j < hgt; j++) { const half = Math.floor((j + 2) / 3); for (let k = -half; k <= half; k++) c.px(x + k, t - hgt + j, k < 0 ? "#2a2822" : "#242019") }
    else { for (let j = 0; j < hgt; j++) c.px(x, t - j, "#2a241e"); c.px(x - 1, t - hgt + 3, "#2a241e"); c.px(x - 2, t - hgt + 2, "#2a241e"); c.px(x + 1, t - hgt + 5, "#2a241e"); c.px(x + 2, t - hgt + 4, "#2a241e") }
  }
})
sprite("home_grass", { w: 32, h: 12 }, (c) => {
  for (let x = 0; x < 32; x++) {
    const tuft = hash(x, 0, 4) < .3 ? 1 : 0
    for (let y = 3 - tuft; y < 12; y++) c.px(x, y, y < 4 ? "#6a6a44" : y < 6 ? "#52543a" : y < 7 ? "#3e4030" : y < 8 ? "#3a2e26" : "#33281f")
  }
  for (const x of [5, 17, 26]) { c.px(x, 1, "#7a7a4c"); c.px(x, 2, "#6a6a44") }
})
sprite("home_earth", { w: 96, h: 64 }, (c) => {
  for (let y = 0; y < 64; y++) for (let x = 0; x < 96; x++) c.px(x, y, hash(x >> 2, y >> 2, 8) < .08 ? "#2a2119" : "#2f251d")
  const S = [R("#4a403a", { k: .6 }), R("#443a32", { k: .6 }), R("#524842", { k: .6 })]
  for (let i = 0; i < 16; i++) {
    const w = 4 + Math.floor(hash(i, 1, 6) * 8), h = 3 + Math.floor(hash(i, 2, 6) * 3), sx = Math.floor(hash(i, 3, 6) * (96 - w)), sy = Math.floor(hash(i, 4, 6) * (64 - h)), r = S[i % 3]
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) { if ((k === 0 || k === w - 1) && (j === 0 || j === h - 1)) continue; c.px(sx + k, sy + j, j === 0 || k === 0 ? r[3] : j === h - 1 || k === w - 1 ? r[1] : r[2]) }
  }
})
sprite("home_moon", { w: 18, h: 18 }, (c) => { c.circ(8.5, 8.5, 8, "#d8ccb4"); c.circ(10.5, 7.5, 7, "#c8bca4"); c.circ(6, 6, 1.5, "#e8dcc4"); c.px(11, 12, "#b8ac94"); c.px(12, 12, "#b8ac94"); c.px(5, 11, "#c0b49c") })
sprite("home_door", { w: 112, h: 104 }, (c) => {
  // cliff: blocky dressed stone stepping back toward the top-left
  const edge = (y) => 18 + Math.round(y < 30 ? (30 - y) * .9 : 0)
  for (let y = 0; y < 104; y++) for (let x = edge(y); x < 112; x++) {
    const row = Math.floor(y / 8), off = (row % 2) * 7, bx = Math.floor((x + off) / 14), lx = (x + off) % 14, ly = y % 8
    const r = [ST, ST2][Math.floor(hash(bx, row, 11) * 2)]
    let col = lx === 13 || ly === 7 ? MORTAR : ly === 0 || lx === 0 ? r[3] : ly === 6 ? r[1] : r[2]
    if (x === edge(y)) col = r[3]
    c.px(x, y, mixc(col, "#141012", .18))
  }
  // the door: plank door in an arch of dressed stone
  const cx = 64, base = 104, L = 52, Rr = 76, top = 54, rad = (Rr - L + 1) / 2, acy = top + rad
  const inside = (x, y, pad = 0) => !(x < L - pad || x > Rr + pad || y > base - 1) && (y >= acy || (x + .5 - cx) ** 2 + (y + .5 - acy) ** 2 <= (rad + pad) ** 2)
  const AR = R("#7a706a", { k: .7 }), WD = R("#5a3a26", { k: .7 }), IR = "#3a3436"
  for (let y = 30; y < 104; y++) for (let x = 40; x < 90; x++) {
    if (inside(x, y, 5) && !inside(x, y, 0)) c.px(x, y, !inside(x, y, 4) ? MORTAR : ((Math.atan2(y - acy, x - cx) * 6) | 0) % 2 && y < acy ? AR[1] : y >= acy && (y - acy) % 8 === 0 ? MORTAR : (x < cx ? AR[3] : AR[2]))
    if (inside(x, y)) { const p = (x - L) % 5; c.px(x, y, p === 4 ? WD[0] : p === 0 ? WD[3] : WD[2]) }
  }
  for (const hy of [72, 90]) for (let x = L; x <= Rr; x++) { c.px(x, hy, IR); c.px(x, hy + 1, "#2a2426"); if ((x - L) % 4 === 1) c.px(x, hy, "#6a6266") }
  for (let x = 60; x < 69; x++) for (let y = 62; y < 68; y++) c.px(x, y, (x - 60) % 3 === 2 ? IR : "#1a1210")
  c.px(72, 82, "#a08040"); c.px(72, 83, "#7a6030")
  // steps
  for (let x = 44; x < 86; x++) { c.px(x, 102, AR[2]); c.px(x, 103, AR[1]) }
  torch(c, 40, 66, 22); torch(c, 88, 66, 22)
})
// UI panel: a nine-slice frame (slice 8) of dark iron-bound stone around a slate fill, corner plates with a rivet.
sprite("ui_frame", { w: 24, h: 24 }, (c) => {
  const S = R("#4a4044", { k: .7, shift: 8 }), FILL = "#262022", INNER = "#1a1517"
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
    const d = Math.min(x, y, 23 - x, 23 - y)
    let col = FILL
    if (d === 0) col = "#141012"
    else if (d === 1) col = x === d || y === d ? S[3] : S[0]
    else if (d < 6) col = hash(x, y, 21) < .12 ? S[1] : S[2]
    else if (d === 6) col = x === d || y === d ? S[0] : S[3]
    else if (d === 7) col = INNER
    c.px(x, y, col)
  }
  const IR = R("#6a6266", { k: .7 })
  for (const [ox, oy] of [[1, 1], [16, 1], [1, 16], [16, 16]]) {
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) c.px(ox + i, oy + j, i === 0 || j === 0 ? IR[3] : i === 6 || j === 6 ? IR[0] : IR[2])
    c.px(ox + 3, oy + 3, "#a8a0a0"); c.px(ox + 4, oy + 4, IR[0]); c.px(ox + 2, oy + 2, IR[3])
  }
})
