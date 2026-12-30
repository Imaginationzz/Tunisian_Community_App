import { ShareListing } from "./ShareListing";
import { ListingMemberPanel } from "./ListingMemberPanel";
import { Threads } from "./Threads";
import { Gallery } from "./Gallery";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  HandHeart,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Tag,
  User,
} from "lucide-react";
import type { PublicListing } from "@/db/seed-data";
import {
  getAreaLabel,
  getCategoryLabel,
  getConditionLabel,
  getMailtoHref,
  getStatusLabel,
  getWhatsAppHref,
} from "@/lib/constants";
import { formatDate, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { ListingOwnerActions } from "./OwnerActions";
import styles from "./ListingDetail.module.css";

interface ListingDetailViewProps {
  item: PublicListing;
  locale: Locale;
  dict: Dictionary;
  viewer?: string;
  isOwner: boolean;
}

export function ListingDetailView({
  item,
  locale,
  dict,
  viewer,
  isOwner,
}: ListingDetailViewProps) {
  const isRequest = item.type === "request";
  const backHref = `/${locale}/${isRequest ? "requests" : "giveaways"}`;
  const BackIcon = locale === "ar" ? ArrowRight : ArrowLeft;
  const whatsappHref = getWhatsAppHref(item.contactInfo);
  const mailtoHref = getMailtoHref(item.contactInfo);

  const statusClass =
    item.status === "available"
      ? isRequest
        ? "badge-accent"
        : "badge-success"
      : item.status === "reserved"
      ? "badge-warning"
      : "badge-neutral";

  return (
    <div className="container page-section">
      <Link href={backHref} className={styles.backLink}>
        <BackIcon size={16} />
        <span>
          {isRequest ? dict.board.backToRequests : dict.board.backToGiveaways}
        </span>
      </Link>

      <div className={styles.layout}>
        <article className={styles.mainCard}>
          <div className={`${styles.media} ${isRequest && !item.imageUrl ? styles.mediaRequest : ""}`}>
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <Gallery title={item.title} locale={locale} photos={item.photos?.length ? item.photos : [item.imageUrl]}/>
            ) : isRequest ? (
              <HandHeart size={48} strokeWidth={1.5} color="var(--color-accent)" opacity={0.6} />
            ) : (
              <Gift size={56} strokeWidth={1.4} color="var(--color-primary)" opacity={0.45} />
            )}
          </div>

          <div className={styles.body}>
            <div className={styles.badges}>
              <span className={`badge ${statusClass}`}>
                {getStatusLabel(item.status, item.type, locale)}
              </span>
              <span className="badge badge-primary">
                <Tag size={12} />
                {getCategoryLabel(item.category, locale)}
              </span>
            </div>

            <h1 className={styles.title}>{item.title}</h1>
            <ShareListing locale={locale} title={item.title}/>
            {item.description && <p className={styles.description}>{item.description}</p>}
          </div>
        </article>

        <aside className={styles.sideCard}>
          <h2 className={styles.sideTitle}>{dict.board.detailsTitle}</h2>

          <div className={styles.detailList}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>
                <MapPin size={14} />
                {dict.board.areaLabel}
              </span>
              <span className={styles.detailValue}>
                {getAreaLabel(item.area, locale)}
              </span>
            </div>

            {!isRequest && (
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  {dict.board.conditionLabel}
                </span>
                <span className={styles.detailValue}>
                  {getConditionLabel(item.condition, locale)}
                </span>
              </div>
            )}

            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>
                <User size={14} />
                {dict.board.postedBy}
              </span>
              <Link href={`/${locale}/members/${encodeURIComponent(item.userId)}`} className={styles.detailValue}>{item.authorName}</Link>
            </div>

            <div className={styles.detailRow} style={{ borderBottom: "none", paddingBottom: 0 }}>
              <span className={styles.detailLabel}>
                {locale === "ar" ? "تاريخ النشر" : locale === "fr" ? "Publié le" : "Posted"}
              </span>
              <span className={styles.detailValue}>
                {formatDate(item.createdAt, locale)}
              </span>
            </div>
          </div>

          <ListingMemberPanel id={item.id} viewer={viewer} owner={item.userId} locale={locale}/>
          {viewer && <Threads listing={item.id} viewer={viewer} locale={locale}/>}
          {item.contactInfo && <div className={styles.contactBox}>
            <div style={{ fontWeight: 700, fontSize: "var(--text-sm)" }}>
              {dict.board.contactTitle}
            </div>
            <div className={styles.contactValue}>{item.contactInfo}</div>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={16} />
                <span>{dict.board.whatsappBtn}</span>
              </a>
            )}
            {mailtoHref && (
              <a href={mailtoHref} className="btn btn-secondary">
                <Mail size={16} />
                <span>{dict.board.emailBtn}</span>
              </a>
            )}
            <div className="hint" style={{ display: "flex", gap: "0.4rem", alignItems: "flex-start" }}>
              <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{dict.board.contactSafety}</span>
            </div>
          </div>}

          {isOwner && (
            <div className={styles.ownerPanel}>
              <div style={{ fontWeight: 700, fontSize: "var(--text-sm)" }}>
                {locale === "ar" ? "إدارة إعلانك" : locale === "fr" ? "Gérer votre annonce" : "Manage your listing"}
              </div>
              <ListingOwnerActions
                id={item.id}
                currentStatus={item.status}
                redirectAfterDelete={backHref}
                dict={dict}
              />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
