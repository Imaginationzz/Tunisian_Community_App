import { count, desc, eq, gte, and } from "drizzle-orm";
import { Users, Gift, HandHeart, CalendarDays, CheckCircle, UserPlus } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db";
import { events, listings, user } from "@/db/schema";
import { getServerSession } from "@/lib/session";
import { roleFor } from "@/lib/roles";
import { isLocale } from "@/lib/i18n/config";
import styles from "./admin.module.css";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

async function loadOverview(lang: string) {
  const session = await getServerSession();
  if (!session?.user.id) redirect(`/${lang}/login`);
  if (roleFor(session.user.id) !== "admin") notFound();

  const db = getDb();
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const [members, joined, available, requests, donated, upcoming, recent] = await Promise.all([
    db.$count(user),
    db.$count(user, gte(user.createdAt, weekAgo)),
    db.$count(listings, and(eq(listings.type, "giveaway"), eq(listings.status, "available"))),
    db.$count(listings, and(eq(listings.type, "request"), eq(listings.status, "available"))),
    db.$count(listings, and(eq(listings.type, "giveaway"), eq(listings.status, "completed"))),
    db.$count(events, gte(events.startsAt, new Date())),
    db.select({ id: listings.id, title: listings.title, type: listings.type, date: listings.createdAt })
      .from(listings).orderBy(desc(listings.createdAt)).limit(6),
  ]);
  return { members, joined, available, requests, donated, upcoming, recent };
}

export default async function AdminPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const data = await loadOverview(lang);
  const ar = lang === "ar";
  const metrics = [
    [Users, ar ? "الأعضاء" : "Members", data.members],
    [UserPlus, ar ? "أعضاء جدد خلال ٧ أيام" : "New members in 7 days", data.joined],
    [CalendarDays, ar ? "الفعاليات القادمة" : "Upcoming events", data.upcoming],
    [Gift, ar ? "التبرعات المتاحة" : "Available giveaways", data.available],
    [HandHeart, ar ? "الطلبات المفتوحة" : "Open requests", data.requests],
    [CheckCircle, ar ? "التبرعات المكتملة" : "Completed giveaways", data.donated],
  ] as const;
  const date = new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeZone: "America/Toronto" });

  return (
    <div className="container page-section">
      <Link className={styles.back} href={`/${lang}/account`}>{ar ? "حسابي" : "My account"}</Link>
      <h1>{ar ? "لوحة الإدارة" : "Admin dashboard"}</h1>
      <dl className={styles.metrics}>
        {metrics.map(([Icon, label, value]) => (
          <div key={label}>
            <dt><Icon size={20} aria-hidden />{label}</dt>
            <dd>{value.toLocaleString(lang)}</dd>
          </div>
        ))}
      </dl>
      <section className={styles.panel}>
        <h2 className="section-title">{ar ? "أحدث الإعلانات" : "Latest listings"}</h2>
        {!data.recent.length && <p>{ar ? "لا توجد إعلانات بعد" : "No listings yet."}</p>}
        {data.recent.map(item => (
          <div key={item.id} className={styles.row}>
            <span>{item.type === "giveaway" ? (ar ? "تبرع" : "Giveaway") : (ar ? "طلب" : "Request")}</span>
            <strong dir="auto">{item.title}</strong>
            <time dateTime={item.date.toISOString()}>{date.format(item.date)}</time>
          </div>
        ))}
      </section>
    </div>
  );
}
