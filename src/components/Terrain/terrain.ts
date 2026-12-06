/**
 * Axial v1.5 "Terrain" engine.
 * Port of brand/branding/evolution-v1.5/scripts/terrain-runtime.js: a seeded height field,
 * marching squares into contour segments, and a 1px canvas painter.
 */

export type Level = { idx: number; lv: number; segs: number[] };

export type TerrainPalette = {
  bg: string;
  line: string;
  index: string;
  label: string;
  datum: string;
};

export type PaintOptions = {
  seed: number;
  /** Contour index painted in Voltage. -1 for none. Max one per composition. */
  datum: number;
  labels: boolean;
  transparent?: boolean;
  alpha?: number;
  /** Elevation labels only land inside this box (fractions of W/H), clear of foreground copy. */
  labelBox?: LabelBox;
};

export type LabelBox = { x0: number; x1: number; y0: number; y1: number };

/** mulberry32 — small seeded PRNG so every composition can record its seed. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Sum of gaussian hills plus low-frequency waves. `t` drifts the hills in place. */
export function makeField(seed: number, n = 9) {
  const r = rng(seed);
  const hills = Array.from({ length: n }, (_, i) => ({
    x: r() * 1.8 - 0.2,
    y: r() * 1.2 - 0.1,
    s: 0.12 + r() * 0.28,
    h: i === 0 ? 1.3 : r() * 1.6 - 0.6,
  }));
  const waves = Array.from({ length: 3 }, () => ({
    fx: 2 + r() * 5,
    fy: 2 + r() * 5,
    p: r() * 6.28,
  }));
  return (u: number, v: number, t = 0) => {
    let z = 0;
    for (const k of hills) {
      const dx = u - k.x - Math.sin(t + k.s * 9) * 0.03;
      const dy = v - k.y - Math.cos(t * 0.8 + k.h * 5) * 0.03;
      z += k.h * Math.exp(-(dx * dx + dy * dy) / (2 * k.s * k.s));
    }
    for (const q of waves)
      z += 0.06 * Math.sin(u * q.fx + q.p + t * 0.5) * Math.cos(v * q.fy - q.p);
    return z;
  };
}

/** Marching squares over a px-space sampler. */
export function march(
  sample: (x: number, y: number) => number,
  W: number,
  H: number,
  step: number,
  levels: number,
  min: number,
  max: number
): Level[] {
  const cols = Math.ceil(W / step) + 1;
  const rows = Math.ceil(H / step) + 1;
  const g = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) g[j * cols + i] = sample(i * step, j * step);

  const out: Level[] = [];
  for (let L = 0; L < levels; L++) {
    const lv = min + ((L + 0.5) / levels) * (max - min);
    const s: number[] = [];
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = g[j * cols + i];
        const b = g[j * cols + i + 1];
        const c = g[(j + 1) * cols + i + 1];
        const d = g[(j + 1) * cols + i];
        const k = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0);
        if (k === 0 || k === 15) continue;
        const x = i * step;
        const y = j * step;
        const tx = x + (step * (lv - a)) / (b - a);
        const ry = y + (step * (lv - b)) / (c - b);
        const bx = x + (step * (lv - d)) / (c - d);
        const ly = y + (step * (lv - a)) / (d - a);
        switch (k) {
          case 1:
          case 14:
            s.push(x, ly, bx, y + step);
            break;
          case 2:
          case 13:
            s.push(bx, y + step, x + step, ry);
            break;
          case 3:
          case 12:
            s.push(x, ly, x + step, ry);
            break;
          case 4:
          case 11:
            s.push(tx, y, x + step, ry);
            break;
          case 5:
            s.push(x, ly, tx, y, bx, y + step, x + step, ry);
            break;
          case 10:
            s.push(tx, y, x + step, ry, x, ly, bx, y + step);
            break;
          case 6:
          case 9:
            s.push(tx, y, bx, y + step);
            break;
          case 7:
          case 8:
            s.push(x, ly, tx, y);
            break;
        }
      }
    }
    out.push({ idx: L, lv, segs: s });
  }
  return out;
}

/** Elevation label shown on index contours, e.g. `0240`. */
export const elev = (lv: number) =>
  String(Math.max(0, Math.round((lv + 0.6) * 200))).padStart(4, "0");

export function paint(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  levels: Level[],
  o: PaintOptions,
  pal: TerrainPalette,
  font: string
) {
  if (o.transparent) ctx.clearRect(0, 0, W, H);
  else {
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.lineWidth = 1;
  ctx.lineCap = "round";
  ctx.globalAlpha = o.alpha ?? 1;

  const labels: { x: number; y: number; t: string; datum: boolean }[] = [];
  for (const l of levels) {
    const isDatum = l.idx === o.datum;
    const isIndex = l.idx % 5 === 0;
    ctx.strokeStyle = isDatum ? pal.datum : isIndex ? pal.index : pal.line;
    ctx.beginPath();
    const s = l.segs;
    for (let i = 0; i < s.length; i += 4) {
      ctx.moveTo(s[i], s[i + 1]);
      ctx.lineTo(s[i + 2], s[i + 3]);
    }
    ctx.stroke();

    if (o.labels && (isIndex || isDatum) && s.length) {
      const r = rng(o.seed * 31 + l.idx);
      for (let tries = 0, placed = 0; tries < 80 && placed < 2; tries++) {
        const i = Math.floor(r() * (s.length / 4)) * 4;
        const dx = s[i + 2] - s[i];
        const dy = s[i + 3] - s[i + 1];
        const x = (s[i] + s[i + 2]) / 2;
        const y = (s[i + 1] + s[i + 3]) / 2;
        const b = o.labelBox ?? { x0: 0, x1: 1, y0: 0, y1: 1 };
        if (
          Math.abs(dy) > Math.abs(dx) * 0.4 ||
          x < Math.max(40, b.x0 * W) ||
          x > Math.min(W - 60, b.x1 * W) ||
          y < Math.max(24, b.y0 * H) ||
          y > Math.min(H - 24, b.y1 * H)
        )
          continue;
        if (labels.some((p) => Math.hypot(p.x - x, p.y - y) < 180)) continue;
        labels.push({ x, y, t: elev(l.lv), datum: isDatum });
        placed++;
      }
    }
  }

  if (labels.length) {
    ctx.font = font;
    ctx.textBaseline = "middle";
    for (const p of labels) {
      const w = ctx.measureText(p.t).width + 8;
      ctx.fillStyle = pal.bg;
      ctx.fillRect(p.x - w / 2, p.y - 7, w, 14);
      ctx.fillStyle = p.datum ? pal.datum : pal.label;
      ctx.fillText(p.t, p.x - w / 2 + 4, p.y + 0.5);
    }
  }
  ctx.globalAlpha = 1;
}
