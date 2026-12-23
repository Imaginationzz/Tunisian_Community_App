import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import type { PublicEvent } from "@/db/seed-data";
import { getEventCategoryLabel } from "@/lib/constants";
import { formatDateTime, type Locale } from "@/lib/i18n/config";
import styles from "./EventCard.module.css";

interface EventCardProps {
  event: PublicEvent;
  locale: Locale;
}

export function EventCard({ event, locale }: EventCardProps) {
  const dateObj = new Date(event.startsAt);
  const day = dateObj.getDate();
  const month = new Intl.DateTimeFormat(locale === "ar" ? "ar-TN" : "en-CA", {
    month: "short",
  }).format(dateObj);

  return (
    <Link href={`/${locale}/events/${event.id}`} className={styles.card}>
      <div className={styles.header}>
        <div className={styles.dateTile}>
          <div className={styles.dateDay}>{day}</div>
          <div className={styles.dateMonth}>{month}</div>
        </div>
        <div className={styles.titleWrap}>
          <span className="badge badge-accent" style={{ alignSelf: "flex-start" }}>
            {getEventCategoryLabel(event.category, locale)}
          </span>
          <h3 className={styles.title}>{event.title}</h3>
        </div>
      </div>

      <p className={styles.desc}>{event.description}</p>

      <div className={styles.meta}>
        <span className={styles.metaItem}>
          <Calendar size={13} />
          {formatDateTime(event.startsAt, locale)}
        </span>
        <span className={styles.metaItem}>
          <MapPin size={13} />
          {event.location}
        </span>
      </div>
    </Link>
  );
}
