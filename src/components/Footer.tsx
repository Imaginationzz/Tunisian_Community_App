import { AppUpdates } from "./AppUpdates";
import { InstallApp } from "./InstallApp";
import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import styles from "./Footer.module.css";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div>
            <div className={styles.brandTitle}>{dict.brand.name}</div>
            <p className={styles.note}>{dict.brand.footerNote}</p>
            <InstallApp locale={locale}/>
            <AppUpdates locale={locale}/>
          </div>

          <div>
            <div className={styles.colTitle}>
              {locale === "ar" ? "الأقسام" : "Community"}
            </div>
            <div className={styles.links}>
              <Link href={`/${locale}/giveaways`}>{dict.nav.giveaways}</Link>
              <Link href={`/${locale}/requests`}>{dict.nav.requests}</Link>
              <Link href={`/${locale}/events`}>{dict.nav.events}</Link>
              <Link href={`/${locale}/post`}>{dict.nav.post}</Link>
            </div>
          </div>

          <div>
            <div className={styles.colTitle}>
              {locale === "ar" ? "الإرشاد والمعلومات" : "Guides & Info"}
            </div>
            <div className={styles.links}>
              <Link href={`/${locale}/newcomers`}>{dict.nav.newcomers}</Link>
              <Link href={`/${locale}/info`}>{dict.nav.info}</Link>
              <Link href={`/${locale}/account`}>{dict.nav.account}</Link>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>
            © {new Date().getFullYear()} {dict.brand.name} ·{" "}
            {locale === "ar" ? "Hometna Ottawa" : "أوتوا حومتنا"}
          </span>
          <span>
            {locale === "ar"
              ? "مبني بروح التضامن للجالية التونسية في أوتاوا"
              : "Built with solidarity for the Tunisian community in Ottawa"}
          </span>
        </div>
      </div>
    </footer>
  );
}
