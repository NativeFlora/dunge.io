include("heroes.px.js")
// Monsters face left (drawn facing right, then flipped). Humanoids reuse the hero body; beasts are drawn here.
const F = { flip: true }
const H = {
  kobold:   { m: { main: "#8a5a2a", trim: "#c0a060", skin: "#e07a3a", hair: "#a04a2a" }, hairStyle: "bald", held: "spear", extra: ["tail"], ears: true },
  hobgoblin:{ m: { main: "#6a4a8a", trim: "#c0a060", skin: "#e0903a", hair: "#3a2a2a" }, hairStyle: "tail", held: "mace", extra: ["pads"], ears: true },
  "goblin shaman": { m: { main: "#7a3a5a", trim: "#f0c040", skin: "#8ac84a", glow: "#ff8a3a" }, hat: "feathers", hairStyle: "bald", held: "staff", robe: true, ears: true },
  orc:      { m: { main: "#7a5a3a", trim: "#b03a2a", skin: "#5aa04a", hair: "#2a2a2a" }, hairStyle: "tail", held: "axe", extra: ["pads"], tusks: true },
  zombie:   { m: { main: "#5a6a8a", trim: "#6a4a3a", skin: "#9ab88a", hair: "#4a4a3a" }, hairStyle: "spiky", held: "none", zombie: true },
  troll:    { m: { main: "#7a6a4a", trim: "#5a4a3a", skin: "#4ab0a0", hair: "#e07a3a" }, hairStyle: "spiky", held: "mace", tusks: true, ears: true },
  vampire:  { m: { main: "#2a1a2a", trim: "#c02a3a", hair: "#1a1a2a", skin: "#e8d8f0" }, held: "none", extra: ["cape"], hairStyle: "spiky", fangs: true },
  skeleton: { m: { main: "#d8d0c0", trim: "#8a7a6a", skin: "#e8e0c8", glow: "#ff6a4a" }, hat: "skull", held: "sword", belt: false, bones: true },
  goblin:   { m: { main: "#8a6a3a", trim: "#c0a060", skin: "#8ac84a" }, hairStyle: "bald", held: "dagger", ears: true },
  "goblin king": { m: { main: "#b03a5a", trim: "#f4c84a", skin: "#7ac04a" }, hat: "crown", hairStyle: "bald", held: "mace", extra: ["cape", "pads"], ears: true },
  ogre:     { m: { main: "#8a6a4a", trim: "#5a3a2a", skin: "#d0a060", hair: "#5a3a2a" }, hairStyle: "bald", held: "hammer", tusks: true },
  minotaur: { m: { main: "#7a3a2a", trim: "#f0c040", skin: "#a0603a", hair: "#5a3020" }, hat: "horns", hairStyle: "short", held: "axe", extra: ["pads"], snout: true },
  lich:     { m: { main: "#3a2a6a", trim: "#7affc0", skin: "#e8e0c8", glow: "#7affc0" }, hat: "skull", held: "staff", robe: true, after: c => { HATS.crown(T(c, 0, HY)) } },
  deathknight: { m: { main: "#2a2a3a", trim: "#7a3aff", metal: "#5a5a7a", glow: "#a07aff" }, hat: "hornhelm", hairStyle: "bald", held: "greatsword", extra: ["armour", "cape"], boot: "Q", visor: true },
  "ice king": { m: { main: "#3a7ad0", trim: "#e0f8ff", hair: "#f0faff", skin: "#c8e8f8", glow: "#a0f0ff" }, hat: "crown", held: "staff", robe: true, hairStyle: "long", extra: ["cape"] },
}
for (const [id, spec] of Object.entries(H)) hero("m_" + id.replace(/ /g, "_"), { ...spec, ...F })
scene("hum", { w: 34 * 8, h: 34 * 2, bg: "#3a3550" }, ...Object.keys(H).map((id, i) => stamp("m_" + id.replace(/ /g, "_"), (i % 8) * 34 + 1, Math.floor(i / 8) * 34 + 1)))

// ---------- beasts (drawn facing right, flipped to face left) ----------
const eye = (c, x, y, big = 2) => { c.rect(x, y, big, big + 1, "e"); c.px(x, y, "w") }
function beast(name, m, draw) { mats(m); sprite("m_" + name.replace(/ /g, "_"), { w: 30, h: 30, outline: "k", flip: "x" }, draw) }
// shade a body: ellipse in main colours lit from top-left
const blob = (c, x, y, rx, ry, k = ["I", "J", "K", "L"]) => {
  c.ellipse(x, y, rx, ry, k[2])
  c.clip((X, Y) => (X - x) / rx + (Y - y) / ry > 0.7, () => c.ellipse(x, y, rx, ry, k[1]))
  c.clip((X, Y) => (X - x) / rx + (Y - y) / ry < -0.9, () => c.ellipse(x, y, rx, ry, k[3]))
}
beast("rat", { main: "#9a8aa8", skin: "#ffb0c0", trim: "#ffb0c0" }, c => {
  c.line(3, 26, 1, 16, "B", 1); c.line(1, 16, 3, 12, "B")                       // tail
  blob(c, 13, 21, 9, 6); c.ellipse(11, 24, 6, 2, "L")
  blob(c, 21, 16, 6, 5); c.poly([24, 14, 29, 17, 24, 19], "K"); c.px(28, 17, "B"); c.px(29, 17, "e")
  c.circ(18, 10, 3, "J"); c.circ(18, 10, 2, "B"); c.circ(23, 11, 2, "K"); c.px(23, 11, "B")   // ears
  eye(c, 22, 14); c.px(20, 18, "b"); c.hline(26, 19, 3, "w")
  for (const x of [8, 12, 16, 20]) c.rect(x, 26, 3, 2, "B")
})
beast("bat", { main: "#6a4ab0", skin: "#ff9ab0", glow: "#ffe060" }, c => {
  c.poly([14, 13, 1, 5, 3, 10, 0, 14, 5, 15, 3, 19, 9, 18, 14, 19], "J"); c.poly([14, 13, 3, 8, 6, 14], "K")
  c.poly([16, 13, 29, 5, 27, 10, 30, 14, 25, 15, 27, 19, 21, 18, 16, 19], "K"); c.poly([16, 13, 27, 8, 24, 14], "L")
  blob(c, 15, 16, 6, 6); c.poly([10, 11, 9, 4, 13, 9], "J"); c.poly([20, 11, 21, 4, 17, 9], "K")
  eye(c, 13, 14); eye(c, 17, 14); c.px(12, 18, "b"); c.px(19, 18, "b"); c.px(14, 19, "w"); c.px(16, 19, "w")
  c.px(13, 23, "J"); c.px(17, 23, "J")
})
beast("jackal", { main: "#d0903a", skin: "#f8e0b0", trim: "#5a3a2a" }, c => {
  c.poly([4, 18, 0, 12, 2, 11, 7, 17], "J"); c.px(0, 12, "C")                  // tail
  blob(c, 12, 19, 8, 5); c.ellipse(12, 22, 6, 2, "C")
  for (const x of [6, 10, 15, 18]) { c.rect(x, 23, 2, 5, x < 12 ? "J" : "K"); c.rect(x, 27, 3, 2, "N") }
  blob(c, 21, 13, 5, 5); c.poly([23, 13, 30, 15, 29, 18, 23, 18], "K"); c.poly([25, 16, 30, 15, 29, 18, 25, 18], "C"); c.px(29, 15, "e")
  c.poly([17, 10, 17, 2, 21, 8], "J"); c.poly([22, 9, 25, 2, 25, 10], "K"); c.px(18, 6, "B"); c.px(24, 6, "B")
  eye(c, 22, 11); c.hline(9, 15, 6, "L")
})
beast("snake", { main: "#4ac05a", skin: "#f8e070", trim: "#c03a5a" }, c => {
  c.ellipse(13, 25, 11, 4, "J"); c.ellipse(13, 24, 9, 2, "K"); c.ellipse(13, 24, 4, 1, "L")
  c.line(16, 23, 18, 10, "K", 5); c.line(14, 22, 16, 11, "L", 2); c.line(18, 22, 19, 12, "C", 2)
  blob(c, 20, 8, 6, 5); c.poly([24, 8, 29, 10, 24, 12], "K")
  eye(c, 21, 6); c.px(17, 6, "L"); c.line(28, 11, 30, 13, "M"); c.px(30, 11, "M"); c.px(25, 11, "J")
  for (const x of [5, 10, 15, 20]) c.px(x, 26, "C")
})
beast("spider", { main: "#5a3a7a", skin: "#ff6a8a", glow: "#ff5a6a" }, c => {
  for (const [a, b] of [[5, 26], [8, 27], [22, 27], [26, 26]]) c.line(15, 20, a, b, "J", 2)
  for (const [a, b] of [[2, 15], [5, 13], [25, 13], [28, 15]]) { c.line(15, 19, a, b, "J", 2); c.line(a, b, a + (a < 15 ? -1 : 1), b + 10, "J", 2) }
  blob(c, 10, 18, 8, 7); c.hline(5, 16, 8, "B"); c.hline(6, 19, 7, "B")
  blob(c, 20, 19, 6, 5)
  for (const [x, y] of [[19, 17], [22, 17], [20, 15], [23, 15]]) { c.px(x, y, "Y"); }
  eye(c, 19, 18); eye(c, 23, 18); c.px(21, 23, "w"); c.px(23, 23, "w")
})
beast("drake", { main: "#e06a2a", skin: "#ffd070", trim: "#ffd070", glow: "#ffb03a" }, c => {
  c.poly([6, 20, 0, 24, 1, 20, 4, 17], "J")                                     // tail
  c.poly([10, 15, 4, 4, 9, 7, 12, 3, 14, 13], "J"); c.poly([10, 14, 6, 7, 12, 11], "L")   // wing
  blob(c, 13, 20, 8, 6); c.ellipse(15, 22, 5, 3, "C")
  for (const x of [8, 16]) { c.rect(x, 24, 4, 4, "J"); c.rect(x, 27, 5, 2, "M") }
  blob(c, 22, 12, 6, 5); c.poly([25, 11, 30, 13, 30, 16, 25, 16], "K"); c.hline(26, 15, 4, "C")
  c.poly([19, 8, 17, 2, 21, 6], "M"); c.poly([23, 7, 23, 1, 25, 6], "N")
  eye(c, 23, 10); c.px(29, 13, "e"); c.px(20, 14, "b")
})
beast("wraith", { main: "#4a3a8a", skin: "#a0f0ff", glow: "#a0f0ff" }, c => {
  c.poly([7, 10, 23, 10, 25, 26, 22, 23, 19, 28, 15, 24, 11, 28, 8, 23, 5, 26], "J")
  c.poly([7, 10, 12, 10, 12, 26, 11, 28, 8, 23, 5, 26], "K")
  c.ellipse(15, 9, 8, 8, "J"); c.clip((x, y) => x < 13, () => c.ellipse(15, 9, 8, 8, "K")); c.ellipse(17, 11, 5, 5, "e")
  eye(c, 15, 9); c.rect(19, 9, 2, 3, "Y"); c.rect(15, 9, 2, 3, "Y"); c.px(15, 9, "w"); c.px(19, 9, "w")
  c.line(22, 16, 28, 13, "J", 2); c.px(29, 12, "A"); c.px(29, 14, "A")
})
beast("snowman", { main: "#e8f4ff", trim: "#e04a4a", skin: "#ff9a3a", wood: "#7a4a2a" }, c => {
  blob(c, 15, 22, 9, 7); blob(c, 15, 11, 7, 6)
  c.rect(8, 15, 15, 3, "M"); c.rect(18, 15, 3, 7, "N"); c.hline(8, 15, 15, "O")
  eye(c, 15, 9); eye(c, 19, 9); c.poly([20, 12, 26, 13, 20, 14], "C"); c.px(13, 13, "b")
  c.rect(9, 2, 12, 5, "e"); c.rect(7, 6, 16, 2, "e"); c.hline(9, 5, 12, "M")
  c.line(8, 20, 2, 15, "V"); c.line(22, 20, 28, 15, "V"); c.px(15, 21, "e"); c.px(15, 24, "e")
})
beast("sporeling", { main: "#e04a5a", skin: "#f8e8d0", trim: "#fff4e0" }, c => {
  c.rect(10, 16, 10, 11, "C"); c.rect(10, 16, 3, 11, "D"); c.vline(19, 16, 11, "B")
  c.rect(10, 27, 4, 2, "B"); c.rect(16, 27, 4, 2, "B")
  blob(c, 15, 12, 13, 8); c.clip((x, y) => y > 15, () => c.ellipse(15, 12, 13, 8, "I")); c.hline(3, 16, 25, "A")
  for (const [x, y, r] of [[9, 9, 2], [17, 7, 2], [22, 12, 1], [12, 13, 1]]) c.circ(x, y, r, "P")
  eye(c, 13, 19); eye(c, 17, 19); c.px(12, 22, "b"); c.px(19, 22, "b"); c.hline(14, 23, 2, "A")
})
beast("yeti", { main: "#e8f0ff", skin: "#7ab0e0", trim: "#7ab0e0" }, c => {
  blob(c, 15, 18, 10, 10); c.ellipse(15, 21, 5, 5, "C")
  c.rect(5, 15, 4, 11, "J"); c.rect(21, 15, 4, 11, "K"); c.rect(4, 24, 5, 3, "C"); c.rect(21, 24, 5, 3, "C")
  c.rect(9, 26, 5, 3, "C"); c.rect(16, 26, 5, 3, "C")
  c.ellipse(16, 11, 6, 4, "C"); c.clip((x, y) => y > 11, () => c.ellipse(16, 11, 6, 4, "B"))
  eye(c, 14, 9); eye(c, 18, 9); c.hline(14, 13, 5, "e"); c.px(14, 14, "w"); c.px(18, 14, "w")
  for (const [x, y] of [[7, 6], [11, 4], [20, 5]]) c.poly([x, y + 4, x + 1, y, x + 3, y + 4], "L")
})
beast("centaur", { main: "#a06a3a", skin: "#f2b48c", hair: "#5a3020", trim: "#c0a060", wood: "#a0643a" }, c => {
  c.poly([2, 17, 0, 24, 2, 25, 4, 19], "G")                                  // tail
  blob(c, 10, 19, 9, 5)
  for (const x of [3, 7, 13, 17]) { c.rect(x, 22, 2, 6, x < 10 ? "J" : "K"); c.rect(x, 27, 3, 2, "e") }
  c.rect(15, 8, 6, 10, "C"); c.rect(15, 8, 2, 10, "D"); c.rect(15, 12, 6, 3, "N")
  c.ellipse(19, 5, 5, 5, "C"); c.clip((x, y) => y < 4 || x < 16, () => c.ellipse(19, 5, 6, 5, "G")); eye(c, 20, 4); c.px(23, 7, "b")
  c.line(22, 13, 28, 4, "V", 1); c.ellipse(27, 9, 2, 7, "V", true); c.rect(20, 11, 3, 2, "C")
})
// ---------- bosses ----------
beast("xorn", { main: "#a07a5a", skin: "#ff8a5a", trim: "#ffd070", glow: "#ff6a5a" }, c => {
  blob(c, 15, 17, 13, 11)
  for (const [x, y] of [[8, 10], [20, 9], [12, 22], [22, 20], [6, 18]]) { c.rect(x, y, 3, 2, "L"); c.hline(x, y + 2, 3, "I") }
  c.ellipse(15, 18, 6, 5, "e"); c.clip((x, y) => y < 16, () => c.ellipse(15, 18, 6, 5, "A")); for (const x of [11, 14, 17]) c.poly([x, 15, x + 1.5, 18, x + 3, 15], "w")
  for (const x of [8, 15, 22]) { c.circ(x, 7, 2, "w"); c.rect(x, 6, 1, 2, "e") }
  for (const x of [5, 12, 18, 24]) c.rect(x, 27, 3, 3, "J")
})
beast("dragon", { main: "#c03a4a", skin: "#ffd070", trim: "#ffd070", glow: "#ffa03a" }, c => {
  c.poly([6, 22, 0, 29, 0, 23, 3, 19], "J"); c.poly([0, 29, 3, 27, 2, 30], "M")
  c.poly([10, 14, 0, 0, 7, 4, 10, 0, 13, 6, 16, 2, 16, 14], "J"); c.poly([10, 13, 3, 3, 9, 9, 12, 4, 14, 12], "L"); c.line(2, 2, 13, 13, "I")
  blob(c, 13, 21, 9, 7); c.ellipse(16, 23, 5, 4, "C"); for (const y of [20, 22, 24]) c.hline(13, y, 6, "B")
  for (const x of [7, 16]) { c.rect(x, 25, 5, 3, "J"); c.rect(x, 27, 6, 3, "M"); c.px(x + 5, 29, "w") }
  c.line(19, 18, 22, 11, "K", 5)
  blob(c, 24, 8, 6, 5); c.poly([26, 7, 30, 9, 30, 13, 25, 13], "K"); c.hline(26, 12, 5, "C"); c.px(29, 9, "e")
  c.poly([20, 5, 17, 0, 22, 3], "M"); c.poly([24, 4, 24, -1, 26, 4], "N")
  eye(c, 24, 6); c.px(25, 6, "Y"); c.px(30, 13, "Z"); c.px(30, 14, "Y")
})
beast("spider broodmother", { main: "#3a2a5a", skin: "#ff4a7a", glow: "#ff4a6a" }, c => {
  for (const [a, b] of [[2, 28], [7, 29], [23, 29], [28, 28]]) c.line(15, 20, a, b, "J", 2)
  for (const [a, b] of [[0, 12], [3, 9], [27, 9], [30, 12]]) { c.line(15, 18, a, b, "J", 2); c.line(a, b, a + (a < 15 ? -1 : 1), b + 14, "J", 2) }
  blob(c, 9, 17, 9, 9); for (const [x, y] of [[6, 13], [9, 18], [5, 20]]) c.poly([x, y, x + 2, y - 2, x + 4, y, x + 2, y + 2], "B")
  blob(c, 21, 19, 7, 6)
  for (const [x, y] of [[18, 16], [21, 15], [24, 16], [19, 18], [23, 18]]) { c.px(x, y, "Y"); c.px(x + 1, y, "Z") }
  eye(c, 19, 19); eye(c, 23, 19); c.px(20, 24, "w"); c.px(23, 24, "w"); c.px(21, 25, "w")
  c.rect(2, 4, 3, 3, "w"); c.px(3, 7, "w"); c.line(3, 0, 3, 4, "w")                      // a dangling egg sac on a thread
})
beast("fungus hive", { main: "#8a4ac0", skin: "#f0e0c0", trim: "#c0ff6a", glow: "#c0ff6a" }, c => {
  c.rect(8, 18, 14, 11, "C"); c.rect(8, 18, 4, 11, "D"); c.vline(21, 18, 11, "B")
  blob(c, 15, 13, 14, 8); c.clip((x, y) => y > 17, () => c.ellipse(15, 13, 14, 8, "I")); c.hline(1, 18, 29, "A")
  blob(c, 4, 22, 4, 3); blob(c, 27, 24, 3, 2); c.rect(3, 24, 2, 5, "C"); c.rect(26, 26, 2, 3, "C")
  for (const [x, y, r] of [[8, 9, 2], [16, 7, 2], [23, 11, 2], [12, 14, 1], [20, 15, 1]]) { c.circ(x, y, r, "N"); c.px(x, y, "P") }
  eye(c, 12, 21); eye(c, 17, 21); c.px(11, 25, "b"); c.px(20, 25, "b"); c.hline(13, 26, 5, "A"); c.px(14, 27, "w"); c.px(16, 27, "w")
  for (const [x, y] of [[2, 4], [28, 3], [6, 1], [25, 8]]) c.px(x, y, "Y")
})
const BEASTS = ["rat", "bat", "jackal", "snake", "spider", "drake", "wraith", "snowman", "sporeling", "yeti", "centaur", "xorn", "dragon", "spider broodmother", "fungus hive"]
scene("beasts", { w: 34 * 8, h: 34 * 2, bg: "#3a3550" }, ...BEASTS.map((id, i) => stamp("m_" + id.replace(/ /g, "_"), (i % 8) * 34 + 1, Math.floor(i / 8) * 34 + 1)))
