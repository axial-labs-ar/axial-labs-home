"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import styles from "./HeroReadout.module.css";

const pad = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, "0");

type Props = { seed: number; className?: string; style?: CSSProperties };

/** Axis strip under the hero: a tick ruler with a live Y readout that tracks scroll. */
export function HeroReadout({ seed, className, style }: Props) {
  const yRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      if (yRef.current) yRef.current.textContent = `Y ${pad(window.scrollY)}`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className={className ? `${styles.strip} ${className}` : styles.strip}
      style={style}
      aria-hidden="true"
    >
      <span>X 0000</span>
      <span className={styles.optional}>Terrain · seed {pad(seed)}</span>
      <span className={styles.scroll}>
        Scroll <span className={styles.arrow}>↓</span>
      </span>
      <span ref={yRef}>Y 0000</span>
    </div>
  );
}
