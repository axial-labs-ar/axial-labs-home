"use client";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE_AXIAL_TUPLE } from "@/lib/motion";
import { motion } from "motion/react";
import styles from "./ServiceCard.module.css";

type Props = {
  code: string;
  title: string;
  body: string;
};

/**
 * Rows unmask top-down as they enter, like a plotter laying down each line.
 * The settled clip is negative on every side except the left: the clip-path
 * stays applied after the reveal, so it has to leave room for the hover
 * arrow (shifted and rotated) and the Voltage rule sitting on the border.
 */
const rowVariant = {
  hidden: { clipPath: "inset(0% -10% 100% 0%)", opacity: 0 },
  visible: {
    clipPath: "inset(-25% -10% -25% 0%)",
    opacity: 1,
    transition: { duration: 0.9, ease: EASE_AXIAL_TUPLE },
  },
};

export function ServiceCard({ code, title, body }: Props) {
  const reduced = useReducedMotion();
  return (
    <motion.article className={styles.row} variants={reduced ? undefined : rowVariant}>
      <span className={styles.code}>{code}</span>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.body}>{body}</p>
      <span className={styles.arrow} aria-hidden="true">
        →
      </span>
      <span className={styles.rule} aria-hidden="true" />
    </motion.article>
  );
}
