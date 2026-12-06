"use client";

import { EyebrowTag } from "@/components/EyebrowTag/EyebrowTag";
import { SectionFrame } from "@/components/SectionFrame/SectionFrame";
import { ALL_SERVICE_IDS } from "@/content/services";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { staggerContainer } from "@/lib/motion";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { ServiceCard } from "./ServiceCard";
import styles from "./Services.module.css";

export function Services() {
  const t = useTranslations("services");
  const reduced = useReducedMotion();

  const containerVariants = reduced ? {} : staggerContainer(0.1);

  return (
    <SectionFrame index={1} total={5} id="services">
      <div className={styles.head}>
        <EyebrowTag as="p">{t("eyebrow")}</EyebrowTag>
        <h2 id="services-heading" className={styles.heading}>
          {t("heading")}
        </h2>
      </div>

      <motion.div
        className={styles.rows}
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
      >
        {ALL_SERVICE_IDS.map((id) => (
          <ServiceCard
            key={id}
            code={t(`${id}.code`)}
            title={t(`${id}.title`)}
            body={t(`${id}.body`)}
          />
        ))}
      </motion.div>
    </SectionFrame>
  );
}
