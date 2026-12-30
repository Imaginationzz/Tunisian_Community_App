import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
  MapPin,
  User,
} from "lucide-react";
import { EventOwnerActions } from "@/components/OwnerActions";
import detailStyles from "@/components/ListingDetail.module.css";
import { getAreaLabel, getEventCategoryLabel } from "@/lib/constants";
import { ShareListing } from "@/components/ShareListing";
import { formatDateTime, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getEventById } from "@/lib/queries";
import { getServerSession } from "@/lib/session";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);
  const BackIcon = locale === "ar" ? ArrowRight : ArrowLeft;

  const [{ item }, session] = await Promise.all([
    getEventById(id),
    getServerSession(),
  ]);

  if (!item) {
    notFound();
  }

  const isPast = new Date(item.startsAt).getTime() < Date.now();
  const isOwner = Boolean(session?.user && session.user.id === item.userId);
  const safeRsvpUrl =
    item.rsvpUrl &&
    (item.rsvpUrl.startsWith("https://") ||
      item.rsvpUrl.startsWith("http://") ||
      item.rsvpUrl.includes("@"))
      ? item.rsvpUrl.includes("@") && !item.rsvpUrl.startsWith("mailto:")
        ? `mailto:${item.rsvpUrl}`
        : item.rsvpUrl
      : null;

  return (
    <div className="container page-section">
      <Link href={`/${locale}/events`} className={detailStyles.backLink}>
        <BackIcon size={16} />
        <span>{dict.events.backToEvents}</span>
      </Link>

      <div className={detailStyles.layout}>
        <article className={detailStyles.mainCard}>
          <div className={detailStyles.body}>
            <div className={detailStyles.badges}>
              <span className={`badge ${isPast ? "badge-neutral" : "badge-success"}`}>
                {isPast ? dict.events.pastBadge : dict.events.upcomingBadge}
              </span>
              <span className="badge badge-accent">
                {getEventCategoryLabel(item.category, locale)}
              </span>
            </div>

            <h1 className={detailStyles.title}>{item.title}</h1>
            <ShareListing locale={locale} title={item.title}/>
            <p className={detailStyles.description}>{item.description}</p>
          </div>
        </article>

        <aside className={detailStyles.sideCard}>
          <h2 className={detailStyles.sideTitle}>{dict.board.detailsTitle}</h2>

          <div className={detailStyles.detailList}>
            <div className={detailStyles.detailRow}>
              <span className={detailStyles.detailLabel}>
                <Calendar size={14} />
                {dict.events.dateLabel}
              </span>
              <span className={detailStyles.detailValue}>
                {formatDateTime(item.startsAt, locale)}
              </span>
            </div>

            <div className={detailStyles.detailRow}>
              <span className={detailStyles.detailLabel}>
                <MapPin size={14} />
                {dict.events.locationLabel}
              </span>
              <span className={detailStyles.detailValue}>
                {item.location}
              </span>
            </div>

            <div className={detailStyles.detailRow}>
              <span className={detailStyles.detailLabel}>
                {dict.board.areaLabel}
              </span>
              <span className={detailStyles.detailValue}>
                {getAreaLabel(item.area, locale)}
              </span>
            </div>

            <div className={detailStyles.detailRow} style={{ borderBottom: "none", paddingBottom: 0 }}>
              <span className={detailStyles.detailLabel}>
                <User size={14} />
                {dict.events.organizerLabel}
              </span>
              <span className={detailStyles.detailValue}>{item.organizerName}</span>
            </div>
          </div>

          {safeRsvpUrl && (
            <a
              href={safeRsvpUrl}
              target={safeRsvpUrl.startsWith("http") ? "_blank" : undefined}
              rel={safeRsvpUrl.startsWith("http") ? "noopener noreferrer" : undefined}
              className="btn btn-primary"
            >
              <span>{dict.events.rsvpBtn}</span>
              <ExternalLink size={15} />
            </a>
          )}

          {isOwner && (
            <div className={detailStyles.ownerPanel}>
              <EventOwnerActions
                id={item.id}
                redirectAfterDelete={`/${locale}/events`}
                dict={dict}
              />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
