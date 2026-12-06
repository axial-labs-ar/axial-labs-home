"use client";

import { Button } from "@/components/Button/Button";
import { EyebrowTag } from "@/components/EyebrowTag/EyebrowTag";
import { SectionFrame } from "@/components/SectionFrame/SectionFrame";
import { TerrainCanvas } from "@/components/Terrain/TerrainCanvas";
import { SITE } from "@/content/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { DURATION, EASE_AXIAL_TUPLE } from "@/lib/motion";
import { motion, useInView } from "motion/react";
import { useTranslations } from "next-intl";
import { type CSSProperties, useRef } from "react";
import styles from "./Pricing.module.css";

const SEED = 219;
/** Left column under the intro labels, clear of the panel. */
const BAND_LABELS = { x0: 0.03, x1: 0.26, y0: 0.35, y1: 0.95 };

const STOPS = ["z1", "z2", "z3", "z4"] as const;

export function Pricing() {
  const t = useTranslations("pricing");
  const reduced = useReducedMotion();

  const panelRef = useRef<HTMLElement>(null);
  // Flags the panel once it is on screen, so the scale can reveal itself in CSS.
  const inView = useInView(panelRef, { once: true, amount: 0.5 });

  return (
    <SectionFrame
      index={2}
      total={5}
      id="pricing"
      className={styles.band}
      backdrop={
        <TerrainCanvas
          seed={SEED}
          scale={520}
          levels={26}
          step={6}
          datum={16}
          labels
          labelBox={BAND_LABELS}
          parallax={0.12}
          survey
        />
      }
    >
      <div className={styles.layout}>
        <div className={styles.intro}>
          <EyebrowTag as="p">{t("eyebrow")}</EyebrowTag>
          <span className={styles.seed} aria-hidden="true">
            Terrain · seed 0{SEED}
          </span>
        </div>

        <div className={styles.main}>
          <div className={styles.headBlock}>
            <h2 id="pricing-heading" className={styles.heading}>
              {t("heading")}
            </h2>
            <p className={styles.lead}>{t("lead")}</p>
          </div>

          <motion.article
            ref={panelRef}
            className={styles.panel}
            aria-labelledby="pricing-heading"
            data-inview={inView || reduced || undefined}
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: DURATION.hero * 1.5, ease: EASE_AXIAL_TUPLE }}
          >
            <div className={styles.ends} aria-hidden="true">
              <span>{t("scale_start")}</span>
              <span>{t("scale_end")}</span>
            </div>

            {/* biome-ignore lint/a11y/noRedundantRoles: WebKit drops list semantics when list-style is none */}
            {/* biome-ignore lint/a11y/useSemanticElements: it is already an <ol>; the role restores semantics in WebKit */}
            <ol className={styles.scale} role="list">
              {STOPS.map((id, i) => (
                <li key={id} className={styles.stop} style={{ "--i": i } as CSSProperties}>
                  <span className={styles.tick} aria-hidden="true" />
                  <span className={styles.stopTitle}>{t(`${id}.title`)}</span>{" "}
                  <span className={styles.stopDesc}>{t(`${id}.desc`)}</span>
                </li>
              ))}
            </ol>

            <div className={styles.panelFoot}>
              <Button variant="primary" href={`#${SITE.anchors.contact}`}>
                {t("cta")} →
              </Button>
              <p className={styles.note}>{t("note")}</p>
            </div>
          </motion.article>
        </div>
      </div>
    </SectionFrame>
  );
}
