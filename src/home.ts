// Home page scene, drawn with pxl (art/world.px.js): dusk over grey mountains and dark hills, a stone cliff with the
// dungeon door and two torches, and a cross-section of earth under the grass (the buttons sit in it). The pieces are
// tiling strips stacked as CSS backgrounds, so the scene fits any window; it is scaled up as hard pixels.
import { ART } from './art.gen';

/** The arena backdrop (a dark wall band with torches over flagstones) and the page's brick wall tile. */
export const kArena = () => ART.world_arena;
export const kWall = () => ART.world_wall;

export interface Scene { bg: string; w: number; h: number; scale: number; way: [number, number][]; ground: number; sky: number }

const SKY = ['#1e1a22', '#262028', '#2e262c', '#3a2e30', '#4a3834', '#5a4238'];
export function homeScene(vw: number, vh: number): Scene {
  const scale = Math.max(2, Math.round(Math.min(vh / 230, vw / 150)));
  const W = Math.ceil(vw / scale) + 1, H = Math.ceil(vh / scale) + 1;
  const ground = Math.round(H * 0.7), sky = Math.round(H * 0.42);
  const px = (n: number) => `${Math.round(n * scale)}px`;
  const doorL = Math.max(Math.round(W * 0.55), W - 104), doorX = doorL + 64;
  const bands = SKY.map((c, i) => `${c} ${Math.round(i / SKY.length * 100)}% ${Math.round((i + 1) / SKY.length * 100)}%`).join(', ');
  const layer = (name: string, x: number | string, y: number, w: number, h: number, rep = 'no-repeat') =>
    `url(${ART[name]}) ${typeof x === 'number' ? px(x) : x} ${px(y)} / ${px(w)} ${px(h)} ${rep}`;
  const bg = [
    layer('home_door', doorL, ground - 103, 112, 104),
    layer('home_grass', 0, ground - 3, 32, 12, 'repeat-x'),
    layer('home_hills', -40, ground - 44, 256, 48, 'repeat-x'),
    layer('home_mountains', -90, ground - 70, 256, 64, 'repeat-x'),
    layer('home_moon', Math.round(W * 0.12), Math.round(ground * 0.52), 18, 18),
    `linear-gradient(${bands}) 0 0 / 100% ${px(ground)} no-repeat`,
    `url(${ART.home_earth}) 0 ${px(ground + 9)} / ${px(96)} ${px(64)} repeat`,
    '#2f251d',
  ].join(', ');
  const way: [number, number][] = [[-10, ground], [doorX, ground]];
  return { bg, w: W, h: H, scale, way, ground, sky };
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
  type Walker = { el: HTMLImageElement; d: number };
  const walkers: Walker[] = [];
  const add = (d: number) => {
    const el = document.createElement('img'); el.className = 'walker'; el.src = sprite(); el.alt = '';
    el.style.width = el.style.height = `${24 * sc.scale}px`; // one hero sprite, the same pixel size as the scene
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
      w.el.style.transform = `translate(${Math.round(x * sc.scale)}px, ${Math.round((y - bob) * sc.scale)}px) translate(-50%, -96%)`;
      w.el.style.zIndex = String(Math.round(y));
      w.el.style.opacity = left < 14 ? String(Math.max(0, left / 14)) : '1';
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
