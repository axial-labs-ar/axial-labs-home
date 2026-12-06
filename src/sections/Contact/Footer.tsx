import { LocaleSwitcher } from "@/components/LocaleSwitcher/LocaleSwitcher";
import { TerrainCanvas } from "@/components/Terrain/TerrainCanvas";
import { SITE } from "@/content/site";
import { useTranslations } from "next-intl";
import styles from "./Footer.module.css";

type Props = { locale: string };

export function Footer({ locale }: Props) {
  const t = useTranslations("footer");

  return (
    <footer className={styles.footer}>
      <div className={styles.wordmarkWrapper} role="img" aria-label="Axial Labs">
        <TerrainCanvas seed={7} scale={380} levels={22} step={6} alpha={0.8} survey />
        <span className={styles.wordmarkMeta} aria-hidden="true">
          <span>→ AL / Wordmark / v1.5</span>
          <span>Terrain · seed 0007</span>
        </span>
        <span className={styles.wordmark} aria-hidden="true">
          Axial Labs
        </span>
        <span className={styles.ruler} aria-hidden="true" />
      </div>

      <div className={styles.columns}>
        <div className={styles.col}>
          <p className={styles.colEyebrow}>{t("services_heading")}</p>
          <ul>
            <li>
              <a href={`#${SITE.anchors.services}`} className={styles.link}>
                {t("s_brand")}
              </a>
            </li>
            <li>
              <a href={`#${SITE.anchors.services}`} className={styles.link}>
                {t("s_product")}
              </a>
            </li>
            <li>
              <a href={`#${SITE.anchors.services}`} className={styles.link}>
                {t("s_tokens")}
              </a>
            </li>
            <li>
              <a href={`#${SITE.anchors.services}`} className={styles.link}>
                {t("s_automation")}
              </a>
            </li>
          </ul>
        </div>

        <div className={styles.col}>
          <p className={styles.colEyebrow}>{t("company_heading")}</p>
          <ul>
            <li>
              <a href="#" className={styles.link}>
                {t("c_work")}
              </a>
            </li>
            {/* <li><a href="#" className={styles.link}>{t("c_writing")}</a></li> */}
            <li>
              <a href={`#${SITE.anchors.about}`} className={styles.link}>
                {t("c_about")}
              </a>
            </li>
            <li>
              <a href={`#${SITE.anchors.contact}`} className={styles.link}>
                {t("c_contact")}
              </a>
            </li>
          </ul>
        </div>

        <div className={styles.col}>
          <p className={styles.colEyebrow}>{t("contact_heading")}</p>
          <ul>
            <li>
              <a href={`mailto:${SITE.email}`} className={styles.link}>
                {SITE.email}
              </a>
            </li>
            <li>
              <span className={styles.link}> Santa Fe, Argentina </span>
            </li>
            <li>
              <a
                href="https://instagram.com/axial.labs"
                className={styles.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <span className={styles.legal}>{t("legal")}</span>
        <div className={styles.bottomRight}>
          <LocaleSwitcher currentLocale={locale} />
          {process.env.NEXT_PUBLIC_VERSION && (
            <span className={styles.version}>v{process.env.NEXT_PUBLIC_VERSION}</span>
          )}
        </div>
      </div>
    </footer>
  );
}
