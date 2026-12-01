// Home page scene: a side-on landscape. Adventurers walk out of the forest, along a path past a lake, into the dungeon.
// Drawn in the Kenney Tiny palette with the sheets' own trees, bushes and rocks.
import { KPAL, KTILES } from './kenneydata';

const P = KPAL; // Kenney Tiny palette: grass b/c/d/g, dirt C/I/Y, stone B/D/G, outline A
const rnd = (x: number, y: number, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const shade = (hex: string, f: number) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('');

/** Paint a Kenney tile (skipping `skip` colours), optionally darkened for depth. */
function tile(c: CanvasRenderingContext2D, t: number, ox: number, oy: number, dim = 1, skip = '', k = 1, flat = '') {
  const s = KTILES[t];
  for (let i = 0; i < 256; i++) { const ch = s[i]; if (ch === '.' || skip.includes(ch)) continue; c.fillStyle = flat && ch !== 'A' ? flat : dim === 1 ? P[ch] : shade(P[ch], dim); c.fillRect(ox + (i % 16) * k, oy + (i >> 4) * k, k, k); }
}
/** Fill a shape with a 1px outline, Kenney style. `inside` tests a pixel, `fill` colours it. */
function blob(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, inside: (x: number, y: number) => boolean, fill: (x: number, y: number) => string, line: string | null = P.A) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!inside(x, y)) continue;
    const edge = line && (!inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1));
    c.fillStyle = edge ? line! : fill(x, y); c.fillRect(x, y, 1, 1);
  }
}

/** The dungeon's door, as in the site logo: a studded plank door with a barred window in a dressed-stone arch,
 *  a torch on the wall to its left. (cx, base) is the door's bottom centre. Ported from scripts/logo.py. */
function door(c: CanvasRenderingContext2D, cx: number, base: number) {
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

export interface Scene { url: string; w: number; h: number; scale: number; way: [number, number][]; ground: number; sky: number }

/** A side-on landscape in the Kenney Tiny style: sky and clouds over snowy mountains, a forest on the left,
 *  a grass field with a path past a lake into a rocky dungeon mouth on the right, and the earth below
 *  (the buttons sit in it). Built from the sheet's own tiles and palette, then scaled up. */
export function homeScene(vw: number, vh: number): Scene {
  const scale = Math.max(2, Math.round(Math.min(vh / 230, vw / 150)));
  const W = Math.ceil(vw / scale) + 1, H = Math.ceil(vh / scale) + 1;
  const horizon = Math.round(H * 0.46), ground = Math.round(H * 0.7); // sky | field | earth
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  const busy = new Uint8Array(W * H), mark = (x: number, y: number) => { if (x >= 0 && y >= 0 && x < W && y < H) busy[y * W + x] = 1; };
  const free = (x: number, y: number, r: number) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H || busy[Y * W + X]) return false; } return true; };

  // sky: bright flat bands, lighter toward the horizon
  const SKY = ['#4fb6ec', '#5cc1f0', '#6bccf4', '#7dd6f7', '#93e0f9'];
  for (let y = 0; y < horizon; y++) { c.fillStyle = SKY[Math.min(4, Math.floor(y / horizon * 5))]; c.fillRect(0, y, W, 1); }
  // clouds: puffy rounded blobs, white with a soft blue underside
  const nCloud = Math.max(3, Math.round(W / 60));
  for (let i = 0; i < nCloud; i++) {
    const cx = Math.round((i + 0.2 + rnd(i, 1, 3) * 0.6) * W / nCloud), cy = Math.round(10 + rnd(i, 2, 3) * horizon * 0.42), w = 14 + Math.round(rnd(i, 3, 3) * 12);
    const puffs: [number, number, number][] = [[-w * 0.55, 1, 5], [-w * 0.2, -2, 7], [w * 0.2, -1, 6], [w * 0.55, 1, 5]];
    const inside = (x: number, y: number) => y <= cy + 4 && puffs.some(([dx, dy, r]) => (x - cx - dx) ** 2 + (y - cy - dy) ** 2 <= r * r);
    blob(c, cx - w - 6, cy - 12, cx + w + 6, cy + 5, inside, (x, y) => y >= cy + 2 ? P['#'] : y >= cy && rnd(x, y, 4) < 0.3 ? P['$'] : P.K, null);
  }
  // mountains: a pale far range, then a nearer range with snow caps, both outlined
  const range = (n: number, k: number, hMin: number, hMax: number, far: boolean) => {
    for (let i = 0; i < n; i++) {
      const px = Math.round((i + 0.5 + (rnd(i, k, 61) - 0.5) * 0.6) * W / n), ph = Math.round(hMin + rnd(i, k, 62) * (hMax - hMin)), py = horizon - ph, slope = 0.9 + rnd(i, k, 63) * 0.4;
      const top = (x: number) => py + Math.abs(x - px) * slope + (Math.abs(x - px) > 3 ? Math.round(rnd(x >> 2, i, 64 + k) * 2) : 0);
      const cap = Math.round(ph * 0.3);
      blob(c, px - Math.ceil(ph / slope) - 3, py, px + Math.ceil(ph / slope) + 3, horizon + 1, (x, y) => y >= top(x) && y <= horizon + 1,
        (x, y) => {
          const snow = y < py + cap + Math.round(rnd(x >> 1, i, 65) * 3) - (Math.abs(x - px) % 4 < 2 ? 1 : 0), left = x < px;
          if (snow) return far ? (left ? P['$'] : P['#']) : (left ? P.K : P.D);
          return far ? (left ? '#a9c6e8' : '#8fb0db') : (left ? P.a : (rnd(x >> 2, y >> 2, 66) < 0.15 ? P.R : P.B));
        }, far ? '#6f8fc0' : P.A);
    }
  };
  range(Math.max(3, Math.round(W / 70)), 1, horizon * 0.42, horizon * 0.62, true);
  range(Math.max(2, Math.round(W / 95)), 2, horizon * 0.28, horizon * 0.46, false);
  // foothills: two layers of rounded hills, lit from the left like the mountains (light west face, shaded east face).
  // The far layer is darker; the near layer has no outline at its base, so it runs straight into the field.
  const hills = (k: number, step: number, rMin: number, rMax: number) => {
    const bumps: [number, number][] = [];
    for (let x = -step; x < W + step; x += step) bumps.push([x + (rnd(x, k, 67) - 0.5) * step * 0.5, rMin + rnd(x, k, 68) * (rMax - rMin)]);
    return (x: number): [number, number] => { // [top y, centre x of the bump that forms it]
      let best = 0, cx = x;
      for (const [bx, r] of bumps) { const h = r * r > (x - bx) ** 2 ? Math.sqrt(r * r - (x - bx) ** 2) * 0.42 : 0; if (h > best) { best = h; cx = bx; } }
      return [horizon - Math.round(best), cx];
    };
  };
  const drawHills = (f: (x: number) => [number, number], light: string, mid: string, dark: string, base: string | null) => {
    for (let x = 0; x < W; x++) {
      const [top, cx] = f(x), [tl] = f(x - 1), [tr] = f(x + 1);
      for (let y = top; y <= horizon; y++) {
        const edge = y === top || y < tl || y < tr; // outline along the skyline and down the steps between bumps
        const d = y - top, lit = x < cx - 2 ? light : x > cx + 2 ? dark : mid;
        c.fillStyle = edge ? P.A : base && horizon - y < 3 ? base : d < 2 && x < cx ? light : lit; c.fillRect(x, y, 1, 1);
      }
    }
  };
  drawHills(hills(1, 52, 32, 46), P.d, P.w, P.g, null);
  drawHills(hills(2, 40, 22, 32), P.c, P.b, P.d, P.b);
  // the field: flat grass with the sheet's tufts and flowers
  c.fillStyle = P.b; c.fillRect(0, horizon, W, ground - horizon);
  for (let y = horizon + 1; y < ground - 2; y += 6) for (let x = (y * 7) % 11 - 8; x < W; x += 13) {
    const r = rnd(x, y, 5); if (r < 0.45) tile(c, 133, x + Math.round(rnd(x, y, 6) * 6), y - 6, 1, 'b'); else if (r < 0.53) tile(c, 134, x, y - 6, 1, 'b');
  }

  // the dungeon: a rocky mound on the right, mouth at the field's top edge
  const hillW = Math.max(52, Math.round(W * 0.24)), hx = W - hillW + 4, mouthX = hx + Math.round(hillW * 0.42), mouthY = horizon + 8;
  const rockTop = (x: number) => Math.round(horizon - 38 * Math.sin(Math.min(1, (x - hx + 10) / (hillW + 4) * 1.7) * Math.PI / 2) + 2 * Math.sin(x / 4) + (x > mouthX + 14 ? -4 : 0));
  blob(c, hx - 10, horizon - 50, W + 2, horizon + 12, (x, y) => x >= hx - 10 && y >= rockTop(x) && y <= horizon + 12 - Math.max(0, (hx + 4 - x)),
    (x, y) => {
      const d = y - rockTop(x);
      if (d < 3) return d < 2 && x % 9 < 6 ? P.b : P.g; // a mossy cap
      if (d < 4) return P.D;
      // boulders: a jittered Voronoi of stones, lit from the top left with dark seams between
      const gx = Math.floor(x / 10), gy = Math.floor(y / 8); let d1 = 1e9, d2 = 1e9, sx = 0, sy = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = (gx + i) * 10 + 2 + rnd(gx + i, gy + j, 81) * 6, cy = (gy + j) * 8 + 2 + rnd(gx + i, gy + j, 82) * 4, dd = (x - cx) ** 2 + ((y - cy) * 1.3) ** 2;
        if (dd < d1) { d2 = d1; d1 = dd; sx = cx; sy = cy; } else if (dd < d2) d2 = dd;
      }
      if (Math.sqrt(d2) - Math.sqrt(d1) < 1.1) return P.G;
      const lx = x - sx, ly = y - sy;
      return lx + ly < -5 ? P.D : lx + ly > 5 ? P.R : P.B;
    });
  door(c, mouthX, mouthY + 1);
  for (let y = -30; y <= 14; y++) for (let x = hx - 12; x < W; x++) mark(x, horizon + y);

  // the path: out of the forest, dipping past the lake, back up into the dungeon's mouth
  const forestW = Math.max(44, Math.round(W * 0.3));
  const way: [number, number][] = [];
  const x0 = Math.round(forestW * 0.55), y0 = horizon + 10, low = Math.round(horizon + (ground - horizon) * 0.66);
  const lakeX = Math.round(x0 + (mouthX - x0) * 0.5), lakeY = Math.round(horizon + (ground - horizon) * 0.33);
  const pts: [number, number][] = [[x0 - 30, y0 - 2], [x0, y0], [x0 + (lakeX - x0) * 0.35, low], [lakeX, low + 3], [lakeX + (mouthX - lakeX) * 0.6, low - 2], [mouthX - 6, mouthY + 6], [mouthX, mouthY - 1]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    for (let k = 0; k < 8; k++) { const f = k / 8, e = f * f * (3 - 2 * f); way.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * e]); }
  }
  way.push(pts[pts.length - 1]);

  // the lake: a wobbly pool with a sandy shore, wave glints and lily pads
  const lw = Math.max(24, Math.round(W * 0.12)), lh = Math.max(8, Math.round(lw * 0.32));
  const lr = (x: number, y: number) => (x * x) / (lw * lw) + (y * y) / (lh * lh) - 0.06 * Math.sin(x / 3 + y);
  for (let y = -lh - 3; y <= lh + 3; y++) for (let x = -lw - 3; x <= lw + 3; x++) {
    const r = lr(x, y); if (r > 1.28) continue;
    const X = lakeX + x, Y = lakeY + y; mark(X, Y);
    c.fillStyle = r > 1.16 ? P.d : r > 0.98 ? (rnd(X, Y, 32) < 0.3 ? P.Y : P.C) : r > 0.9 ? P.V
      : y < -lh * 0.55 ? '#007fc0' : (Math.abs(((x + (y & 3) * 5) % 13)) < 4 && (y & 3) === 1 ? P.V : rnd(X, Y, 31) < 0.015 ? P.K : P.T);
    c.fillRect(X, Y, 1, 1);
  }
  for (let i = 0; i < 3; i++) { // lily pads
    const x = lakeX + Math.round((rnd(i, 5, 33) - 0.5) * lw * 1.2), y = lakeY + Math.round((rnd(i, 6, 33) - 0.2) * lh * 0.8);
    blob(c, x - 3, y - 2, x + 3, y + 2, (X, Y) => (X - x) ** 2 / 9 + (Y - y) ** 2 / 3 <= 1 && !(X === x + 1 && Y <= y), (X, Y) => Y < y ? P.c : P.d, P.g);
    if (i === 0) { c.fillStyle = P.O; c.fillRect(x - 1, y - 1, 2, 1); c.fillStyle = P.K; c.fillRect(x - 1, y - 2, 1, 1); }
  }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { // reeds at either end
    const x = lakeX + s * (lw - 2 + k * 2), y = lakeY - 1 + k;
    c.fillStyle = P.g; c.fillRect(x, y - 6 + k, 1, 7 - k); c.fillStyle = P.F; c.fillRect(x, y - 7 + k, 1, 3);
  }

  // the path itself: a dirt band with the tile set's grass-edged look
  const stamp = (rx: number, ry: number, col: string, onField: boolean) => {
    for (let i = 0; i < way.length - 1; i++) {
      const [ax, ay] = way[i], [bx, by] = way[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay));
      for (let k = 0; k <= n; k++) {
        const cx = Math.round(ax + (bx - ax) * k / n), cy = Math.round(ay + (by - ay) * k / n);
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
          if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1.05) continue;
          const Y = cy + y; if (Y <= horizon + 1 || (onField && Y < mouthY + 2 && Math.abs(cx + x - mouthX) < 16)) continue;
          c.fillStyle = col; c.fillRect(cx + x, Y, 1, 1); mark(cx + x, Y);
        }
      }
    }
  };
  stamp(6, 4, P.d, true); stamp(5, 3, P.I, true); stamp(4, 2, P.C, true);
  for (let i = 0; i < way.length; i += 2) { const [x, y] = way[i]; if (y > horizon + 2) { c.fillStyle = i % 4 ? P.Y : P.I; c.fillRect(Math.round(x) + (i % 3) - 1, Math.round(y) + (i % 2), i % 4 ? 2 : 1, 1); } }

  // the forest on the left, packed like the Kenney sample maps: two-tile trees (crown tile over trunk tile) on a tight
  // staggered grid, drawn back to front so each row hides the trunks of the row behind. Lit from the left like the mountains.
  const tallTree = (x: number, y: number, top: number, foot: number) => {
    for (const [t, dy] of [[top, 0], [foot, 16]]) {
      const s = KTILES[t];
      for (let i = 0; i < 256; i++) {
        let ch = s[i]; if (ch === '.') continue;
        const tx = i % 16; if (ch === 'b' && tx >= 9) ch = 'd'; else if (ch === 'g' && tx >= 9) ch = 'w'; else if (ch === 'b' && tx <= 5 && dy === 0) ch = 'c';
        c.fillStyle = P[ch]; c.fillRect(x + tx, y + dy + (i >> 4), 1, 1);
      }
    }
    for (let j = 0; j < 32; j++) for (let k = 2; k < 14; k++) mark(x + k, y + j);
  };
  for (let row = 0; row < 5; row++) {
    const y = horizon - 36 + row * 8, end = forestW - 6 - row * 4;
    for (let i = 0, x = -10 + (row % 2) * 5; x < end; i++, x += 10) {
      if (rnd(i, row, 24) < 0.12) tallTree(x, y, 135, 147); else tallTree(x, y, 136, 148);
    }
  }
  // a few props on the open grass, kept clear of the path, lake and dungeon
  const BITS = [303, 353, 161, 303, 353];
  for (let i = 0, n = 0; i < 60 && n < Math.max(4, Math.round(W / 45)); i++) {
    const x = forestW + Math.floor(rnd(i, 1, 71) * (W - forestW - 24)), y = horizon + 4 + Math.floor(rnd(i, 2, 71) * (ground - horizon - 20));
    if (!free(x + 8, y + 12, 6)) continue;
    tile(c, BITS[n % BITS.length], x, y); n++;
    for (let j = 0; j < 16; j++) for (let k = 0; k < 16; k++) mark(x + k, y + j);
  }

  // the earth below: a scalloped grass lip, then soil with pebbles and buried stones
  for (let x = 0; x < W; x++) {
    const lip = 3 + (x % 6 < 3 ? 1 : 0) + (x % 6 === 2 ? 1 : 0);
    c.fillStyle = P.b; c.fillRect(x, ground, 1, lip - 1); c.fillStyle = P.d; c.fillRect(x, ground + lip - 2, 1, 1); c.fillStyle = P.A; c.fillRect(x, ground + lip - 1, 1, 1);
  }
  for (let y = ground + 3; y < H; y++) for (let x = 0; x < W; x++) {
    const above = y <= ground + 3 + (x % 6 < 3 ? 1 : 0) + (x % 6 === 2 ? 1 : 0); if (above) continue;
    const r = rnd(x >> 1, y >> 1, 42);
    c.fillStyle = y - ground < 7 ? (r < 0.1 ? P.F : P.u) : r < 0.06 ? P.F : r > 0.95 ? P.I : P.H; c.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < W * H / 7000; i++) {
    const x = Math.floor(rnd(i, 1, 43) * W) - 8, y = ground + 6 + Math.floor(rnd(i, 2, 43) * (H - ground - 10));
    tile(c, rnd(i, 3, 43) < 0.5 ? 353 : 477, x, y - 8, 1, '', 1, P.B); // flat stones, outline only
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
  const SPEED = 14; // art px per second
  const gap = () => (total / SPEED / 2.5) * (0.75 + Math.random() * 0.5); // ~2.5 on the path at once
  type Walker = { el: HTMLImageElement; d: number };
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
      w.el.style.transform = `translate(${Math.round(x * sc.scale)}px, ${Math.round((y - bob) * sc.scale)}px) translate(-50%, -88%)`;
      w.el.style.zIndex = String(Math.round(y));
      w.el.style.opacity = left < 14 ? String(Math.max(0, left / 14)) : '1';
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
