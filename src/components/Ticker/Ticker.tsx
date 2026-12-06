"use client";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import styles from "./Ticker.module.css";

/** px per second at rest. */
const BASE_SPEED = 72;
/** Extra px/s per px/s of page scroll velocity, capped. */
const SCROLL_GAIN = 0.08;
const MAX_BOOST = 160;

/**
 * Capabilities index. An edge-faded strip of indexed disciplines; the item
 * crossing the center axis is read at full ink, the rest recede. Scrolling the
 * page nudges it forward; hovering slows it down.
 */
export function Ticker() {
  const t = useTranslations("ticker");
  const items = t("items").split(" · ");
  const reduced = useReducedMotion();

  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = stripRef.current;
    const track = trackRef.current;
    if (!strip || !track) return;

    const nodes = Array.from(track.querySelectorAll<HTMLElement>("[data-item]"));
    let centers: number[] = [];
    let copyWidth = 0;
    let stripWidth = 0;

    const measure = () => {
      stripWidth = strip.clientWidth;
      copyWidth = track.scrollWidth / 2;
      centers = nodes.map((n) => n.offsetLeft + n.offsetWidth / 2);
    };

    let x = 0;
    let boost = 0;
    let hover = false;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let raf = 0;

    const render = () => {
      track.style.transform = `translate3d(${-x}px, 0, 0)`;
      const mid = stripWidth / 2;
      const reach = Math.max(stripWidth * 0.24, 180);
      for (let i = 0; i < nodes.length; i++) {
        const d = Math.abs(centers[i] - x - mid);
        const k = Math.max(0, 1 - d / reach);
        nodes[i].style.opacity = String(0.28 + 0.72 * k * k);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(now - lastT, 64) / 1000;
      lastT = now;
      const y = window.scrollY;
      const v = Math.abs(y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      // Ease the boost toward the scroll velocity, then let it decay.
      boost += (Math.min(v * SCROLL_GAIN, MAX_BOOST) - boost) * 0.08;
      const speed = (BASE_SPEED + boost) * (hover ? 0.25 : 1);
      x = (x + speed * dt) % copyWidth;
      render();
      raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(() => {
      measure();
      render();
    });
    ro.observe(strip);

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (e.isIntersecting && !reduced) {
        lastT = performance.now();
        lastY = window.scrollY;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(strip);

    const enter = () => {
      hover = true;
    };
    const leave = () => {
      hover = false;
    };
    strip.addEventListener("pointerenter", enter);
    strip.addEventListener("pointerleave", leave);

    measure();
    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      strip.removeEventListener("pointerenter", enter);
      strip.removeEventListener("pointerleave", leave);
    };
  }, [reduced]);

  const run = (copy: number) =>
    [0, 1].flatMap((rep) =>
      items.map((item, i) => (
        <span key={`${copy}-${rep}-${item}`} className={styles.item} data-item>
          <span className={styles.index}>{String(i + 1).padStart(2, "0")}</span>
          <span className={styles.label}>{item}</span>
        </span>
      ))
    );

  return (
    <div ref={stripRef} className={styles.strip} aria-hidden="true">
      <span className={styles.axis} />
      <div ref={trackRef} className={styles.track}>
        {run(0)}
        {run(1)}
      </div>
    </div>
  );
}
