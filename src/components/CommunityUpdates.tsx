import { pushKey } from "@/lib/push";
import { PushToggle } from "./PushToggle";
import { InboxLink, InboxRead } from "./InboxRead";
import Link from "next/link";
import { Bell, Megaphone } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { FollowTopics } from "./FollowTopics";
import { defaults, isTopic, topicPath, topicName } from "@/lib/topics";
import { preferencesReady } from "@/lib/preferences";
import { notificationPreferences } from "@/db/schema";
import { getDb, isDatabaseConfigured } from "@/db";
import { announcements, notifications } from "@/db/schema";
import { activeAnnouncements, inboxFor } from "@/lib/inbox";
import { markRead } from "@/lib/engagement-actions";
import { formatDateTime, type Locale } from "@/lib/i18n/config";
import styles from "./CommunityUpdates.module.css";

export async function getAnnouncements() {
  if (!isDatabaseConfigured()) return [];
  return getDb().select().from(announcements).where(activeAnnouncements())
    .orderBy(desc(announcements.createdAt));
}

export function Announcements({ locale, rows }: {
  locale: Locale;
  rows: Awaited<ReturnType<typeof getAnnouncements>>;
}) {
  if (!rows.length) return null;
  return <aside className={`container ${styles.banner}`}>
    <h2><Megaphone size={19}/>{locale === "ar" ? "تنبيهات المجتمع" : locale === "fr" ? "Annonces communautaires" : "Community announcements"}</h2>
    {rows.map(row => <p key={row.id} dir="auto">{row[locale === "fr" ? "en" : locale]}</p>)}
  </aside>;
}

export async function Inbox({ userId, locale, page }: { userId: string; locale: Locale; page: number }) {
  const ar = locale === "ar";
  const publicKey = pushKey();
  const size = 8;
  const ready = await preferencesReady();
  const [preferences] = ready ? await getDb().select().from(notificationPreferences)
    .where(eq(notificationPreferences.userId,userId)) : [];
  const rows = await getDb().select().from(notifications).where(inboxFor(userId))
    .orderBy(desc(notifications.createdAt), notifications.id).limit(size + 1).offset((page - 1) * size);
  const href = (n: number) => `/${locale}/account?inbox=${n}#inbox`;
  return <section id="inbox" className={styles.inbox}>
    <InboxRead ids={rows.slice(0,size).filter(row => !row.seen).map(row => row.id)}/>
    <header>
      <h2><Bell size={21}/>{ar ? "الإشعارات" : "Notifications"}</h2>
      {!!rows.length && <form action={markRead}>
        <button name="id" value="all">{ar ? "تحديد الكل كمقروء" : locale === "fr" ? "Tout marquer comme lu" : "Mark all as read"}</button>
      </form>}
    </header>
    {publicKey && <PushToggle userId={userId} locale={locale} publicKey={publicKey}/>}
    {ready && <FollowTopics lang={locale} selected={preferences?.topics ?? defaults}/>}
    {!rows.length && <p>{ar ? "لا توجد إشعارات." : locale === "fr" ? "Aucune notification." : "No notifications yet."}</p>}
    {rows.slice(0,size).map(row => <article key={row.id} data-unread={!row.seen}>
      <div><p dir="auto">{inboxMessage(row, locale)}</p><small>{formatDateTime(row.createdAt,locale)}</small></div>
      {!row.seen && <form action={markRead}>
        <button name="id" value={row.id}>{ar ? "تمت القراءة" : locale === "fr" ? "Marquer comme lu" : "Mark as read"}</button>
      </form>}
    </article>)}
    <footer>
      {page > 1 && <Link href={href(page-1)}>{ar ? "السابق" : locale === "fr" ? "Précédent" : "Previous"}</Link>}
      {rows.length > size && <Link href={href(page+1)}>{ar ? "التالي" : locale === "fr" ? "Suivant" : "Next"}</Link>}
    </footer>
  </section>;
}

function inboxMessage(row: { id: string; en: string; ar: string; seen: boolean }, locale: Locale) {
  const message = locale === "ar" ? row.ar : row.en;
  const review = /^(review-event|review-post):/.exec(row.id);
  if (review) {
    const event = review[1] === "review-event";
    const queue = event ? "/admin?tab=events&filter=pending" : "/community/manage?view=admin&status=pending";
    const french = event ? "Événement à approuver" : "Publication à approuver";
    return <InboxLink id={row.seen ? undefined : row.id} href={"/" + locale + queue}>
      {locale === "fr" ? row.en.replace(/^[^·]+/, french + " ") : message}
    </InboxLink>;
  }
  const match = /^([a-z]+):([\w-]+):/.exec(row.id);
  if (!match || !isTopic(match[1])) return message;
  const [, kind, id] = match;
  const french = kind === "events" ? "Nouvel événement" : kind==="giveaways"?"Nouveau don":topicName(match[1],"fr");
  return <InboxLink id={row.seen ? undefined : row.id} href={`/${locale}/${topicPath(match[1])}/${id}`}>
    {locale === "fr" ? row.en.replace(/^[^·]+/, french + " ") : message}
  </InboxLink>;
}
