// Home page scene: a side-on landscape. Adventurers walk out of the forest, along a path past a lake, into the dungeon.
// Drawn in the Tiny Dungeon palette and outline style.
import { KPAL, KTILES } from './kenneydata';

const T = 16;
const GRASS = ['#3f7a3a', '#4f9444', '#68b04f', '#2f5f33'];
const rnd = (x: number, y: number, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function px(c: CanvasRenderingContext2D, x: number, y: number, col: string) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
function tile(c: CanvasRenderingContext2D, t: number, ox: number, oy: number) {
  const s = KTILES[t];
  for (let i = 0; i < 256; i++) { const ch = s[i]; if (ch !== '.') px(c, ox + (i % 16), oy + Math.floor(i / 16), KPAL[ch]); }
}
function grass(c: CanvasRenderingContext2D, tx: number, ty: number) {
  const ox = tx * T, oy = ty * T;
  c.fillStyle = GRASS[1]; c.fillRect(ox, oy, T, T);
  for (let i = 0; i < 7; i++) {
    const x = ox + Math.floor(rnd(tx, ty, i) * 15), y = oy + 1 + Math.floor(rnd(tx, ty, i + 9) * 14);
    px(c, x, y, GRASS[2]); px(c, x + 1, y - 1, GRASS[2]); px(c, x, y + 1, GRASS[0]);
  }
  if (rnd(tx, ty, 50) < 0.18) { const x = ox + 3 + Math.floor(rnd(tx, ty, 51) * 10), y = oy + 3 + Math.floor(rnd(tx, ty, 52) * 10), f = rnd(tx, ty, 53) < 0.5 ? KPAL.Z : KPAL.O; px(c, x, y, f); px(c, x, y + 1, GRASS[3]); }
}
function tree(c: CanvasRenderingContext2D, ox: number, oy: number, depth = 2) {
  const rows = ['.....AAAAAA.....', '...AAccccccAA...', '..AcccbbccccA...', '.AccbbbccccccA..', '.AcbbccccccacA..', 'AccccccccaccccA.', 'AcccccccacccccA.', 'AccccaccccccdcA.', '.AccccccccdddA..', '.AAccccdddddAA..', '...AAAAdHHAAA...', '......AHHA......', '......AHHA......', '.....AAHIAA.....'];
  const dark = depth === 0 ? 0.55 : depth === 1 ? 0.78 : 1, sh = (h: string) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * dark).toString(16).padStart(2, '0')).join('');
  const map: Record<string, string> = { A: KPAL.A, b: sh('#8fd06a'), c: sh(GRASS[2]), a: sh(GRASS[1]), d: sh(GRASS[0]), H: sh(KPAL.F), I: sh(KPAL.H) };
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') px(c, ox + x, oy + y, map[ch]); }));
}

export interface Scene { url: string; w: number; h: number; scale: number; way: [number, number][]; ground: number; sky: number }

/** A side-on landscape: sky over a forest on the left, a grass field with a winding path past a lake, a rocky
 *  hill with the dungeon's mouth on the right, and the earth below (the buttons sit in it). Art pixels, scaled up. */
export function homeScene(vw: number, vh: number): Scene {
  const scale = Math.max(2, Math.round(Math.min(vh / 230, vw / 150)));
  const W = Math.ceil(vw / scale) + 1, H = Math.ceil(vh / scale) + 1;
  const horizon = Math.round(H * 0.46), ground = Math.round(H * 0.7); // sky | field | earth
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  // sky: flat bands, lighter toward the horizon, with a few blocky clouds
  const SKY = ['#4a90e2', '#55a0ea', '#62acef', '#70b8f3'];
  for (let y = 0; y < horizon; y++) { c.fillStyle = SKY[Math.min(3, Math.floor(y / horizon * 4))]; c.fillRect(0, y, W, 1); }
  const cloud = (cx: number, cy: number, w: number) => {
    c.fillStyle = '#e4edf9';
    c.fillRect(cx, cy, w, 4); c.fillRect(cx + 3, cy - 3, w - 8, 3); c.fillRect(cx + 6, cy - 5, Math.max(4, w / 3), 2);
    c.fillStyle = '#c0cbdc'; c.fillRect(cx + 1, cy + 3, w - 2, 1);
  };
  for (let i = 0; i < Math.max(2, Math.round(W / 70)); i++) cloud(Math.round((i + rnd(i, 1, 3) * 0.6) * W / Math.max(2, Math.round(W / 70))), Math.round(8 + rnd(i, 2, 3) * horizon * 0.25), 18 + Math.round(rnd(i, 3, 3) * 14));
  // far hills on the horizon
  for (let x = 0; x < W; x++) { const h = Math.round(6 + 4 * Math.sin(x / 23) + 3 * Math.sin(x / 9 + 1)); c.fillStyle = '#2f7a4a'; c.fillRect(x, horizon - h, 1, h); }
  // the field
  for (let y = horizon; y < ground; y++) for (let x = 0; x < W; x++) px(c, x, y, rnd(x, y, 1) < 0.06 ? GRASS[2] : rnd(x, y, 2) < 0.05 ? GRASS[0] : GRASS[1]);
  for (let i = 0; i < W * 0.12; i++) { const x = Math.floor(rnd(i, 7, 5) * W), y = horizon + 2 + Math.floor(rnd(i, 8, 5) * (ground - horizon - 4)); px(c, x, y, rnd(i, 9, 5) < 0.5 ? KPAL.Z : KPAL.O); px(c, x, y + 1, GRASS[3]); }
  // the dungeon: a rocky hill on the right with a dark mouth at the field's top edge
  const hillW = Math.max(46, Math.round(W * 0.22)), hx = W - hillW + 6, mouthX = hx + Math.round(hillW * 0.42), mouthY = horizon + 6;
  for (let x = hx - 8; x < W; x++) {
    const t = (x - hx + 8) / (hillW + 2), top = Math.round(horizon - 34 * Math.sin(Math.min(1, t * 1.6) * Math.PI / 2) + 3 * Math.sin(x / 3));
    for (let y = top; y < horizon + 10; y++) {
      const edge = y === top || x === hx - 8;
      px(c, x, y, edge ? KPAL.A : rnd(x, y, 11) < 0.12 ? KPAL.G : (y - top) < 3 ? KPAL.D : rnd(x >> 2, y >> 2, 12) < 0.3 ? KPAL.R : KPAL.B);
    }
  }
  for (let y = -16; y <= 0; y++) for (let x = -10; x <= 10; x++) { // the arch
    const r = (x * x) / 100 + (y * y) / 256; if (r > 1.18) continue;
    px(c, mouthX + x, mouthY + y, r > 0.92 ? KPAL.A : r > 0.78 ? KPAL.G : y > -4 ? '#14101a' : '#1c1826');
  }
  // the forest on the left: rows of trees, back rows higher and darker
  const forestW = Math.max(40, Math.round(W * 0.3));
  for (let row = 0; row < 3; row++) for (let x = -6 + row * 5; x < forestW - row * 6; x += 11 + Math.floor(rnd(x, row, 21) * 4)) {
    const tx = x + Math.floor(rnd(x, row, 22) * 4), ty = horizon - 22 + row * 7 + Math.floor(rnd(x, row, 23) * 3);
    tree(c, tx, ty, row);
  }
  // the path: out of the forest, dipping past the lake, back up into the dungeon's mouth
  const way: [number, number][] = [];
  const x0 = Math.round(forestW * 0.55), y0 = horizon + 9, low = Math.round(horizon + (ground - horizon) * 0.62);
  const lakeX = Math.round(x0 + (mouthX - x0) * 0.5), lakeY = Math.round(horizon + (ground - horizon) * 0.36);
  const pts: [number, number][] = [[x0 - 30, y0 - 2], [x0, y0], [x0 + (lakeX - x0) * 0.35, low], [lakeX, low + 4], [lakeX + (mouthX - lakeX) * 0.6, low - 2], [mouthX - 6, mouthY + 6], [mouthX, mouthY - 1]];
  for (let i = 0; i < pts.length - 1; i++) { // smooth: sample a curve through the points
    const [a, b] = [pts[i], pts[i + 1]];
    for (let k = 0; k < 8; k++) { const f = k / 8, e = f * f * (3 - 2 * f); way.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * e]); }
  }
  way.push(pts[pts.length - 1]);
  // the lake, above the dip in the path
  const lw = Math.max(22, Math.round(W * 0.11)), lh = Math.max(7, Math.round(lw * 0.3));
  for (let y = -lh; y <= lh; y++) for (let x = -lw; x <= lw; x++) {
    const r = (x * x) / (lw * lw) + (y * y) / (lh * lh); if (r > 1) continue;
    px(c, lakeX + x, lakeY + y, r > 0.86 ? KPAL.A : r > 0.72 ? '#25956a' : (y + lh) < 3 && r < 0.6 ? '#75e3ff' : rnd(x, y, 31) < 0.05 ? '#e4edf9' : '#0099db');
  }
  for (let i = 0; i < way.length - 1; i++) {
    const [ax, ay] = way[i], [bx, by] = way[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n);
      if (y < horizon + 1) continue;
      c.fillStyle = '#a0603e'; c.fillRect(x - 4, y - 1, 9, 4);
      c.fillStyle = '#e19a65'; c.fillRect(x - 3, y - 1, 7, 3);
    }
  }
  for (let i = 0; i < way.length; i += 3) { const [x, y] = way[i]; if (y > horizon + 1) px(c, Math.round(x) + (i % 2 ? 1 : -2), Math.round(y), '#c0784a'); }
  // the earth below: a grass lip, then soil with stones and roots
  for (let x = 0; x < W; x++) { const lip = 2 + Math.round(rnd(x, 0, 41) * 2); c.fillStyle = GRASS[3]; c.fillRect(x, ground, 1, lip); }
  for (let y = ground + 3; y < H; y++) for (let x = 0; x < W; x++) {
    const r = rnd(x >> 1, y >> 1, 42);
    px(c, x, y, r < 0.05 ? '#763b36' : r > 0.97 ? '#cf8254' : y - ground < 6 ? '#8f4a36' : '#a85a3c');
  }
  for (let i = 0; i < W * H / 2600; i++) { // stones
    const x = Math.floor(rnd(i, 1, 43) * W), y = ground + 8 + Math.floor(rnd(i, 2, 43) * (H - ground - 10));
    c.fillStyle = KPAL.A; c.fillRect(x - 1, y - 1, 5, 4); c.fillStyle = KPAL.B; c.fillRect(x, y, 3, 2); px(c, x, y, KPAL.D);
  }
  return { url: cv.toDataURL(), w: W, h: H, scale, way, ground, sky: horizon };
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
  const SPEED = 18; // art px per second
  const gap = () => (total / SPEED / 2.5) * (0.75 + Math.random() * 0.5); // ~2.5 on the path at once
  type Walker = { el: HTMLImageElement; d: number };
  const walkers: Walker[] = [];
  const add = (d: number) => {
    const el = document.createElement('img'); el.className = 'walker'; el.src = sprite(); el.alt = '';
    el.style.width = el.style.height = `${24 * sc.scale}px`;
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
      w.el.style.transform = `translate(${Math.round(x * sc.scale)}px, ${Math.round((y - bob) * sc.scale)}px) translate(-50%, -88%)`;
      w.el.style.zIndex = String(Math.round(y));
      w.el.style.opacity = left < 14 ? String(Math.max(0, left / 14)) : '1';
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
