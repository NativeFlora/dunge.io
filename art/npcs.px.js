// Townsfolk between rooms: muted browns and greys, one dim signature colour each (c).
const nm = (o) => { const r = {}; for (const [k, v] of Object.entries(o)) r[k] = R(k === "c" || k === "g" ? mute(v, .75, .9) : k === "s" ? mute(v, .7, .92) : mute(v, .45, .85), { k: .85, shift: 12 }); return r }
Object.assign(HAIR, {
  bun: `
    ...hhh......
    ..1hhhH.....
    ...HHH......
    ..11hhhhhh..
    .1hhhhhhhhhh
    .hhhhhhhhhhH
    .hhhhH.H....
    .hhhH.......
    .hhH........`,
  thin: `
    ............
    ............
    ............
    ............
    ............
    ...hhh......
    .hhhH.......
    .hhH........
    .hH.........`,
})
hat("chef", 5, 0, `
  ...oooooo...
  ..oooooooo..
  .oooooooooO.
  .ooooooooOO.
  ..oooooooO..
  ..oooooooO..
  ..OOOOOOOO..`)
hat("nursecap", 6, 3, `
  ..oooooo..
  .ooocoooO.
  .oocccooO.
  .OOOOOOOO.`)
hat("tophat", 5, 0, `
  ...3aaaaA...
  ...3aaaaA...
  ...3aaaaA...
  ...ccccccC..
  ...3aaaaA...
  .3aaaaaaaaA.
  ..AAAAAAAA..`)
hat("peakcap", 5, 3, `
  ...3aaaaaA..
  ..3aaaaaaaA.
  ..aaaacaaaA.
  ..AAAAAAAAAA
  ..........kk`)
hat("mitre", 6, 0, `
  ....3a....
  ...3aaA...
  ..3acaaA..
  ..3cccaA..
  ..3acaaA..
  ..3aaaaA..
  ..ccccccC.`)
hat("pelt", 4, 2, `
  ..e.....e.....
  ..eE...eE.....
  ..3eeeeeeeE...
  .3eeeeeeeeeE..
  3eeeeeeeeeeeE.
  3eeeEEEEEEEEe.
  3eeE.......Ee.
  3eeE..........
  3eE...........
  .EE...........`)
hat("monocle", 12, 8, `
  .kk.
  k.ok
  .kk.
  ..k.
  ..k.`)
hat("loupe", 12, 7, `
  .kkk.
  kmggk
  kmgGk
  .kkk.`)
hat("headscarf", 5, 3, `
  ...3aaaa....
  ..3aaaaaaa..
  .3aaaaaaaaaA
  3aaaaaaaaaaA
  3aaAAAAAAAA.
  3aA.........
  3aA.........
  .A..........`)
hat("crookedhat", 1, 0, `
  ..3aA.............
  ...3aA............
  ....3aA...........
  .....3aaA.........
  ......3aaA........
  ......3aaaaA......
  ......cccccccC....
  ..33aaaaaaaaaaaaA.
  ...AAAAAAAAAAAAA..`)
wpn("ladle", `
  .5.
  .m.
  .m.
  .m.
  .@.
  5mM
  MMM`)
wpn("candle", `
  .g.
  .8.
  .e.
  .e.
  5@M`)
wpn("gem", `
  .8g.
  8ggG
  .gG.
  .@..`)
wpn("spyglass", `
  ....55m
  ...5mmM
  ..cmM..
  .ccM...
  .@.....`)
wpn("baton", `
  ...c
  ..w.
  .w..
  @...`)
wpn("wineglass", `
  oco
  .o.
  .@.`)
wpn("bell", `
  .w.
  6ccC
  cccC
  CCCC
  .@..`)
wpn("jar", `
  .mm.
  oggo
  ogGo
  .OO.
  .@..`)
wpn("scissors", `
  .5..5
  ..5m.
  ..mM.
  .k.k.
  .@...`)
wpn("broom", `
  ...w....
  ...w....
  ...w....
  ...w....
  ...w....
  ...@....
  ...w....
  ..cccC..
  .cCcCcC.`)
wpn("tome", `
  3eeeeE
  3eggeE
  3eeeeE
  .@EEE.`)
wpn("arrows", `
  o.o.o
  .w.w.
  .www.
  ..w..
  .@...`)
wpn("whip", `
  .......
  ..eE...
  .e..e..
  e....e.
  .....E.
  ...wE..
  ..w....
  .@.....`)
wpn("staffplain", `
  .ww.
  w..w
  ..w.
  ..w.
  ..w.
  ..w.
  ..w.
  ..w.
  ..@.
  ..W.
  ..W.`)
BACK.pack = [2, 10, `
  ..eeeeeE..
  .9eeeeeeE.
  .eWWWWWWE.
  .eeeeeeeE.
  .ee6eeeeE.
  .eeeeeeeE.
  .eeeeeeEE.
  ..EEEEEE..`]

const NPC_ART = {
  mumble: { m: nm({ s: "#e0a173", h: "#6a5040", a: "#7a5a3a", b: "#5a4a3a", c: "#e8a040", e: "#8a6a4a" }), torso: "coat", hat: "headscarf", beard: "full", face: "calm", wpn: "candle", back: "pack" },
  trader: { m: nm({ s: "#e0a173", h: "#5a4030", a: "#8a6a4a", b: "#5a4a3a", c: "#e0a040", e: "#9a7a5a" }), torso: "tunic", hair: "short", hat: "cowl", face: "calm", wpn: "coins", back: "pack" },
  teacher: { m: nm({ s: "#d8a070", h: "#e8e4e0", a: "#7ab05a", b: "#5a4a3a" }), torso: "gi", hair: "bald", beard: "wizard", face: "calm", wpn: "staffplain" },
  archmage: { m: nm({ s: "#f0c8a0", h: "#e8e4e0", a: "#5a6aa0", b: "#a08a5a", c: "#6a8aff", g: "#8ab8ff" }), torso: "robe", hair: "long", beard: "wizard", hat: "wizard", face: "calm", wpn: "staff" },
  nurse: { m: nm({ s: "#f0c8a0", h: "#8a5a3a", a: "#e8e0e0", b: "#a0a0b0", c: "#e8506a", g: "#e8506a" }), torso: "dress", hair: "bun", hat: "nursecap", wpn: "flask" },
  smith: { m: nm({ s: "#d0906a", h: "#4a3a30", a: "#6a5a50", b: "#5a4a40", c: "#e07a3a", e: "#6a4a3a" }), torso: "apron", hair: "bald", beard: "full", face: "calm", wpn: "hammer" },
  armorer: { m: nm({ s: "#e0a173", h: "#8a8a8a", a: "#7a8090", b: "#5a5050", m: "#9aa0aa", c: "#8a9ab0" }), torso: "armor", hat: "pothelm", beard: "stache", face: "calm", back: "kite" },
  altar: { m: nm({ s: "#d8b0a0", a: "#7a3a40", b: "#3a2a30", c: "#c84a5a", g: "#ffb060" }), torso: "robe", hat: "cowl", face: "grim", wpn: "candle" },
  pawn: { m: nm({ s: "#e8b890", h: "#6a6060", a: "#5a5060", b: "#8a7a5a", c: "#b0a060" }), torso: "coat", hair: "thin", hat: "tophat", face: "calm", wpn: "coins", extra: (c, L) => G(c, 12, 8, `
    .kk.
    k.ok
    .kk.
    ..k.`, L) },
  changer: { m: nm({ s: "#e0a173", h: "#5a4030", a: "#6a6a5a", b: "#5a4a3a", c: "#e8c840" }), torso: "coat", hair: "short", hat: "peakcap", face: "calm", wpn: "coins" },
  enchanter: { m: nm({ s: "#e8c0a0", h: "#4a3a5a", a: "#6a4a7a", b: "#4a3a4a", c: "#c86ae0", g: "#d88af0", e: "#5a3a5a" }), torso: "robe", hair: "long", face: "calm", wpn: "tome" },
  alchemist: { m: nm({ s: "#e8c0a0", h: "#c8c0b8", a: "#8a7a5a", b: "#5a4a40", c: "#5ad0a0", g: "#5ad0a0" }), torso: "apron", hair: "wild", hat: "goggles", wpn: "flask" },
  tailor: { m: nm({ s: "#e8c0a0", h: "#6a4a3a", a: "#a07a8a", b: "#5a4a4a", c: "#e07ab0" }), torso: "dress", hair: "bun", wpn: "scissors", extra: (c, L) => G(c, 9, 8, `
    kkkkkkk
    .o..o..`, L) },
  sage: { m: nm({ s: "#d8a880", h: "#e0dcd8", a: "#7a7a5a", b: "#5a5040", c: "#a0b06a" }), torso: "robe", hair: "long", beard: "wizard", hat: "cowl", face: "calm", wpn: "staffplain", hatM: { a: "#6a6a4a" } },
  monk: { m: nm({ s: "#d8a070", h: "#4a3a30", a: "#8a6a4a", b: "#5a4030", c: "#e8a25a" }), torso: "robe", hair: "bald", face: "calm", hat: "cowl", wpn: "bell" },
  fletcher: { m: nm({ s: "#e0a173", h: "#8a5a3a", a: "#6a7a4a", b: "#6a5040", c: "#6fcf5a", e: "#7a5a3a" }), torso: "apron", hair: "short", hat: "feathercap", wpn: "arrows" },
  beasts: { m: nm({ s: "#c88a60", h: "#3a3030", a: "#6a5a40", b: "#4a3a30", c: "#c8a060", e: "#8a8080" }), torso: "bare", hat: "pelt", beard: "goatee", face: "grim", wpn: "whip" },
  jeweler: { m: nm({ s: "#d8a070", h: "#3a3030", a: "#5a6a7a", b: "#a08a5a", c: "#6ae0e0", g: "#6ae0e0" }), torso: "coat", hair: "short", beard: "stache", hat: "loupe", wpn: "gem" },
  scout: { m: nm({ s: "#e0a173", h: "#5a4030", a: "#4a6a4a", b: "#4a4030", c: "#4a8a5a", e: "#4a5a3a" }), torso: "coat", hat: "hood", face: "calm", wpn: "spyglass", back: "cloak" },
  cook: { m: nm({ s: "#e8b890", h: "#5a4030", a: "#e8e0d8", b: "#8a7060", c: "#ff9a5a" }), torso: "apron", hair: "short", beard: "stache", hat: "chef", wpn: "ladle" },
  priest: { m: nm({ s: "#e8c0a0", h: "#a0a0a0", a: "#e8e0d0", b: "#b0a070", c: "#e8c860" }), torso: "robe", hair: "thin", hat: "mitre", face: "calm", wpn: "candle" },
  witch: { m: nm({ s: "#a8c890", h: "#8a8a8a", a: "#4a5a3a", b: "#3a3030", c: "#7ae05a", g: "#7ae05a" }), torso: "dress", hair: "long", hat: "crookedhat", face: "grim", wpn: "broom", hatM: { a: "#3a3438" } },
  bard: { m: nm({ s: "#f0c8a0", h: "#8a5a3a", a: "#a06070", b: "#6a5a4a", c: "#ff7ac0", e: "#8a5a5a" }), torso: "tunic", hair: "bob", hat: "bardcap", wpn: "lute" },
  librarian: { m: nm({ s: "#e8c0a0", h: "#8a7a6a", a: "#6a5a40", b: "#4a4030", c: "#a08060", e: "#7a4a3a" }), torso: "dress", hair: "bun", wpn: "book", extra: (c, L) => G(c, 9, 8, `
    kkkkkkk
    .o..o..`, L) },
  collector: { m: nm({ s: "#c8c0c0", h: "#3a3038", a: "#4a4a5a", b: "#3a3a40", c: "#7a7aaa", g: "#9ad07a" }), torso: "coat", hair: "thin", hat: "tophat", face: "grim", wpn: "jar" },
  drill: { m: nm({ s: "#e0a173", h: "#5a4a40", a: "#8a4a3a", b: "#4a4040", c: "#e0c060" }), torso: "tabard", hat: "peakcap", beard: "stache", face: "grim", wpn: "baton" },
  shrine: { m: nm({ s: "#f0c8a0", h: "#2a2a30", a: "#e8e0d8", b: "#c84a3a", c: "#6ac08a" }), torso: "dress", hair: "long", wpn: "bell" },
  tutor: { m: nm({ s: "#f0c8a0", h: "#c89a50", a: "#6a6aa0", b: "#5a4a3a", c: "#ffd84a" }), torso: "robe", hair: "short", hat: "wizard", wpn: "tome" },
  curio: { m: nm({ s: "#c8b0a0", a: "#5a4a6a", b: "#3a3040", c: "#b48aff", g: "#ffc860", e: "#4a3a50" }), torso: "robe", hat: "cowl", face: "glow", wpn: "lantern", back: "cloak" },
  elemental: { m: nm({ s: "#e8b890", h: "#c84a2a", a: "#8a4a3a", b: "#3a5a7a", c: "#ff7a3c", g: "#ffa060" }), torso: "robe", hair: "spiky", wpn: "fireball", noHand: true },
  vampire: { m: nm({ s: "#e0d8e0", h: "#2a2a30", a: "#3a3038", b: "#3a3038", c: "#c03a5a", e: "#7a2a3a" }), torso: "vamp", hair: "bald", hat: "vamphair", face: "fangs", back: "cape", wpn: "wineglass" },
}
TORSO.apron = `
  .A33aaaaAa..
  .A3eeeeeAa..
  .A3eeeeeAa..
  .SBeeceeBss.
  ..beeeeeB...
  ..beeeeeB...
  ..bB..bB....
  ..WW..WWW...`
for (const [id, o] of Object.entries(NPC_ART)) hero("npc_" + id, o)
