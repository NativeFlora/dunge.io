// Home page scene: a green field, a sandy path and the dungeon's door, with adventurers walking in.
// Built from the Tiny Dungeon tiles (walls, door, banners, sand) plus grass and trees drawn in the same style.
import { KPAL, KTILES } from './kenneydata';

const T = 16, W = 20, H = 9; // scene size in tiles (320 x 144 px)
export const SCENE_W = W * T, SCENE_H = H * T;

/** Path cells, in walking order, ending under the door. */
const PATH: [number, number][] = [];
{
  for (let x = 0; x <= 5; x++) PATH.push([x, 7]);
  for (let y = 6; y >= 4; y--) PATH.push([5, y]);
  for (let x = 6; x <= 14; x++) PATH.push([x, 4]);
  PATH.push([14, 3]);
}
const DOOR: [number, number] = [14, 2];
/** Waypoints (px) the walkers follow: in from the left edge, along the path, into the door. */
const WAY: [number, number][] = [[-12, 7 * T + 8], [5 * T + 8, 7 * T + 8], [5 * T + 8, 4 * T + 8], [14 * T + 8, 4 * T + 8], [14 * T + 8, 2 * T + 12]];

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
  for (let i = 0; i < 7; i++) { // tufts
    const x = ox + Math.floor(rnd(tx, ty, i) * 15), y = oy + 1 + Math.floor(rnd(tx, ty, i + 9) * 14);
    px(c, x, y, GRASS[2]); px(c, x + 1, y - 1, GRASS[2]); px(c, x, y + 1, GRASS[0]);
  }
  if (rnd(tx, ty, 50) < 0.18) { const x = ox + 3 + Math.floor(rnd(tx, ty, 51) * 10), y = oy + 3 + Math.floor(rnd(tx, ty, 52) * 10), f = rnd(tx, ty, 53) < 0.5 ? KPAL.Z : KPAL.O; px(c, x, y, f); px(c, x, y + 1, GRASS[3]); }
}
function tree(c: CanvasRenderingContext2D, ox: number, oy: number) {
  const rows = ['.....AAAAAA.....', '...AAccccccAA...', '..AcccbbccccA...', '.AccbbbccccccA..', '.AcbbccccccacA..', 'AccccccccaccccA.', 'AcccccccacccccA.', 'AccccaccccccdcA.', '.AccccccccdddA..', '.AAccccdddddAA..', '...AAAAdHHAAA...', '......AHHA......', '......AHHA......', '.....AAHIAA.....', '................', '................'];
  const map: Record<string, string> = { A: KPAL.A, b: '#8fd06a', c: GRASS[2], a: GRASS[1], d: GRASS[0], H: KPAL.F, I: KPAL.H };
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') px(c, ox + x, oy + y, map[ch]); }));
}

let bgCache = '';
export function homeBg(): string {
  if (bgCache) return bgCache;
  const cv = document.createElement('canvas'); cv.width = SCENE_W; cv.height = SCENE_H;
  const c = cv.getContext('2d')!;
  const onPath = new Set(PATH.map(([x, y]) => `${x},${y}`));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (onPath.has(`${x},${y}`)) tile(c, rnd(x, y, 7) < 0.3 ? 49 : 48, x * T, y * T); else grass(c, x, y);
  }
  // the dungeon: a stone keep across the top right, a dark arch over the path's end
  for (let x = 10; x <= 18; x++) {
    tile(c, 40, x * T, 0);
    tile(c, x === 11 || x === 17 ? 29 : x === 12 || x === 16 ? 28 : 40, x * T, 1 * T);
    tile(c, x === DOOR[0] ? 10 : 40, x * T, 2 * T);
  }
  // battlements
  c.fillStyle = GRASS[1];
  for (let x = 10 * T; x < 19 * T; x += 8) c.fillRect(x + 4, 0, 4, 3);
  // trees and bushes off the path
  [[1, 1], [3, 0], [7, 0], [0, 4], [2, 3], [8, 6], [11, 6], [15, 6], [18, 5], [17, 7], [12, 8]].forEach(([x, y]) => tree(c, x * T, y * T - 4));
  bgCache = cv.toDataURL(); return bgCache;
}

/** Keep a steady stream of adventurers walking the path into the dungeon until the scene leaves the page. */
export function startWalkers(scene: HTMLElement, sprites: () => string) {
  const lens = WAY.slice(1).map((p, i) => Math.hypot(p[0] - WAY[i][0], p[1] - WAY[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const at = (d: number): [number, number] => {
    for (let i = 0; i < lens.length; i++) { if (d <= lens[i]) { const a = WAY[i], b = WAY[i + 1], f = d / lens[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } d -= lens[i]; }
    return WAY[WAY.length - 1];
  };
  const SPEED = 20, GAP = 1.5; // px per second, seconds between walkers
  type Walker = { el: HTMLImageElement; d: number };
  const walkers: Walker[] = [];
  const add = (d: number) => {
    const el = document.createElement('img'); el.className = 'walker px'; el.src = sprites(); el.alt = '';
    scene.appendChild(el); walkers.push({ el, d });
  };
  for (let d = total - 20; d > 0; d -= SPEED * GAP) add(d); // the path starts busy
  let last = performance.now(), since = 0;
  const frame = (now: number) => {
    if (!scene.isConnected) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now; since += dt;
    if (since >= GAP) { since = 0; add(0); }
    for (let i = walkers.length - 1; i >= 0; i--) {
      const w = walkers[i]; w.d += SPEED * dt;
      if (w.d >= total) { w.el.remove(); walkers.splice(i, 1); continue; }
      const [x, y] = at(w.d), left = total - w.d;
      const bob = Math.floor(w.d / 4) % 2;
      w.el.style.left = `${(x / SCENE_W) * 100}%`;
      w.el.style.top = `${((y - bob) / SCENE_H) * 100}%`;
      w.el.style.zIndex = String(Math.round(y));
      w.el.style.opacity = left < 14 ? String(Math.max(0, left / 14)) : '1';
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
