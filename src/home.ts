// Home page scene: a side-on, platformer-style landscape with a cross-section of the ground. Adventurers walk
// from the left edge along the grass into the dungeon door on the right. Drawn from scratch in the Kenney Tiny
// palette, with the sprites' dark outlines and flat, top-left-lit shading, then scaled up as hard pixels.
import { KPAL } from './kenneydata';

const P = KPAL;
const rnd = (x: number, y: number, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/** A pixel buffer with the two canvas calls the scene uses (opaque hex fills only). Drawing straight into memory and
 *  putting it once is many times faster than one canvas fillRect per pixel. */
class Pix {
  buf: Uint32Array; private col = 0; private cache = new Map<string, number>();
  constructor(public w: number, public h: number) { this.buf = new Uint32Array(w * h); }
  set fillStyle(hex: string) {
    let v = this.cache.get(hex);
    if (v === undefined) { const n = parseInt(hex.slice(1, 7), 16); v = (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0; this.cache.set(hex, v); }
    this.col = v;
  }
  fillRect(x: number, y: number, w: number, h: number) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(this.w, Math.round(x + w)), y1 = Math.min(this.h, Math.round(y + h));
    for (let yy = y0; yy < y1; yy++) this.buf.fill(this.col, yy * this.w + x0, yy * this.w + x1);
  }
}

/** One drawn object: pixels collected here, then flushed with a 1px outline around the whole shape, like a sprite. */
class Shape {
  px = new Map<number, string>();
  set(x: number, y: number, col: string) { this.px.set(Math.round(y) * 4096 + Math.round(x), col); }
  has(x: number, y: number) { return this.px.has(y * 4096 + x); }
  disc(cx: number, cy: number, r: number, col: (x: number, y: number) => string, sy = 1) {
    for (let y = Math.floor(-r / sy); y <= Math.ceil(r / sy); y++) for (let x = -Math.ceil(r); x <= Math.ceil(r); x++)
      if (x * x + (y * sy) ** 2 <= r * r + r * 0.6) this.set(cx + x, cy + y, col(Math.round(cx + x), Math.round(cy + y)));
  }
  flush(c: Pix, line: string | null = P.A, open = (_x: number, _y: number) => false) {
    const out = (x: number, y: number) => !this.px.has(y * 4096 + x) && !open(x, y);
    for (const [k, col] of this.px) {
      const y = Math.floor(k / 4096), x = k - y * 4096;
      c.fillStyle = line && (out(x + 1, y) || out(x - 1, y) || out(x, y + 1) || out(x, y - 1)) ? line : col; c.fillRect(x, y, 1, 1);
    }
  }
}

/** The dungeon's door, as in the site logo: a studded plank door with a barred window in a dressed-stone arch,
 *  a torch on the wall to its left. (cx, base) is the door's bottom centre. Ported from scripts/logo.py. */
function door(c: Pix, cx: number, base: number) {
  const ox = cx - 16, oy = base - 27, FLOOR = 27, L = 9, R = 22, top = 7, r = (R - L + 1) / 2, acy = top + r;
  const inside = (x: number, y: number, pad = 0) => !(x < L - pad || x > R + pad || y > FLOOR - 1) && (y >= acy || (x + 0.5 - 16) ** 2 + (y + 0.5 - acy) ** 2 <= (r + pad) ** 2);
  const g: Record<string, string> = {};
  const set = (x: number, y: number, ch: string) => { g[x + ',' + y] = ch; };
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (inside(x, y, 3) && !inside(x, y, 0)) {
      let ch = !inside(x, y, 2) ? 'A' : (y < acy && (x + y) % 5 === 0 ? 'W' : 'a');
      if (inside(x, y, 2)) { const ang = Math.atan2(y + 0.5 - acy, x + 0.5 - 16) * 180 / Math.PI; if (y < acy && Math.abs(((ang + 180) % 30) - 15) < 2) ch = 'B'; if (y >= acy && (y - Math.floor(acy)) % 5 === 0) ch = 'B'; }
      set(x, y, ch);
    }
    if (inside(x, y)) {
      const p = (x - L) % 4;
      let ch = p === 3 ? 'F' : p === 0 ? 'J' : (Math.floor((x - L) / 4) % 2 === 0 ? 'I' : 'H');
      if (!inside(x, y - 1) || !inside(x - 1, y) || !inside(x + 1, y)) ch = 'A';
      set(x, y, ch);
    }
  }
  for (const hy of [15, 22]) {
    for (let x = L; x < R - 3; x++) { set(x, hy, 'E'); set(x, hy + 1, 'G'); }
    set(R - 4, hy, 'G'); set(R - 4, hy + 1, 'E');
    for (let x = L + 1; x < R - 3; x += 3) set(x, hy, 'R');
    for (let x = L + 2; x < R - 4; x += 3) set(x, hy, 'a');
  }
  for (const [x, y] of [[19, 17], [20, 17], [18, 18], [21, 18], [18, 19], [21, 19], [19, 20], [20, 20]]) set(x, y, 'X');
  set(19, 18, 'Z'); set(20, 19, 'F');
  for (let y = 10; y < 13; y++) for (let x = 14; x < 19; x++) set(x, y, 'E');
  for (let x = 13; x < 20; x++) { set(x, 9, 'A'); set(x, 13, 'A'); }
  for (let y = 9; y < 14; y++) { set(13, y, 'A'); set(19, y, 'A'); }
  for (let y = 10; y < 13; y++) set(16, y, 'G');
  set(14, 10, 'R'); set(18, 10, 'R');
  Object.entries({ '15,3': 'A', '16,3': 'A', '15,4': 'W', '16,4': 'W', '15,5': 'a', '16,5': 'a', '14,4': 'A', '17,4': 'A', '14,5': 'A', '17,5': 'A' }).forEach(([k, v]) => { g[k] = v; });
  for (let x = L - 1; x < R + 2; x++) { set(x, FLOOR, 'a'); set(x, FLOOR + 1, 'B'); }
  set(L - 2, FLOOR, 'A'); set(R + 2, FLOOR, 'A'); set(L - 2, FLOOR + 1, 'A'); set(R + 2, FLOOR + 1, 'A');
  const tx = 2; // torch, a little further out than the logo's so it clears the frame
  for (let y = 12; y < 15; y++) { set(tx, y, 'F'); set(tx + 1, y, 'H'); }
  for (let x = tx - 1; x < tx + 3; x++) { set(x, 15, 'G'); set(x, 16, 'A'); }
  set(tx - 1, 14, 'G'); set(tx + 2, 14, 'G'); set(tx, 11, 'E'); set(tx + 1, 11, 'E');
  Object.entries({ '0,10': 'X', '1,10': 'X', '-1,9': 'M', '0,9': 'Z', '1,9': 'Z', '2,9': 'M', '0,8': 'Z', '1,8': 'K', '-1,8': 'X', '2,8': 'X', '0,7': 'X', '1,7': 'Z', '1,6': 'X', '0,6': 'M', '1,5': 'O' })
    .forEach(([k, v]) => { const [x, y] = k.split(',').map(Number); set(x + tx, y, v); });
  for (const [k, ch] of Object.entries(g)) { const [x, y] = k.split(',').map(Number); c.fillStyle = P[ch]; c.fillRect(ox + x, oy + y, 1, 1); }
}

export interface Scene { img: ImageData; w: number; h: number; scale: number; way: [number, number][]; ground: number; sky: number }

/** The scene: sky with long wispy clouds and pale far-off hills; brown peaks and one big mossy mountain; broadleaf
 *  trees and palms; boulders, bushes and flowers; a stone cliff with the dungeon door on the right; and a grass
 *  line over a cobbled cross-section of earth (the buttons sit in it). `ground` is the walking line. */
const sceneCache = new Map<string, Scene>();
/** The field is redrawn only when the window size changes (drawing it takes a noticeable moment on big screens). */
export function homeScene(vw: number, vh: number): Scene {
  const key = `${vw}x${vh}`;
  if (!sceneCache.has(key)) sceneCache.set(key, drawScene(vw, vh));
  return sceneCache.get(key)!;
}
function drawScene(vw: number, vh: number): Scene {
  const scale = Math.max(2, Math.round(Math.min(vh / 230, vw / 150)));
  const W = Math.ceil(vw / scale) + 1, H = Math.ceil(vh / scale) + 1;
  const ground = Math.round(H * 0.7), sky = Math.round(H * 0.42);
  const c = new Pix(W, H);
  const narrow = W < 200;

  // sky: flat bands, lighter toward the ground
  const SKY = ['#45aee8', '#52b7ec', '#60c0f0', '#6fc9f3', '#80d2f6'];
  for (let y = 0; y < ground; y++) { c.fillStyle = SKY[Math.min(4, Math.floor(y / ground * 5))]; c.fillRect(0, y, W, 1); }
  // long flat clouds: a puffy top over a long flat base, bright on top with a pale blue underside
  for (let i = 0; i < Math.round(W / 45); i++) {
    const len = 30 + Math.round(rnd(i, 1, 2) * 60), x = Math.round(rnd(i, 2, 2) * (W + 40)) - 30, y = 10 + Math.round(rnd(i, 3, 2) * ground * 0.5);
    const s = new Shape();
    for (let j = 0; j < 4; j++) { const px = x + len * (0.15 + rnd(i, j, 3) * 0.6), r = 3 + rnd(i, j, 4) * 4; s.disc(px, y - 1, r, (_X, Y) => Y > y + 1 ? '#b9e2f8' : Y < y - r + 2 ? P.K : P.W, 1.6); }
    for (let k = 0; k < len; k++) { s.set(x + k, y + 1, P.W); s.set(x + k, y + 2, '#b9e2f8'); if (k > 3 && k < len - 3) s.set(x + k, y, P.W); }
    s.flush(c, null);
  }
  // far away: pale blue silhouettes of peaks and treetops
  const FAR = '#5aa6dc', FAR2 = '#69b3e4';
  for (let x = 0; x < W; x++) {
    const m = ground - Math.round(26 + 16 * Math.abs(Math.sin(x / 31 + 1)) + 8 * Math.sin(x / 13));
    c.fillStyle = FAR2; c.fillRect(x, m, 1, ground - m);
  }
  for (let i = 0; i < Math.round(W / 30); i++) {
    const x = Math.round(rnd(i, 1, 4) * W), y = ground - 22 - Math.round(rnd(i, 2, 4) * 14), r = 5 + Math.round(rnd(i, 3, 4) * 5);
    c.fillStyle = FAR; c.fillRect(x - 1, y, 2, ground - y);
    for (let j = 0; j < 3; j++) { const ox = x + (j - 1) * r * 0.8, oy = y - (j === 1 ? r * 0.6 : 0); for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy * 1.6 <= r * r) c.fillRect(Math.round(ox + xx), Math.round(oy + yy), 1, 1); }
  }

  // mountains: brown peaks lit from the top left (a light west face, a shaded east face, streaks down the slopes)
  const mountain = (px: number, top: number, slope: number, moss: boolean, k: number) => {
    const s = new Shape(), hw = Math.ceil((ground - top) / slope), crown = moss ? 4 : 0;
    const ridge = (y: number) => px + Math.round(Math.sin(y / 6 + k) * 1.5);
    const height = (x: number) => { const u = Math.min(1, Math.max(0, Math.abs(x - px) - crown) / hw); return top + Math.round((ground - top) * (1 - (1 - u) ** (moss ? 1.7 : 1.1))); };
    // moss: clusters of leafy blobs strung down the slopes
    const patches: [number, number, number][] = [];
    if (moss) for (let i = 0; i < 11; i++) {
      const side = i % 2 ? 1 : -1, u = 0.15 + rnd(i, k, 11) * 0.6, x0 = px + side * Math.round(u * hw * 0.8), y0 = height(x0) + 3 + Math.round(rnd(i, k, 12) * 8);
      for (let j = 0; j < 4; j++) patches.push([x0 + side * j * 3 + Math.round(rnd(i, j, 13) * 2), y0 + j * 3, 2.5 + rnd(i, j, 14) * 2]);
    }
    for (let x = px - hw - crown - 3; x <= px + hw + crown + 3; x++) {
      const yt = height(x) + (Math.abs(x - px) > crown + 2 ? Math.round(rnd(x >> 2, k, 5) * 2) : 0);
      for (let y = yt; y <= ground + 1; y++) {
        const west = x < ridge(y), d = west ? ridge(y) - x : x - ridge(y);
        const streak = (Math.round(x * (west ? 1 : -1) * 0.5 + y * 0.6) + k * 3) % 13 === 0 && rnd(x >> 3, y >> 3, k) < 0.7;
        let col = west ? (y - yt < 2 ? P.C : streak ? P.H : P.I) : (y - yt < 2 && d < 3 ? P.H : streak ? P.k : P.F);
        if (!west && !streak && rnd(x >> 1, y >> 1, k) < 0.1) col = P.u;
        for (const [mx, my, r] of patches) {
          const dx = x - mx, dy = (y - my) * 1.3; if (dx * dx + dy * dy > r * r) continue;
          const t = (dx + dy) / r; col = west ? (t < -0.5 ? P.c : t < 0.5 ? P.b : P.d) : (t < -0.5 ? P.d : t < 0.5 ? P.g : P.w); if (dx * dx + dy * dy > (r - 1) ** 2 && t > 0) col = P.w; break;
        }
        s.set(x, y, col);
      }
    }
    s.flush(c, P.A, (_x, y) => y > ground + 1);
  };
  const nPeaks = Math.max(3, Math.round(W / 55));
  for (let i = 0; i < nPeaks; i++) {
    const px = Math.round((i + 0.25 + rnd(i, 1, 6) * 0.5) * W / nPeaks), h = 30 + Math.round(rnd(i, 2, 6) * 24);
    mountain(px, ground - h, 1.3 + rnd(i, 3, 6) * 0.5, false, i);
  }
  const bigX = Math.round(W * (narrow ? 0.45 : 0.56)), bigTop = Math.max(Math.round(sky * 0.7), ground - 110);
  mountain(bigX, bigTop, 0.8, true, 7);

  // the dungeon: a cliff of mossy grey boulders on the right, the door at its foot
  const cliffW = Math.max(46, Math.round(W * 0.17)), cliffX = W - cliffW, cliffH = Math.max(46, Math.round((ground - sky) * 0.75));
  const cliffTop = (x: number) => ground - Math.round(cliffH * Math.min(1, Math.max(0, (x - cliffX + 8) / 16)) ** 0.6) + Math.round(2 * Math.sin(x / 5));
  {
    const s = new Shape();
    for (let x = cliffX - 8; x < W + 2; x++) for (let y = cliffTop(x); y <= ground + 1; y++) {
      const d = y - cliffTop(x);
      if (d < 3) { s.set(x, y, d < 2 && (x >> 2) % 3 ? P.b : P.d); continue; }
      const gx = Math.floor(x / 11), gy = Math.floor(y / 8); let d1 = 1e9, d2 = 1e9, sx = 0, sy = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = (gx + i) * 11 + 2 + rnd(gx + i, gy + j, 81) * 7, cy = (gy + j) * 8 + 2 + rnd(gx + i, gy + j, 82) * 4, dd = (x - cx) ** 2 + ((y - cy) * 1.3) ** 2;
        if (dd < d1) { d2 = d1; d1 = dd; sx = cx; sy = cy; } else if (dd < d2) d2 = dd;
      }
      const lx = x - sx, ly = y - sy;
      s.set(x, y, Math.sqrt(d2) - Math.sqrt(d1) < 1.1 ? P.G : lx + ly < -5 ? P.D : lx + ly > 5 ? P.R : P.B);
    }
    s.flush(c, P.A, (x, y) => y > ground + 1 || x >= W);
  }
  const doorX = cliffX + Math.round(cliffW * 0.45);
  door(c, doorX, ground + 1);

  // trees: broadleaf (a trunk under a cluster of leafy clumps) and palms (a curved trunk under drooping fronds)
  const canopy = (s: Shape, clumps: [number, number, number][]) => {
    for (const [cx, cy, r] of clumps) s.disc(cx, cy, r, (x, y) => {
      let best = clumps[0], bd = 1e9; for (const cl of clumps) { const dd = (x - cl[0]) ** 2 + (y - cl[1]) ** 2 - cl[2] * cl[2]; if (dd < bd) { bd = dd; best = cl; } }
      const t = (x - best[0] + (y - best[1]) * 1.2) / best[2];
      return t < -0.75 ? P.c : t < -0.1 ? P.b : t < 0.6 ? P.d : P.g;
    }, 1.15);
  };
  const broadleaf = (x: number, h: number, r: number, k: number) => {
    const s = new Shape(), top = ground - h;
    for (let y = top; y <= ground; y++) { const w = y > ground - 3 ? 3 : 2; for (let i = -w; i <= w - 1; i++) s.set(x + i, y, i < 0 ? P.H : P.F); }
    s.set(x - 3, top + 6, P.F); s.set(x - 4, top + 5, P.F); s.set(x + 3, top + 8, P.F); s.set(x + 4, top + 7, P.F);
    const clumps: [number, number, number][] = [];
    for (let j = 0; j < 6; j++) clumps.push([x + Math.round((rnd(j, k, 31) - 0.5) * r * 2.2), top - Math.round(rnd(j, k, 32) * r * 0.9), Math.round(r * (0.5 + rnd(j, k, 33) * 0.3))]);
    clumps.push([x, top - Math.round(r * 0.9), Math.round(r * 0.6)]);
    canopy(s, clumps);
    s.flush(c, P.A, (_x, y) => y > ground);
  };
  const palm = (x: number, h: number, lean: number) => {
    const s = new Shape(); let tx = x, ty = ground - h;
    for (let y = ground; y >= ground - h; y--) { const f = (ground - y) / h, cx = x + Math.round(lean * f * f); for (let i = -1; i <= 2; i++) s.set(cx + i, y, (y >> 1) % 3 === 0 ? P.H : i < 0 ? P.C : P.I); tx = cx; ty = y; }
    for (let a = 0; a < 7; a++) {
      const ang = Math.PI * (0.92 + a * 0.19) + (rnd(a, x, 41) - 0.5) * 0.2, L = 17 + Math.round(rnd(a, x, 42) * 6);
      for (let t = 0; t <= 1; t += 0.04) {
        const fx = tx + Math.cos(ang) * L * t, fy = ty - 1 + Math.sin(ang) * L * t * 0.6 + 9 * t * t;
        s.set(fx, fy, P.b); s.set(fx, fy + 1, P.d);
        if (t > 0.2 && Math.round(t * 25) % 3 === 0) { s.set(fx, fy + 2, P.g); s.set(fx + (Math.cos(ang) > 0 ? 1 : -1), fy + 3, P.g); }
      }
    }
    s.disc(tx, ty, 1.5, () => P.F);
    s.flush(c, P.A, (_x, y) => y > ground);
  };
  // boulders: grey, cracked, a moss cap on top
  const boulder = (x: number, w: number, h: number, k: number) => {
    const s = new Shape();
    for (let i = -w; i <= w; i++) {
      const top = ground - Math.round(h * Math.sqrt(Math.max(0, 1 - (i / (w + 0.5)) ** 2)) * (1 - 0.15 * Math.sin(i / 3 + k)));
      for (let y = top; y <= ground; y++) {
        const t = i / w - (ground - y) / h * 0.4;
        let col = t < -0.45 ? P.D : t < 0.35 ? P.B : P.R;
        if (y - top < 1 && i < w * 0.2) col = P['3'];
        if (y - top < 3 && rnd(i >> 1, k, 51) < 0.55) col = y - top < 1 ? P.c : P.b;
        s.set(x + i, y, col);
      }
    }
    for (let j = 0; j < 2; j++) { let cx = x + Math.round((rnd(j, k, 52) - 0.5) * w), cy = ground - h + 4; while (cy < ground - 1) { s.set(cx, cy, P.G); cy++; if (rnd(cx, cy, 53) < 0.35) cx += rnd(cy, k, 54) < 0.5 ? -1 : 1; } }
    s.flush(c, P.A, (_x, y) => y > ground);
  };
  // bushes along the foot of everything, some in flower
  const bush = (x: number, w: number, k: number, flowers: string | null) => {
    const s = new Shape(), clumps: [number, number, number][] = [];
    for (let j = 0; j < Math.max(2, Math.round(w / 5)); j++) clumps.push([x - w / 2 + (j + 0.5) * w / Math.max(2, Math.round(w / 5)), ground - 4 - Math.round(rnd(j, k, 61) * 6), 4 + Math.round(rnd(j, k, 62) * 3)]);
    canopy(s, clumps);
    for (let y = ground - 2; y <= ground; y++) for (let i = Math.round(-w / 2); i <= w / 2; i++) s.set(x + i, y, P.g);
    if (flowers) for (let j = 0; j < w / 3; j++) { const fx = x + Math.round((rnd(j, k, 63) - 0.5) * w * 0.9), fy = ground - 3 - Math.round(rnd(j, k, 64) * 7); if (s.has(fx, fy)) { s.set(fx, fy, flowers); s.set(fx + 1, fy, flowers); s.set(fx, fy - 1, P.K); } }
    s.flush(c, P.A, (_x, y) => y > ground);
  };
  const log = (x: number, w: number) => {
    const s = new Shape();
    for (let y = ground - 5; y <= ground; y++) for (let i = 0; i < w; i++) s.set(x + i, y, y === ground - 4 ? P.I : (i + y * 3) % 7 === 0 ? P.F : P.H);
    for (let y = -2; y <= 2; y++) for (let i = -2; i <= 2; i++) if (i * i + y * y <= 5) s.set(x + w + i - 1, ground - 2 + y, i * i + y * y <= 1 ? P.N : P.C);
    s.flush(c, P.A, (_x, y) => y > ground);
  };

  // back trees and the big boulders first, then the shrubs in front
  const cliffEdge = cliffX - 10;
  const trees: [string, number][] = narrow ? [['palm', 0.06], ['leaf', 0.22]] : [['palm', 0.04], ['leaf', 0.17], ['palm', 0.43], ['leaf', 0.74]];
  for (const [kind, f] of trees) { const x = Math.round(W * f); if (x > cliffEdge - 8) continue; kind === 'palm' ? palm(x, 50 + Math.round(rnd(x, 1, 7) * 12), x % 2 ? 6 : -6) : broadleaf(x, 30 + Math.round(rnd(x, 1, 8) * 8), 15, x); }
  const hedge = (x0: number, x1: number, k: number, gap = 0) => { for (let x = x0; x < x1; x += 14 + gap + Math.round(rnd(x, k, 71) * 8)) bush(x, 12 + Math.round(rnd(x, k, 72) * 10), x + k, rnd(x, k, 73) < 0.3 ? (rnd(x, k, 74) < 0.5 ? P.O : P.S) : null); };
  hedge(-4, cliffEdge, 1);
  hedge(6, cliffEdge - 10, 2, 22);
  boulder(Math.round(W * (narrow ? 0.62 : 0.31)), narrow ? 12 : 17, narrow ? 18 : 26, 1);
  boulder(Math.round(W * (narrow ? 0.5 : 0.25)), 9, 12, 2);
  if (!narrow) { boulder(Math.round(W * 0.7), 10, 13, 3); log(Math.round(W * 0.6), 16); }
  for (const f of narrow ? [0.38] : [0.2, 0.37, 0.64, 0.78]) if (W * f < cliffEdge - 10) bush(Math.round(W * f), 10, Math.round(f * 100), rnd(f * 100, 1, 75) < 0.5 ? P.O : P.S);

  // the ground: a grass line to walk on, then a cobbled cross-section of earth
  for (let x = 0; x < W; x++) {
    c.fillStyle = P.c; c.fillRect(x, ground, 1, 1);
    c.fillStyle = P.b; c.fillRect(x, ground + 1, 1, 3);
    c.fillStyle = P.d; c.fillRect(x, ground + 4, 1, 1);
    c.fillStyle = (x % 5 === 0 || rnd(x, 1, 91) < 0.2) ? P.d : P.b; c.fillRect(x, ground + 5, 1, 1);
    if (rnd(x, 2, 91) < 0.3) { c.fillStyle = rnd(x, 3, 91) < 0.5 ? P.b : P.c; c.fillRect(x, ground - 1, 1, 1); }
  }
  // under the grass: one course of rounded cobbles, then deep earth with a few flat stones
  const soil = ground + 6;
  c.fillStyle = P.A; c.fillRect(0, soil, W, 1);
  c.fillStyle = P.k; c.fillRect(0, soil + 1, W, 9);
  for (let x = -3; x < W;) {
    const w = 8 + Math.round(rnd(x, 1, 92) * 7), h = 6 + Math.round(rnd(x, 2, 92) * 2), y0 = soil + 1 + Math.round(rnd(x, 3, 92));
    for (let y = y0; y < y0 + h; y++) for (let i = 0; i < w - 1; i++) {
      const corner = (i === 0 || i === w - 2) && (y === y0 || y === y0 + h - 1); if (corner) continue;
      c.fillStyle = y === y0 || i === 0 ? P.I : y === y0 + h - 1 || i === w - 2 ? P.u : P.H; c.fillRect(x + i, y, 1, 1);
    }
    x += w;
  }
  for (let y = soil + 10; y < H; y++) for (let x = 0; x < W; x++) { c.fillStyle = rnd(x >> 1, y >> 1, 94) < 0.07 ? P.F : y < soil + 11 ? P.F : P.u; c.fillRect(x, y, 1, 1); }
  for (let i = 0; i < W * (H - soil) / 1800; i++) {
    const x = Math.floor(rnd(i, 1, 95) * W), y = soil + 16 + Math.floor(rnd(i, 2, 95) * Math.max(1, H - soil - 20)), w = 3 + Math.round(rnd(i, 3, 95) * 3);
    const s = new Shape(); s.disc(x, y, w, () => P.B, 1.5); s.flush(c);
  }

  const way: [number, number][] = [[-10, ground], [doorX, ground]];
  return { img: new ImageData(new Uint8ClampedArray(c.buf.buffer as ArrayBuffer), W, H), w: W, h: H, scale, way, ground, sky };
}

/** Keep a few adventurers (2-3 on screen) walking the path into the dungeon until the scene leaves the page. */
export function startWalkers(layer: HTMLElement, sc: Scene, sprite: () => string) {
  const WAY = sc.way;
  const lens = WAY.slice(1).map((p, i) => Math.hypot(p[0] - WAY[i][0], p[1] - WAY[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const at = (d: number): [number, number] => {
    for (let i = 0; i < lens.length; i++) { if (d <= lens[i]) { const a = WAY[i], b = WAY[i + 1], f = d / lens[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } d -= lens[i]; }
    return WAY[WAY.length - 1];
  };
  const SPEED = 14; // art px per second
  const gap = () => (total / SPEED / 2.5) * (0.75 + Math.random() * 0.5); // ~2.5 on the path at once
  type Walker = { el: HTMLImageElement; d: number; t?: string; z?: string; o?: string };
  const walkers: Walker[] = [];
  const add = (d: number) => {
    const el = document.createElement('img'); el.className = 'walker'; el.src = sprite(); el.alt = '';
    el.style.width = el.style.height = `${16 * sc.scale}px`; // one tile, the same pixel size as the scene
    layer.appendChild(el); walkers.push({ el, d });
  };
  add(total * 0.15); add(total * 0.55); // start with two already walking
  let last = performance.now(), wait = gap() * 0.5;
  const frame = (now: number) => {
    if (!layer.isConnected) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now; wait -= dt;
    if (wait <= 0) { wait = gap(); add(0); }
    for (let i = walkers.length - 1; i >= 0; i--) {
      const w = walkers[i]; w.d += SPEED * dt;
      if (w.d >= total) { w.el.remove(); walkers.splice(i, 1); continue; }
      const [x, y] = at(w.d), left = total - w.d, bob = Math.floor(w.d / 4) % 2;
      // write only what changed: each style write costs a style recalc
      const t = `translate(${Math.round(x * sc.scale)}px, ${Math.round((y - bob) * sc.scale)}px) translate(-50%, -88%)`, z = String(Math.round(y)), o = left < 14 ? (Math.max(0, left / 14)).toFixed(2) : '1';
      if (t !== w.t) w.el.style.transform = w.t = t;
      if (z !== w.z) w.el.style.zIndex = w.z = z;
      if (o !== w.o) w.el.style.opacity = w.o = o;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
