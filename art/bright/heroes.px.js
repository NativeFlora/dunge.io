// Bright skin: cute chibi heroes, 30x30 drawn + a thick plum outline = 32x32. Light from the top-left.
// Every class is one spec: colours, hair, headgear, weapon, extras. Shared drawing below.
const K = "#2b1838"; // outline ink

// ---------- materials: each is a 4-step hue-shifted ramp under fixed keys ----------
// skin ABCD, hair EFGH, main IJKL, trim MNOP, metal QRST, wood UVW(X), glow YZ (2 steps + white w)
function mats(m) {
  pal({ k: K, w: "#fffaf0", e: "#2b1838", b: "#ff8aa8" })
  shades("ABCD", m.skin ?? "#f2b48c", { spread: 0.5 })
  shades("EFGH", m.hair ?? "#8a4a2a")
  shades("IJKL", m.main)
  shades("MNOP", m.trim ?? "#f4c84a")
  shades("QRST", m.metal ?? "#a8b8d0", { sat: 0.6 })
  shades("UVWX", m.wood ?? "#a0643a")
  shades("YZ01", m.glow ?? "#7af0ff")
}

// ---------- a canvas shifted by (dx, dy): the head and its hats sit lower than the grid they were drawn on ----------
function T(c, dx, dy) {
  const P = (a, i) => a.map((v, k) => (k % 2 ? v + dy : v + dx))
  return {
    px: (x, y, k) => c.px(x + dx, y + dy, k), rect: (x, y, w, h, k) => c.rect(x + dx, y + dy, w, h, k),
    hline: (x, y, l, k) => c.hline(x + dx, y + dy, l, k), vline: (x, y, l, k) => c.vline(x + dx, y + dy, l, k),
    line: (a, b, e, f, k, w) => c.line(a + dx, b + dy, e + dx, f + dy, k, w), circ: (x, y, r, k) => c.circ(x + dx, y + dy, r, k),
    ring: (x, y, r, k) => c.ring(x + dx, y + dy, r, k), ellipse: (x, y, a, b, k, ring) => c.ellipse(x + dx, y + dy, a, b, k, ring),
    poly: (a, k) => c.poly(P(a), k), recolor: (m, w) => c.recolor(m, w),
    clip: (r, fn) => c.clip((x, y) => r(x - dx, y - dy), fn),
  }
}
const HY = 2 // head drop

// ---------- body parts (functions on the canvas) ----------
const legs = (c, boot = "U") => {
  const d = boot, D = { U: "U", I: "I", M: "M", Q: "Q", E: "E" }[boot] ?? boot
  c.rect(11, 25, 3, 3, "J"); c.rect(16, 25, 3, 3, "J")
  c.rect(10, 27, 4, 3, d); c.rect(16, 27, 4, 3, d); c.hline(10, 29, 4, "k"); c.hline(16, 29, 4, "k")
}
const torso = (c, o) => {
  c.rect(10, 18, 10, 8, "K"); c.rect(10, 18, 3, 8, "L"); c.vline(19, 19, 7, "J")   // lit left, shade right
  c.hline(10, 25, 10, "J")
  if (o.belt !== false) { c.hline(10, 23, 10, "N"); c.px(14, 23, "P") }
  if (o.robe) { c.rect(9, 23, 12, 5, "K"); c.rect(9, 23, 3, 5, "L"); c.vline(20, 23, 5, "J"); c.hline(9, 27, 12, "I") }
}
const arms = (c, o) => {
  c.rect(7, 19, 3, 4, "J"); c.rect(7, 23, 3, 2, "B")          // back arm, in shade
  c.rect(20, 19, 3, 3, "K"); c.px(20, 19, "L"); c.rect(20, 21, 3, 2, "C")   // front arm + hand
}
const head = (c, o) => {
  c.ellipse(15, 10, 8, 7, "C")
  c.clip((x, y) => (x - 9) * 0.7 + (y - 4) > 9.5, () => c.ellipse(15, 10, 8, 7, "B"))  // falls into shade bottom-right
  c.clip((x, y) => (x - 9) * 0.7 + (y - 4) < 1.8, () => c.ellipse(15, 10, 8, 7, "D"))  // lit top-left
  // eyes: big, 3/4 view toward the right
  for (const x of [15, 20]) { c.rect(x, 10, 2, 3, "e"); c.px(x, 10, "w") }
  c.px(18, 14, "B"); c.px(19, 14, "B")                          // mouth
  c.px(13, 13, "b"); c.px(22, 13, "b")                          // blush
}
const hair = (c, o) => {
  const H = o.hairStyle ?? "short"
  if (H === "bald") return
  c.clip((x, y) => y < 8 || (x < 11 && y < 14), () => c.ellipse(15, 9, 9, 7, "G"))
  c.clip((x, y) => y < 6, () => c.ellipse(15, 9, 9, 7, "H"))
  c.hline(12, 3, 5, "H"); c.px(19, 8, "F"); c.px(22, 8, "F"); c.px(16, 8, "G")
  c.clip((x, y) => x > 18 && y < 8, () => c.ellipse(15, 9, 9, 7, "F"))
  c.px(23, 8, "F"); c.px(23, 9, "F")   // a fringe tip at the temple
  if (H === "long") { c.rect(6, 9, 4, 10, "G"); c.vline(6, 9, 10, "F"); c.rect(6, 17, 3, 3, "F") }
  if (H === "tail") { c.rect(5, 8, 3, 3, "G"); c.rect(4, 10, 3, 5, "F") }
  if (H === "spiky") { c.poly([8, 6, 9, 0, 12, 4], "G"); c.poly([13, 3, 15, -1, 18, 3], "H"); c.poly([18, 3, 22, 1, 21, 6], "G") }
}
// ---------- headgear ----------
const HATS = {
  helm: c => { c.clip((x, y) => y < 9, () => c.ellipse(15, 9, 9, 8, "S")); c.clip((x, y) => y < 9 && x > 17, () => c.ellipse(15, 9, 9, 8, "R")); c.rect(6, 8, 19, 2, "Q"); c.hline(6, 8, 19, "R"); c.rect(6, 9, 4, 7, "R"); c.vline(6, 9, 7, "Q"); c.vline(15, 1, 7, "T"); c.px(10, 3, "w"); c.px(11, 3, "T") },
  plume: c => { HATS.helm(c); c.poly([12, 2, 8, -2, 13, -2, 19, 1], "M"); c.poly([13, 1, 10, -1, 14, -1], "P") },
  hood: c => { c.ellipse(15, 9, 10, 9, "I"); c.clip((x, y) => x < 13 || y < 4, () => c.ellipse(15, 9, 10, 9, "J")); c.ellipse(17, 11, 6, 5, "C"); c.rect(13, 10, 9, 5, "C"); for (const x of [15, 20]) { c.rect(x, 10, 2, 3, "e"); c.px(x, 10, "w") } c.px(22, 13, "b"); c.hline(17, 15, 4, "B") },
  wizard: c => { c.poly([4, 7, 26, 7, 25, 9, 5, 9], "I"); c.hline(5, 8, 20, "J"); c.poly([9, 7, 14, -4, 22, 0, 19, 2, 21, 7], "K"); c.poly([9, 7, 14, -4, 15, 0, 13, 7], "L"); c.hline(9, 6, 12, "M"); c.px(17, 2, "P") },
  witch: c => { c.poly([3, 7, 27, 7, 25, 9, 5, 9], "I"); c.poly([9, 7, 12, -2, 20, -5, 17, -1, 21, 7], "K"); c.poly([9, 7, 12, -2, 14, 0, 13, 7], "L"); c.hline(10, 6, 11, "N") },
  crown: c => { c.rect(9, 1, 13, 4, "N"); c.hline(9, 1, 13, "O"); for (const x of [9, 13, 17, 21]) c.rect(x, -1, 1, 2, "O"); c.px(15, 2, "Y"); c.px(11, 2, "Z") },
  halo: c => { c.ellipse(15, -1, 7, 1, "O", true); c.ellipse(15, -1, 6, 1, "P", true) },
  horns: c => { c.poly([8, 5, 4, 0, 5, -2, 11, 3], "S"); c.poly([4, 0, 5, -2, 6, 0], "T"); c.poly([20, 3, 24, -1, 26, 0, 22, 5], "R") },
  bandana: c => { c.ellipse(15, 6, 9, 4, "K"); c.clip((x, y) => y < 6, () => c.ellipse(15, 6, 9, 4, "L")); c.rect(6, 7, 19, 2, "J"); c.poly([5, 7, 1, 12, 4, 13, 7, 9], "J"); for (const x of [10, 14, 18]) c.px(x, 4, "P") },
  tricorne: c => { c.poly([3, 6, 27, 6, 23, 0, 15, 3, 7, 0], "I"); c.poly([3, 6, 7, 0, 15, 3, 15, 6], "J"); c.hline(4, 6, 23, "N"); c.px(15, 4, "w"); c.px(14, 4, "w") },
  kabuto: c => { HATS.helm(c); c.poly([11, 3, 8, -2, 10, -2, 14, 2], "O"); c.poly([18, 2, 22, -2, 24, -2, 20, 3], "N"); c.px(15, 2, "M") },
  cowl: c => { c.poly([9, 4, 6, -1, 13, 2], "J"); c.poly([19, 2, 24, -1, 22, 5], "I"); HATS.hood(c); c.px(7, 0, "L") },
  hat: c => { c.poly([4, 7, 26, 7, 24, 9, 6, 9], "U"); c.ellipse(15, 4, 7, 4, "V"); c.clip((x, y) => x < 13, () => c.ellipse(15, 4, 7, 4, "W")); c.hline(8, 6, 15, "M") },
  mask: c => { c.ellipse(15, 11, 8, 6, "S"); c.clip((x, y) => x > 17 && y > 11, () => c.ellipse(15, 11, 8, 6, "R")); c.poly([21, 11, 30, 16, 29, 17, 21, 16], "R"); c.poly([21, 11, 30, 16, 22, 13], "T");
    for (const x of [16, 20]) { c.circ(x, 11, 2, "N"); c.circ(x, 11, 1, "Y"); c.px(x - 1, 10, "w") }
    c.poly([2, 6, 28, 6, 25, 8, 5, 8], "I"); c.rect(8, 0, 14, 6, "I"); c.rect(8, 0, 4, 6, "J"); c.hline(8, 5, 14, "M") },
  jester: c => { c.ellipse(15, 6, 9, 4, "K"); c.poly([7, 6, 1, 1, 3, 9], "K"); c.poly([15, 3, 15, -4, 19, 4], "M"); c.poly([22, 5, 28, 0, 25, 8], "K"); c.px(1, 1, "P"); c.px(15, -4, "P"); c.px(28, 0, "P") },
  gear: c => { HATS.helm(c); c.ring(15, 2, 2, "N"); c.px(15, 2, "O"); c.rect(9, 9, 2, 2, "Y") },
  skull: c => { c.ellipse(15, 8, 9, 7, "D"); c.clip((x, y) => x > 17 && y > 6, () => c.ellipse(15, 8, 9, 7, "C")); c.rect(15, 9, 3, 3, "e"); c.rect(20, 9, 3, 3, "e"); c.px(16, 10, "Y"); c.px(21, 10, "Y"); c.hline(17, 14, 5, "e"); c.px(18, 15, "e"); c.px(20, 15, "e") },
  hornhelm: c => { HATS.helm(c); HATS.horns(c) },
  feathers: c => { c.rect(6, 6, 19, 2, "N"); c.hline(6, 6, 19, "O"); c.poly([9, 6, 7, -1, 10, 0, 11, 6], "M"); c.poly([12, 6, 12, 0, 14, 1, 13, 6], "Y"); c.px(10, 7, "Y"); c.px(18, 7, "Y") },
  leaf: c => { c.ellipse(15, 5, 8, 3, "I"); c.poly([10, 4, 6, -1, 13, 2], "J"); c.poly([17, 3, 21, -2, 22, 4], "L"); c.px(14, 2, "M"); c.px(19, 4, "M") },
  ghost: c => {},
}
// ---------- held things (front hand ~ (21,21)) ----------
const HELD = {
  sword: c => { c.line(22, 20, 27, 4, "S", 2); c.line(23, 20, 28, 5, "R"); c.px(27, 3, "T"); c.rect(19, 20, 6, 2, "N"); c.rect(21, 22, 2, 2, "U") },
  greatsword: c => { c.line(22, 20, 28, 1, "S", 3); c.line(24, 20, 29, 3, "R"); c.rect(18, 19, 8, 2, "N"); c.rect(21, 22, 2, 3, "U") },
  staff: c => { c.line(23, 27, 26, 5, "V", 2); c.vline(26, 4, 3, "W"); c.circ(26, 3, 3, "Y"); c.circ(25, 2, 1, "Z"); c.px(24, 1, "w") },
  wand: c => { c.line(22, 21, 27, 12, "U", 2); c.circ(27, 10, 2, "Y"); c.px(26, 9, "w") },
  bow: c => { c.ellipse(24, 15, 4, 11, "V", true); c.clip((x, y) => x >= 24, () => c.ellipse(24, 15, 4, 11, "V", true)); c.rect(17, 4, 12, 24, "_"); c.clip((x) => x >= 24, () => c.ellipse(24, 15, 4, 11, "W", true)); c.vline(24, 5, 21, "w") },
  dagger: c => { c.line(22, 21, 26, 15, "S", 2); c.px(26, 14, "T"); c.rect(20, 21, 3, 1, "N") },
  axe: c => { c.line(22, 25, 26, 4, "V", 2); c.poly([24, 3, 30, 1, 30, 11, 25, 9], "S"); c.poly([28, 2, 30, 1, 30, 11, 28, 10], "R"); c.px(25, 4, "T") },
  mace: c => { c.line(21, 23, 25, 10, "V", 2); c.circ(26, 8, 3, "S"); c.px(25, 7, "T"); for (const [x, y] of [[26, 4], [30, 8], [26, 12], [22, 8]]) c.px(x, y, "R") },
  hammer: c => { c.line(21, 25, 25, 8, "V", 2); c.rect(21, 3, 9, 6, "S"); c.rect(21, 3, 9, 2, "T"); c.rect(26, 5, 4, 4, "R") },
  lute: c => { c.ellipse(21, 23, 4, 3, "V"); c.ellipse(20, 22, 2, 1, "W"); c.px(21, 23, "e"); c.line(23, 21, 29, 13, "U", 2); c.rect(28, 11, 2, 3, "M") },
  flask: c => { c.circ(24, 19, 3, "Y"); c.clip((x, y) => y < 18, () => c.circ(24, 19, 3, "w")); c.rect(23, 14, 3, 3, "Q"); c.px(23, 18, "Z"); c.px(22, 17, "w") },
  spear: c => { c.line(20, 28, 27, 2, "V", 2); c.poly([26, 3, 28, -2, 30, 4], "S"); c.px(28, 0, "T") },
  katana: c => { c.line(21, 21, 28, 3, "T", 1); c.line(22, 21, 29, 4, "S"); c.rect(20, 21, 3, 2, "e"); c.rect(21, 23, 2, 3, "I") },
  totem: c => { c.line(23, 28, 25, 6, "V", 2); c.rect(22, 2, 7, 6, "W"); c.rect(23, 4, 2, 2, "Y"); c.rect(26, 4, 2, 2, "Y"); c.hline(22, 7, 7, "U") },
  scythe: c => { c.line(21, 28, 26, 2, "U", 2); c.poly([25, 1, 30, 4, 32, 11, 28, 6, 23, 4], "S"); c.px(29, 5, "T") },
  book: c => { c.rect(20, 18, 7, 6, "I"); c.rect(21, 18, 5, 5, "w"); c.vline(23, 18, 5, "Q"); c.px(22, 20, "Y"); c.px(24, 21, "Y") },
  orb: c => { c.circ(24, 18, 3, "Y"); c.circ(23, 17, 1, "Z"); c.px(23, 16, "w") },
  shield: c => { c.poly([20, 15, 27, 15, 27, 21, 23.5, 26, 20, 21], "R"); c.poly([21, 16, 26, 16, 26, 21, 23.5, 24.5, 21, 21], "M"); c.vline(23, 16, 8, "O"); c.hline(21, 19, 5, "O") },
  claws: c => { for (const y of [19, 21, 23]) c.line(22, y, 27, y - 3, "T") },
  key: c => { c.ring(25, 15, 2, "O"); c.line(24, 17, 22, 22, "N", 2) },
  coin: c => { c.circ(24, 20, 2, "O"); c.px(23, 19, "P"); c.px(24, 21, "N") },
  pick: c => { c.line(22, 25, 25, 6, "V", 2); c.poly([18, 7, 25, 3, 31, 7, 25, 5], "S") },
  none: c => {},
}
const EXTRA = {
  cape: c => { c.poly([9, 16, 5, 28, 13, 28, 13, 17], "M"); c.vline(5, 26, 2, "N"); c.poly([9, 16, 6, 24, 9, 28], "N") },
  wings: c => { c.poly([9, 14, 0, 6, 2, 13, 0, 17, 4, 20, 9, 20], "D"); c.poly([9, 15, 2, 13, 4, 18], "C"); c.hline(1, 13, 4, "B") },
  darkwings: c => { c.poly([9, 14, 0, 4, 2, 12, 0, 18, 5, 21, 9, 20], "I"); c.poly([9, 15, 2, 12, 5, 18], "J"); c.px(1, 5, "L") },
  wolf: c => {},
  scarf: c => { c.rect(10, 16, 11, 2, "M"); c.poly([10, 17, 6, 22, 9, 22, 11, 18], "N") },
  armour: c => { c.rect(10, 17, 10, 5, "S"); c.rect(10, 17, 3, 5, "T"); c.vline(19, 17, 5, "R"); c.rect(7, 17, 4, 3, "R"); c.rect(19, 17, 4, 3, "S"); c.px(15, 19, "N") },
  pads: c => { c.rect(7, 17, 4, 3, "R"); c.rect(19, 17, 4, 3, "S"); c.px(8, 17, "T") },
  tail: c => { c.poly([9, 23, 2, 22, 0, 18, 3, 20, 10, 21], "J") },
  glowbody: c => { c.recolor({ J: "Z", K: "Y" }) },
  gears: c => { c.ring(15, 20, 2, "O"); c.px(15, 20, "Y") },
}

function hero(name, spec) {
  mats(spec.m)
  sprite(name, { w: 30, h: 30, outline: "k", ...(spec.flip ? { flip: "x" } : {}) }, (c) => {
    if (spec.extra?.includes("cape")) EXTRA.cape(c)
    for (const x of spec.extra ?? []) if (["wings", "darkwings", "tail"].includes(x)) EXTRA[x](c)
    if (spec.held === "bow") HELD.bow(c)
    legs(c, spec.boot)
    torso(c, spec)
    for (const x of spec.extra ?? []) if (["armour", "pads", "scarf", "gears"].includes(x)) EXTRA[x](c)
    arms(c, spec)
    const h = T(c, 0, HY)
    if (!spec.noHead) head(h, spec)
    if (spec.hat !== "hood" && spec.hat !== "skull") hair(h, spec)
    if (spec.hat) HATS[spec.hat](h)
    if (spec.held && spec.held !== "bow") HELD[spec.held](c)
    c.rect(20, 21, 3, 2, "C")   // front hand over the grip
    if (spec.ears) { h.poly([7, 9, 1, 5, 3, 10, 7, 12], "C"); h.poly([5, 8, 2, 6, 4, 10], "B"); h.poly([22, 9, 27, 4, 26, 10, 23, 12], "C") }
    if (spec.glasses) { h.ring(16, 11, 2, "Q"); h.ring(21, 11, 2, "Q"); h.hline(18, 11, 2, "Q") }
    if (spec.ghost) { c.rect(9, 24, 12, 6, "_"); c.poly([9, 18, 21, 18, 21, 26, 18, 24, 15, 27, 12, 24, 9, 26], "K"); c.poly([9, 18, 12, 18, 12, 24, 9, 26], "L"); c.vline(20, 19, 6, "J") }
    if (spec.tusks) { h.px(18, 15, "w"); h.px(21, 15, "w"); h.px(18, 14, "w") }
    if (spec.fangs) { h.px(18, 15, "w"); h.px(20, 15, "w") }
    if (spec.snout) { h.ellipse(21, 14, 4, 2, "B"); h.px(20, 14, "e"); h.px(23, 14, "e"); h.ring(22, 16, 1, "O") }
    if (spec.zombie) { c.rect(20, 19, 8, 3, "K"); c.rect(26, 19, 3, 3, "C"); c.px(12, 21, "J"); c.px(16, 24, "J"); h.px(15, 10, "w"); h.px(16, 11, "w") }
    if (spec.bones) { c.rect(10, 18, 10, 8, "_"); c.rect(13, 18, 4, 8, "L"); for (const y of [19, 21, 23]) c.hline(11, y, 8, "K"); c.vline(14, 18, 8, "J"); c.rect(7, 19, 3, 6, "_"); c.vline(8, 19, 5, "K"); c.rect(11, 25, 3, 3, "_"); c.rect(16, 25, 3, 3, "_"); c.vline(12, 25, 3, "K"); c.vline(17, 25, 3, "K") }
    if (spec.visor) { h.rect(13, 9, 11, 5, "R"); h.hline(15, 11, 8, "Y"); h.px(16, 11, "w") }
    if (spec.after) spec.after(c)
  })
}
