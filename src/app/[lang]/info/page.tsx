import { ExternalLink, MapPin, Phone } from "lucide-react";
import {
  HELPFUL_LINKS,
  LOCAL_SPOTS,
  OFFICIAL_CONTACTS,
} from "@/lib/content/info";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import styles from "./page.module.css";

export default async function InfoPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);

  return (
    <div className="container page-section">
      <div className="section-header">
        <div>
          <h1 className="section-title">{dict.info.title}</h1>
          <p className="section-subtitle">{dict.info.sub}</p>
        </div>
      </div>

      <div className="alert alert-info" style={{ marginBottom: "var(--space-8)" }}>
        <span>{dict.info.disclaimer}</span>
      </div>

      <section style={{ marginBottom: "var(--space-10)" }}>
        <h2 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
          {dict.info.officialTitle}
        </h2>
        <div className="grid-2">
          {OFFICIAL_CONTACTS.map((contact) => (
            <article key={contact.titleEn} className={styles.card}>
              <h3 className={styles.cardTitle}>
                {locale === "ar" ? contact.titleAr : locale === "fr" ? contact.titleFr : contact.titleEn}
              </h3>
              <p className={styles.cardText}>
                {locale === "ar" ? contact.detailAr : locale === "fr" ? contact.detailFr : contact.detailEn}
              </p>
              <div className={styles.meta}>
                {contact.phone && (
                  <span className={styles.metaItem} dir="ltr" style={{ alignSelf: "flex-start" }}>
                    <Phone size={15} color="var(--color-accent)" />
                    <a href={`tel:${contact.phone.replace(/[^\d]/g, "")}`}>
                      {contact.phone}
                    </a>
                  </span>
                )}
                {contact.address && (
                  <span className={styles.metaItem}>
                    <MapPin size={15} color="var(--color-primary)" />
                    <span>{contact.address}</span>
                  </span>
                )}
              </div>
              {contact.url && (
                <a
                  href={contact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.extLink}
                >
                  <span>{locale === "ar" ? "زيارة الموقع" : locale === "fr" ? "Accéder au site" : "Visit website"}</span>
                  <ExternalLink size={14} />
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: "var(--space-10)" }}>
        <h2 className="section-title">{dict.info.localSpotsTitle}</h2>
        <p className="section-subtitle" style={{ marginBottom: "var(--space-4)" }}>
          {dict.info.localSpotsNote}
        </p>
        <div className="grid-2">
          {LOCAL_SPOTS.map((spot) => (
            <article key={spot.name} className={styles.card}>
              <span className="badge badge-primary" style={{ alignSelf: "flex-start" }}>
                {locale === "ar" ? spot.typeAr : locale === "fr" ? spot.typeFr : spot.typeEn}
              </span>
              <h3 className={styles.cardTitle}>{spot.name}</h3>
              <p className={styles.cardText}>
                {locale === "ar" ? spot.noteAr : locale === "fr" ? spot.noteFr : spot.noteEn}
              </p>
              <div className="hint" style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                <MapPin size={14} />
                <span>{locale === "ar" ? spot.areaAr : locale === "fr" ? spot.areaFr : spot.areaEn}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
          {dict.info.linksTitle}
        </h2>
        <div className="grid-2">
          {HELPFUL_LINKS.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.linkCard}
            >
              <span>{locale === "ar" ? link.titleAr : locale === "fr" ? link.titleFr : link.titleEn}</span>
              <ExternalLink size={16} />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
