"use client";

import { EyebrowTag } from "@/components/EyebrowTag/EyebrowTag";
import { SectionFrame } from "@/components/SectionFrame/SectionFrame";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import styles from "./About.module.css";

const ITEMS = ["q01", "q02", "q03", "q04"] as const;

export function About() {
  const t = useTranslations("about");
  const baseId = useId();
  // One entry open at a time; the first one starts open so the section never reads empty.
  const [open, setOpen] = useState<number | null>(0);

  return (
    <SectionFrame index={3} total={5} id="about">
      <div className={styles.head}>
        <EyebrowTag as="p">{t("eyebrow")}</EyebrowTag>
        <h2 id="about-heading" className={styles.heading}>
          {t("heading")}
        </h2>
      </div>

      <div className={styles.body}>
        <div className={styles.aside} aria-hidden="true">
          <span className={styles.indexLabel}>{t("index_label")}</span>
          <span className={styles.counter}>
            {String((open ?? 0) + 1).padStart(2, "0")} / {String(ITEMS.length).padStart(2, "0")}
          </span>
        </div>

        <ul className={styles.list}>
          {ITEMS.map((id, i) => {
            const isOpen = open === i;
            const triggerId = `${baseId}-${id}-trigger`;
            const panelId = `${baseId}-${id}-panel`;
            return (
              <li key={id} className={styles.item} data-open={isOpen || undefined}>
                <h3 className={styles.itemHeading}>
                  <button
                    type="button"
                    id={triggerId}
                    className={styles.trigger}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span className={styles.itemIndex} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={styles.question}>{t(`${id}.q`)}</span>
                    <span className={styles.meta} aria-hidden="true">
                      {t(`${id}.meta`)}
                    </span>
                    <span className={styles.icon} aria-hidden="true" />
                  </button>
                </h3>
                <section
                  id={panelId}
                  aria-labelledby={triggerId}
                  className={styles.panel}
                  inert={!isOpen}
                >
                  <div className={styles.panelInner}>
                    <p className={styles.answer}>{t(`${id}.a`)}</p>
                  </div>
                </section>
              </li>
            );
          })}
        </ul>
      </div>
    </SectionFrame>
  );
}
