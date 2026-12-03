// Battle effects drawn over the arena: element beams for spells, a thorn burst and bounce-back streak for reflected damage.
// Pure presentation: reads element ramps, never touches the sim.
import { RAMP, SPELL_ICON } from './spellart';

/** Element ramp [dark, mid, bright, core] for a spell id. */
export function spellRamp(sp: string): string[] {
  return RAMP[SPELL_ICON[sp]?.[1] ?? 'arcane'] ?? RAMP.arcane;
}
/** Beam shape by the spell's icon: jagged for lightning, a fat bolt for fire, a thin lance for ice, a wave for water. */
type Shape = 'beam' | 'zap' | 'orb' | 'lance' | 'wave';
function shapeOf(sp: string): Shape {
  const m = SPELL_ICON[sp]?.[0] ?? 'bolt';
  if (m === 'zap' || m === 'chain') return 'zap';
  if (m === 'fireball' || m === 'meteor' || m === 'inferno') return 'orb';
  if (m === 'shard' || m === 'spike') return 'lance';
  if (m === 'wave' || m === 'drop' || m === 'cloud') return 'wave';
  return 'beam';
}

const NS = 'http://www.w3.org/2000/svg';
function layer(stage: HTMLElement): SVGSVGElement {
  let svg = stage.querySelector<SVGSVGElement>('svg.fx');
  const r = stage.getBoundingClientRect();
  if (!svg) {
    svg = document.createElementNS(NS, 'svg'); svg.classList.add('fx');
    stage.appendChild(svg);
  }
  svg.setAttribute('viewBox', `0 0 ${Math.round(r.width)} ${Math.round(r.height)}`);
  return svg;
}
/** Centre of a unit's sprite (or a point up its body), in stage coordinates. */
function at(stage: HTMLElement, u: HTMLElement, up = 0.45): [number, number] {
  const s = stage.getBoundingClientRect(), r = (u.querySelector('.spr') ?? u).getBoundingClientRect();
  return [Math.round(r.left + r.width / 2 - s.left), Math.round(r.top + r.height * up - s.top)];
}
const P = 3; // the art's pixel: everything snaps to this grid so the effects read as pixel art
const snap = (v: number) => Math.round(v / P) * P;

/** Points of a path from a to b, in P-sized steps, bent by the shape. */
function path(a: [number, number], b: [number, number], shape: Shape, seed: number): string {
  const [x0, y0] = a, [x1, y1] = b, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len, n = Math.max(2, Math.round(len / (P * 6)));
  const pts: string[] = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n; let off = 0;
    if (shape === 'zap' && k > 0 && k < n) off = (((k * 7 + seed * 13) % 5) - 2) * P * 2.4;
    if (shape === 'wave') off = Math.sin(t * Math.PI * 3 + seed) * P * 2.5 * Math.sin(t * Math.PI);
    pts.push(`${snap(x0 + dx * t + nx * off)},${snap(y0 + dy * t + ny * off)}`);
  }
  return pts.join(' ');
}

function line(svg: SVGSVGElement, pts: string, col: string, w: number, cls: string, ms: number) {
  const p = document.createElementNS(NS, 'polyline');
  p.setAttribute('points', pts); p.setAttribute('stroke', col); p.setAttribute('stroke-width', String(w));
  p.setAttribute('class', cls); p.setAttribute('pathLength', '100'); p.style.animationDuration = `${ms}ms`;
  svg.appendChild(p); setTimeout(() => p.remove(), ms + 40);
  return p;
}
function rect(svg: SVGSVGElement, x: number, y: number, s: number, col: string, cls: string, ms: number, vars: Record<string, string> = {}) {
  const r = document.createElementNS(NS, 'rect');
  r.setAttribute('x', String(snap(x) - s / 2)); r.setAttribute('y', String(snap(y) - s / 2)); r.setAttribute('width', String(s)); r.setAttribute('height', String(s));
  r.setAttribute('fill', col); r.setAttribute('class', cls); r.style.animationDuration = `${ms}ms`;
  for (const k in vars) r.style.setProperty(k, vars[k]);
  svg.appendChild(r); setTimeout(() => r.remove(), ms + 40);
}
/** A square burst of pixels flying out from a point. */
function burst(svg: SVGSVGElement, [x, y]: [number, number], ramp: string[], ms: number, n = 10, reach = 26, seed = 0) {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + seed, d = reach * (0.6 + ((k * 37 + seed * 11) % 5) / 10);
    rect(svg, x, y, k % 3 ? P : P * 2, ramp[1 + (k % 3)], 'fx-px', ms, { '--dx': `${snap(Math.cos(a) * d)}px`, '--dy': `${snap(Math.sin(a) * d)}px` });
  }
  rect(svg, x, y, P * 6, ramp[3], 'fx-flash', ms * 0.6);
}

let seq = 0;
/** A spell flies from the caster to each target: element-coloured, shaped by the spell. */
export function spellBeam(stage: HTMLElement, from: HTMLElement, to: HTMLElement[], sp: string, ms: number) {
  const svg = layer(stage), ramp = spellRamp(sp), shape = shapeOf(sp), a = at(stage, from, 0.42);
  // a ring of glyph pixels round the caster's hand
  burst(svg, a, ramp, ms * 0.7, 8, 14, seq);
  to.forEach((t, k) => {
    const b = at(stage, t), s = ++seq, pts = path(a, b, shape, s), delay = k * Math.min(70, ms / 8);
    setTimeout(() => {
      if (shape === 'orb') { // a fat comet: short beam trail chasing a bright head
        line(svg, pts, ramp[0], P * 5, 'fx-trail', ms);
        line(svg, pts, ramp[2], P * 3, 'fx-trail', ms);
        line(svg, pts, ramp[3], P, 'fx-trail', ms);
      } else {
        const w = shape === 'lance' ? P * 2 : P * 4;
        line(svg, pts, ramp[0], w + P * 2, 'fx-beam', ms);
        line(svg, pts, ramp[1], w, 'fx-beam', ms);
        line(svg, pts, ramp[3], P, 'fx-beam', ms);
      }
      setTimeout(() => burst(svg, b, ramp, ms * 0.8, 12, 30, s), ms * 0.3);
    }, delay);
  });
}

const THORN = ['#4a0a1a', '#c8304a', '#ff8a7a', '#fff0e0'];
/** Reflected damage: spikes burst off the hero, a red streak snaps back to the attacker. */
export function retaliate(stage: HTMLElement, hero: HTMLElement, foe: HTMLElement | null, ms: number) {
  const svg = layer(stage), h = at(stage, hero, 0.5), s = ++seq;
  // the hero's thorn ring: short spikes pointing out
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2 + 0.2, r0 = 18, r1 = 30;
    line(svg, `${snap(h[0] + Math.cos(ang) * r0)},${snap(h[1] + Math.sin(ang) * r0)} ${snap(h[0] + Math.cos(ang) * r1)},${snap(h[1] + Math.sin(ang) * r1)}`, k % 2 ? THORN[2] : THORN[1], P, 'fx-spike', ms * 0.7);
  }
  if (!foe) return;
  const f = at(stage, foe);
  setTimeout(() => {
    const pts = path(h, f, 'zap', s);
    line(svg, pts, THORN[0], P * 3, 'fx-beam', ms * 0.8);
    line(svg, pts, THORN[2], P, 'fx-beam', ms * 0.8);
    setTimeout(() => burst(svg, f, THORN, ms * 0.7, 8, 20, s), ms * 0.2);
  }, ms * 0.15);
}
