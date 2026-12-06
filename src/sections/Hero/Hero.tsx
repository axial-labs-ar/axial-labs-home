import { Button } from "@/components/Button/Button";
import { TerrainCanvas } from "@/components/Terrain/TerrainCanvas";
import { useTranslations } from "next-intl";
import { type CSSProperties, Fragment } from "react";
import styles from "./Hero.module.css";
import { HeroReadout } from "./HeroReadout";

const SEED = 412;
/** Right of the headline, above the CTA row: labels never sit under copy. */
const HERO_LABELS = { x0: 0.62, x1: 1, y0: 0.1, y1: 0.68 };

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero() {
  const t = useTranslations("hero");
  const words = t("heading").split(" ");

  return (
    <section id="hero" className={styles.section} aria-labelledby="hero-heading">
      <TerrainCanvas
        seed={SEED}
        scale={720}
        levels={28}
        step={7}
        datum={18}
        labels
        labelBox={HERO_LABELS}
        drift
        parallax={0.35}
        survey
      />
      <div className={styles.veil} aria-hidden="true" />

      <div className={styles.inner}>
        <p className={`${styles.eyebrow} ${styles.rise}`} style={stagger(0)}>
          {t("eyebrow")}
        </p>

        <h1 id="hero-heading" className={styles.heading}>
          {words.map((word, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: words come from a fixed string; position is the identity
            <Fragment key={`${word}-${i}`}>
              <span className={styles.mask}>
                <span className={styles.word} style={stagger(i)}>
                  {word}
                </span>
              </span>
              {i < words.length - 1 && " "}
            </Fragment>
          ))}
        </h1>

        <div className={styles.footer}>
          <p className={`${styles.sub} ${styles.rise}`} style={stagger(words.length + 1)}>
            {t("sub")}
          </p>
          <div className={`${styles.ctas} ${styles.rise}`} style={stagger(words.length + 2)}>
            <Button variant="primary" href="#contact">
              {t("cta_primary")} →
            </Button>
            <Button variant="ghost" href="#services">
              {t("cta_ghost")}
            </Button>
          </div>
        </div>

        <HeroReadout seed={SEED} className={`${styles.rise}`} style={stagger(words.length + 3)} />
      </div>
    </section>
  );
}
