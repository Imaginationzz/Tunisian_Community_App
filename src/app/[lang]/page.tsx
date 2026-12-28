import { boards,hub } from "@/lib/boards";
import boardStyle from "./community/board.module.css";
import { Announcements } from "@/components/CommunityUpdates";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Compass,
  Gift,
  Globe,
  HandHeart,
  Home,
  Info,
  MapPin,
  Plus,
  Snowflake,
} from "lucide-react";
import { EventCard } from "@/components/EventCard";
import { ListingCard } from "@/components/ListingCard";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getEvents, getListings } from "@/lib/queries";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);
  const ArrowIcon = locale === "ar" ? ArrowLeft : ArrowRight;

  const [giveawaysRes, requestsRes, eventsRes] = await Promise.all([
    getListings({ type: "giveaway", limit: 3 }),
    getListings({ type: "request", limit: 3 }),
    getEvents(3),
  ]);

  return (
    <>
      <Announcements locale={locale}/>
      <section className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <div>
            <span className={styles.heroBadge}>{dict.home.heroBadge}</span>
            <h1 className={styles.heroTitle}>{dict.home.heroTitle}</h1>
            <p className={styles.heroSubtitle}>{dict.home.heroSubtitle}</p>

            <div className={styles.heroCtas}>
              <Link href={`/${locale}/post?type=giveaway`} className="btn btn-accent btn-lg">
                <Plus size={18} />
                <span>{dict.home.ctaGiveaway}</span>
              </Link>
              <Link href={`/${locale}/giveaways`} className="btn btn-primary btn-lg">
                <span>{dict.home.ctaBrowse}</span>
                <ArrowIcon size={18} />
              </Link>
              <Link href={`/${locale}/newcomers`} className="btn btn-secondary btn-lg">
                <span>{dict.home.ctaNewcomers}</span>
              </Link>
            </div>

            <div className={styles.statsRow}>
              <span className={styles.statItem}>
                <Gift size={16} color="var(--color-accent)" />
                {dict.home.statFree}
              </span>
              <span className={styles.statItem}>
                <Globe size={16} color="var(--color-primary)" />
                {dict.home.statBilingual}
              </span>
              <span className={styles.statItem}>
                <MapPin size={16} color="var(--color-success)" />
                {dict.home.statLocal}
              </span>
            </div>
          </div>

          <div className={styles.heroCard}>
            <Link href={`/${locale}/giveaways`} className={styles.heroCardItem}>
              <span className={`${styles.iconBox} ${styles.iconBlue}`}>
                <Gift size={20} />
              </span>
              <div>
                <strong>{dict.nav.giveaways}</strong>
                <div className="hint">{dict.home.recentGiveawaysSub}</div>
              </div>
            </Link>
            <Link href={`/${locale}/requests`} className={styles.heroCardItem}>
              <span className={`${styles.iconBox} ${styles.iconCoral}`}>
                <HandHeart size={20} />
              </span>
              <div>
                <strong>{dict.nav.requests}</strong>
                <div className="hint">{dict.home.recentRequestsSub}</div>
              </div>
            </Link>
            <Link href={`/${locale}/events`} className={styles.heroCardItem}>
              <span className={`${styles.iconBox} ${styles.iconGreen}`}>
                <Calendar size={20} />
              </span>
              <div>
                <strong>{dict.nav.events}</strong>
                <div className="hint">{dict.home.upcomingEventsSub}</div>
              </div>
            </Link>
          </div>
        </div>
      </section>
      <nav className={"container "+boardStyle.shortcuts} aria-label={hub[locale]}>
        <Link href={"/"+locale+"/community"}>{hub[locale]}</Link>
        {(["jobs","housing","rides"] as const).map(key=><Link key={key} href={"/"+locale+"/community/"+key}>{boards[key].name[locale]}</Link>)}
      </nav>

      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{dict.home.recentGiveawaysTitle}</h2>
              <p className="section-subtitle">{dict.home.recentGiveawaysSub}</p>
            </div>
            <Link href={`/${locale}/giveaways`} className="btn btn-secondary btn-sm">
              <span>{dict.home.viewAll}</span>
              <ArrowIcon size={14} />
            </Link>
          </div>
          <div className="grid-3">
            {giveawaysRes.items.map((item) => (
              <ListingCard key={item.id} item={item} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      <section className={`page-section ${styles.altSection}`}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{dict.home.recentRequestsTitle}</h2>
              <p className="section-subtitle">{dict.home.recentRequestsSub}</p>
            </div>
            <Link href={`/${locale}/requests`} className="btn btn-secondary btn-sm">
              <span>{dict.home.viewAll}</span>
              <ArrowIcon size={14} />
            </Link>
          </div>
          <div className="grid-3">
            {requestsRes.items.map((item) => (
              <ListingCard key={item.id} item={item} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{dict.home.upcomingEventsTitle}</h2>
              <p className="section-subtitle">{dict.home.upcomingEventsSub}</p>
            </div>
            <Link href={`/${locale}/events`} className="btn btn-secondary btn-sm">
              <span>{dict.home.viewAll}</span>
              <ArrowIcon size={14} />
            </Link>
          </div>
          <div className="grid-3">
            {eventsRes.items.map((event) => (
              <EventCard key={event.id} event={event} locale={locale} />
            ))}
          </div>
        </div>
      </section>

      <section className={`page-section ${styles.altSection}`}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{dict.home.guidesTitle}</h2>
              <p className="section-subtitle">{dict.home.guidesSub}</p>
            </div>
            <Link href={`/${locale}/newcomers`} className="btn btn-secondary btn-sm">
              <Compass size={14} />
              <span>{dict.nav.newcomers}</span>
            </Link>
          </div>
          <div className="grid-3">
            <Link href={`/${locale}/newcomers`} className={styles.guideCard}>
              <span className={`${styles.iconBox} ${styles.iconBlue}`}>
                <Home size={20} />
              </span>
              <h3 className={styles.guideTitle}>{dict.home.guideCard1Title}</h3>
              <p className={styles.guideDesc}>{dict.home.guideCard1Desc}</p>
            </Link>
            <Link href={`/${locale}/newcomers`} className={styles.guideCard}>
              <span className={`${styles.iconBox} ${styles.iconCoral}`}>
                <Snowflake size={20} />
              </span>
              <h3 className={styles.guideTitle}>{dict.home.guideCard2Title}</h3>
              <p className={styles.guideDesc}>{dict.home.guideCard2Desc}</p>
            </Link>
            <Link href={`/${locale}/info`} className={styles.guideCard}>
              <span className={`${styles.iconBox} ${styles.iconGreen}`}>
                <Info size={20} />
              </span>
              <h3 className={styles.guideTitle}>{dict.home.guideCard3Title}</h3>
              <p className={styles.guideDesc}>{dict.home.guideCard3Desc}</p>
            </Link>
          </div>

          <div className={styles.ctaBanner}>
            <h2 className={styles.ctaBannerTitle}>{dict.home.bottomCtaTitle}</h2>
            <p className={styles.ctaBannerSub}>{dict.home.bottomCtaSub}</p>
            <div style={{ marginTop: "var(--space-6)" }}>
              <Link href={`/${locale}/post?type=giveaway`} className="btn btn-accent btn-lg">
                <Plus size={18} />
                <span>{dict.home.bottomCtaBtn}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
