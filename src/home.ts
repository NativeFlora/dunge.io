// Home page scene: a full-screen green field with a sandy path to the dungeon's door, and adventurers walking in.
// Built from the Tiny Dungeon tiles (walls, door, banners, sand) plus grass and trees drawn in the same style.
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
function tree(c: CanvasRenderingContext2D, ox: number, oy: number) {
  const rows = ['.....AAAAAA.....', '...AAccccccAA...', '..AcccbbccccA...', '.AccbbbccccccA..', '.AcbbccccccacA..', 'AccccccccaccccA.', 'AcccccccacccccA.', 'AccccaccccccdcA.', '.AccccccccdddA..', '.AAccccdddddAA..', '...AAAAdHHAAA...', '......AHHA......', '......AHHA......', '.....AAHIAA.....'];
  const map: Record<string, string> = { A: KPAL.A, b: '#8fd06a', c: GRASS[2], a: GRASS[1], d: GRASS[0], H: KPAL.F, I: KPAL.H };
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') px(c, ox + x, oy + y, map[ch]); }));
}

export interface Scene { url: string; w: number; h: number; scale: number; way: [number, number][] }

/** Lay out a scene that fills a viewport of vw x vh CSS pixels. */
export function homeScene(vw: number, vh: number): Scene {
  const scale = Math.max(2, Math.round(Math.min(vh / (15 * T), vw / (8 * T))));
  const W = Math.ceil(vw / (T * scale)) + 1, H = Math.ceil(vh / (T * scale)) + 1;
  const vis = Math.floor(vh / (T * scale)); // rows fully on screen
  const cx = Math.floor((vw / (T * scale)) / 2), doorY = 3, pathY = 4, colX = Math.max(1, Math.floor(vw / (T * scale) * 0.14)), startY = Math.max(pathY + 2, vis - 2);
  // the path: in from the left low down, up the left side, along under the keep, into the door
  const path = new Set<string>();
  for (let x = 0; x <= colX; x++) path.add(`${x},${startY}`);
  for (let y = pathY; y <= startY; y++) path.add(`${colX},${y}`);
  for (let x = colX; x <= cx; x++) path.add(`${x},${pathY}`);
  const way: [number, number][] = [[-12, startY * T + 8], [colX * T + 8, startY * T + 8], [colX * T + 8, pathY * T + 8], [cx * T + 8, pathY * T + 8], [cx * T + 8, doorY * T + 12]];

  const cv = document.createElement('canvas'); cv.width = W * T; cv.height = H * T;
  const c = cv.getContext('2d')!;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (path.has(`${x},${y}`)) tile(c, rnd(x, y, 7) < 0.3 ? 49 : 48, x * T, y * T); else grass(c, x, y);
  }
  // the keep: walls, banners and barred windows, a dark door over the path's end
  const kl = cx - 5, kr = cx + 5;
  for (let x = kl; x <= kr; x++) {
    tile(c, 40, x * T, 0); tile(c, 40, x * T, T);
    tile(c, x === cx - 3 || x === cx + 3 ? 29 : x === cx - 1 || x === cx + 1 ? 28 : 40, x * T, 2 * T);
    tile(c, x === cx ? 10 : 40, x * T, doorY * T);
  }
  // trees, kept off the path, the keep and the middle where the title sits
  for (let y = 0; y < vis; y++) for (let x = 0; x < W; x++) {
    const near = path.has(`${x},${y}`) || path.has(`${x},${y + 1}`) || path.has(`${x - 1},${y}`) || path.has(`${x + 1},${y}`);
    const keep = x >= kl - 1 && x <= kr + 1 && y <= doorY + 1;
    const mid = x > W * 0.2 && x < W * 0.8 && y > doorY + 1;
    if (!near && !keep && !mid && rnd(x, y, 99) < 0.18) tree(c, x * T, y * T - 3);
  }
  return { url: cv.toDataURL(), w: W * T, h: H * T, scale, way };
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
