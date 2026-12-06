"use client";

import { useEffect, useRef } from "react";
import styles from "./TerrainCanvas.module.css";
import { type LabelBox, type TerrainPalette, makeField, march, paint } from "./terrain";

type Props = {
  /** Recorded on every composition: `TERRAIN · SEED 0412`. */
  seed: number;
  scale?: number;
  levels?: number;
  /** Sample spacing in px. Raised automatically on narrow viewports. */
  step?: number;
  /** Contour index painted in Voltage. Omit for a monochrome composition. */
  datum?: number;
  labels?: boolean;
  /** Where elevation labels may land (fractions of the canvas). Keep it clear of copy. */
  labelBox?: LabelBox;
  /** Slow linear drift, one cycle per --terrain-drift. */
  drift?: boolean;
  /** Contours slide against scroll by this factor (0 = static). */
  parallax?: number;
  /** Reveal with a left-to-right survey scan the first time it enters the viewport. */
  survey?: boolean;
  alpha?: number;
  className?: string;
};

const MIN = -0.6;
const MAX = 1.6;
const SWEEP_MS = 1800;

const easeOut = (p: number) => 1 - (1 - p) ** 4;

function readPalette(el: Element): TerrainPalette {
  const cs = getComputedStyle(el);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    bg: v("--axial-black"),
    line: v("--terrain-line-strong"),
    index: v("--terrain-index"),
    label: v("--terrain-label"),
    datum: v("--terrain-datum"),
  };
}

export function TerrainCanvas({
  seed,
  scale = 620,
  levels = 24,
  step = 6,
  datum = -1,
  labels = false,
  labelBox,
  drift = false,
  parallax = 0,
  survey = false,
  alpha = 1,
  className,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Stable dependency for an inline object prop.
  const boxKey = labelBox ? JSON.stringify(labelBox) : "";

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const field = makeField(seed);
    const pal = readPalette(cv);
    const cs = getComputedStyle(cv);
    const font = `500 10px ${cs.getPropertyValue("--font-mono").trim() || "monospace"}`;
    const driftPeriod = Number.parseFloat(cs.getPropertyValue("--terrain-drift")) || 48;

    let W = 0;
    let H = 0;
    let t = 0;
    let visible = false;
    let dirty = true;
    let raf = 0;
    let last = 0;
    let sweepStart = survey && !reduce ? -1 : Number.NEGATIVE_INFINITY;

    const box: LabelBox | undefined = boxKey ? JSON.parse(boxKey) : undefined;
    const scrollOffset = () => (parallax && !reduce ? window.scrollY * parallax : 0);

    const draw = (now: number) => {
      if (!W || !H) return;
      const oy = scrollOffset();
      const s = W < 768 ? step + 3 : step;
      const lvls = march(
        (x, y) => field(x / scale, (y + oy) / scale, t),
        W,
        H,
        s,
        levels,
        MIN,
        MAX
      );

      const sweeping = sweepStart >= 0 && now - sweepStart < SWEEP_MS;
      if (sweepStart === -1) {
        ctx.clearRect(0, 0, W, H);
        return;
      }
      if (!sweeping) {
        paint(
          ctx,
          W,
          H,
          lvls,
          { seed, datum, labels, alpha, labelBox: box, transparent: true },
          pal,
          font
        );
        return;
      }

      // Survey scan: terrain is revealed behind a 1px vertical reading line.
      const p = easeOut((now - sweepStart) / SWEEP_MS);
      const x = Math.round(p * W) + 0.5;
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, x, H);
      ctx.clip();
      paint(
        ctx,
        W,
        H,
        lvls,
        { seed, datum, labels, alpha, labelBox: box, transparent: true },
        pal,
        font
      );
      ctx.restore();
      ctx.globalAlpha = 1 - p * p;
      ctx.strokeStyle = pal.index;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
      ctx.font = font;
      ctx.fillStyle = pal.label;
      ctx.textBaseline = "top";
      ctx.fillText(`X ${String(Math.round(x)).padStart(4, "0")}`, x + 8, 96);
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      if (sweepStart === -1) sweepStart = now;
      const sweeping = sweepStart >= 0 && now - sweepStart < SWEEP_MS + 32;
      const drifting = drift && !reduce;

      if (drifting && now - last >= 33) {
        t += Math.min((now - (last || now)) / 1000, 0.1) * ((Math.PI * 2) / driftPeriod);
        last = now;
        dirty = true;
      } else if (!last) last = now;

      if (dirty || sweeping) {
        draw(now);
        dirty = false;
      }
      if (drifting || sweeping) raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      dirty = true;
      if (!raf && visible) raf = requestAnimationFrame(loop);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      kick();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) {
        last = 0;
        kick();
      }
    });
    io.observe(cv);
    const onScroll = () => kick();
    if (parallax && !reduce) window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [seed, scale, levels, step, datum, labels, boxKey, drift, parallax, survey, alpha]);

  return (
    // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas is not focusable; it is decorative
    <canvas
      ref={ref}
      className={className ? `${styles.canvas} ${className}` : styles.canvas}
      aria-hidden="true"
      data-seed={seed}
    />
  );
}
