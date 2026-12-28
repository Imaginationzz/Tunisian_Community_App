import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { events, announcements, user } from "@/db/schema";
import { formatDateTime, type Locale } from "@/lib/i18n/config";
import { PublishingForm } from "./PublishingForm";
import styles from "./admin.module.css";

export async function Publishing({ lang, tab, page, filter }: {
  lang: Locale; tab: "events" | "announcements"; page: number; filter: string;
}) {
  const db = getDb();
  const ar = lang === "ar";
  const size = 10;
  const offset = (page - 1) * size;
  const labels = {
    pending: ar ? "قيد المراجعة" : "Pending",
    approved: ar ? "مقبولة" : "Approved",
    rejected: ar ? "مرفوضة" : "Rejected",
    cancelled: ar ? "ملغاة" : "Cancelled",
  };
  const selected = Object.hasOwn(labels, filter) ? filter : "";
  const list = tab === "events" ? await db.select({ event: events, author: user.name })
    .from(events).innerJoin(user, eq(events.userId, user.id))
    .where(selected ? eq(events.status, selected) : undefined)
    .orderBy(desc(eq(events.status, "pending")), desc(events.createdAt), events.id)
    .limit(size + 1).offset(offset) : [];
  const notices = tab === "announcements" ? await db.select().from(announcements)
    .orderBy(desc(announcements.createdAt), announcements.id).limit(size + 1).offset(offset) : [];
  const href = (n: number, status = selected) => `/${lang}/admin?tab=${tab}&filter=${status}&page=${n}`;
  const count = list.length + notices.length;
  return <section className={styles.panel}>
    {tab === "events" ? <nav className={styles.filters}>
      {Object.entries({ "": ar ? "الكل" : "All", ...labels }).map(([key,label]) =>
        <Link key={key} aria-current={selected === key ? "page" : undefined} href={href(1,key)}>{label}</Link>)}
    </nav> : <PublishingForm lang={lang} options={["publish"]}/>}
    {list.slice(0,size).map(({ event, author }) => {
      const approved = event.status === "approved";
      const pending = event.status === "pending";
      return <article className={styles.entry} key={event.id}>
        <small>{labels[event.status as keyof typeof labels]} · {author} · {formatDateTime(event.startsAt,lang)}</small>
        <h3 dir="auto">{event.title}</h3>
        <p dir="auto">{event.description}</p>
        <p dir="auto">{event.location}</p>
        {event.rsvpUrl && <small dir="ltr">{event.rsvpUrl}</small>}
        {pending && <PublishingForm lang={lang} id={event.id} options={["approve","reject"]}/>}
        {approved && <PublishingForm lang={lang} id={event.id}
          options={event.featured ? ["unfeature","cancel"] : event.startsAt > new Date() ? ["feature","cancel"] : ["cancel"]}/>}
        {(approved || pending) && <details>
          <summary>{ar ? "تعديل الفعالية" : "Edit event"}</summary>
          <PublishingForm key={event.updatedAt.toISOString()} lang={lang} id={event.id} options={["edit"]} event={event}/>
        </details>}
      </article>;
    })}
    {notices.slice(0,size).map(item => <article key={item.id} className={styles.entry}>
      <p dir="rtl">{item.ar}</p><p dir="ltr">{item.en}</p>
      <small>{!item.active ? (ar ? "مسحوب" : "Withdrawn") : item.expiresAt <= new Date() ? (ar ? "منتهي" : "Expired") :
        (ar ? "ينتهي في " : "Expires ") + formatDateTime(item.expiresAt,lang)}</small>
      {item.active && item.expiresAt > new Date() && <PublishingForm lang={lang} options={["withdraw"]} id={item.id}/>}
    </article>)}
    {!count && <p>{ar ? "لا توجد نتائج." : "No results yet."}</p>}
    {(page > 1 || count > size) && <footer>
      {page > 1 && <Link href={href(page-1)}>{ar ? "السابق" : "Previous"}</Link>}
      {count > size && <Link href={href(page+1)}>{ar ? "التالي" : "Next"}</Link>}
    </footer>}
  </section>;
}
