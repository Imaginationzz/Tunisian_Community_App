import Link from "next/link";
import { Gift, HandHeart, MapPin, Tag } from "lucide-react";
import type { PublicListing } from "@/db/seed-data";
import {
  getAreaLabel,
  getCategoryLabel,
  getStatusLabel,
} from "@/lib/constants";
import { formatDate, type Locale } from "@/lib/i18n/config";
import styles from "./ListingCard.module.css";

interface ListingCardProps {
  item: PublicListing;
  locale: Locale;
}

export function ListingCard({ item, locale }: ListingCardProps) {
  const isRequest = item.type === "request";
  const href = `/${locale}/${isRequest ? "requests" : "giveaways"}/${item.id}`;

  const statusClass =
    item.status === "available"
      ? isRequest
        ? "badge-accent"
        : "badge-success"
      : item.status === "reserved"
      ? "badge-warning"
      : "badge-neutral";

  return (
    <Link href={href} className={styles.card}>
      <div className={`${styles.media} ${isRequest && !item.imageUrl ? styles.mediaRequest : ""}`}>
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt={item.title} className={styles.image} />
        ) : isRequest ? (
          <HandHeart size={36} strokeWidth={1.6} className={styles.placeholderRequest} />
        ) : (
          <Gift size={42} strokeWidth={1.5} className={styles.placeholderIcon} />
        )}
        <div className={styles.topBadges}>
          {item.featured && <span className="badge badge-accent">{locale === "ar" ? "مميز" : locale === "fr" ? "En vedette" : "Featured"}</span>}
          <span className={`badge ${statusClass}`}>
            {getStatusLabel(item.status, item.type, locale)}
          </span>
        </div>
      </div>

      <div className={styles.body}>
        <span className="badge badge-primary" style={{ alignSelf: "flex-start" }}>
          <Tag size={12} />
          {getCategoryLabel(item.category, locale)}
        </span>
        <h3 className={styles.title}>{item.title}</h3>
        {item.description && <p className={styles.desc}>{item.description}</p>}

        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <MapPin size={13} />
            {getAreaLabel(item.area, locale)}
          </span>
          <span>{formatDate(item.createdAt, locale)}</span>
        </div>
      </div>
    </Link>
  );
}
