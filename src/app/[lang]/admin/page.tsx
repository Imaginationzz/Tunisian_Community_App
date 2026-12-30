import { and, desc, eq, gte, ilike, or } from "drizzle-orm";
import { reasons } from "@/lib/community";
import { Publishing } from "./Publishing";
import { Megaphone, Flag, Users, Gift, HandHeart, CalendarDays, CheckCircle, UserPlus, LayoutDashboard, ShieldCheck, ListFilter, EyeOff, Star, Search } from "lucide-react";
import Link from "next/link";
import { hub } from "@/lib/boards";
import { communityPosts } from "@/db/schema";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db";
import { events, listings, reports, user } from "@/db/schema";
import { getServerSession } from "@/lib/session";
import { roleFor } from "@/lib/roles";
import { getStatusLabel, type ListingType } from "@/lib/constants";
import { isLocale } from "@/lib/i18n/config";
import { Controls } from "./controls";
import { Analytics } from "./Analytics";
import styles from "./admin.module.css";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };
const size = 12;
type Params = Record<string, string | string[] | undefined>;

export default async function AdminPage({ params, searchParams }: {
  params: Promise<{ lang: string }>; searchParams: Promise<Params>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const session = await getServerSession();
  if (!session?.user.id) redirect(`/${lang}/login?next=/${lang}/admin`);
  if (roleFor(session.user.id) !== "admin") notFound();

  const ar = lang === "ar";
  const t = (en: string, arabic: string) => ar ? arabic : en;
  const tabs = [
    ["overview", t("Overview", "نظرة عامة"), LayoutDashboard],
    ["members", t("Members", "الأعضاء"), Users],
    ["listings", t("Listings", "الإعلانات"), ListFilter],
    ["reports", t("Reports", "البلاغات"), Flag],
    ["events", t("Events", "الفعاليات"), CalendarDays],
    ["announcements", t("Announcements", "التنبيهات"), Megaphone],
  ] as const;
  const query = await searchParams;
  const [tab, heading] = tabs.find(([key]) => key === query.tab) ?? tabs[0];
  const members = tab === "members";
  const reviewing = tab === "reports";
  const overview = tab === "overview";
  const q = !overview && typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const page = overview ? 1 : Math.max(1, Math.min(100000, Math.floor(Number(query.page) || 1)));
  const base = `/${lang}/admin`;
  const url = (section: string, filter = "", search = "", number = 1) =>
    base + "?" + new URLSearchParams({ tab: section, filter, q: search, page: String(number) });
  const date = new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeZone: "America/Toronto" });
  const db = getDb();
  const week = new Date(Date.now() - 7 * 86400000);
  const visible = eq(listings.hidden, false);
  const memberFilters = [
    ["new", t("New this week", "آخر ٧ أيام"), gte(user.createdAt, week)],
    ["active", t("Active", "نشط"), eq(user.suspended, false)],
    ["suspended", t("Suspended", "معلّق"), eq(user.suspended, true)],
  ] as const;
  const listingFilters = [
    ["giveaway", t("Giveaways", "التبرعات"), eq(listings.type, "giveaway")],
    ["request", t("Requests", "الطلبات"), eq(listings.type, "request")],
    ["available", t("Available giveaways", "التبرعات المتاحة"), and(visible, eq(listings.type, "giveaway"), eq(listings.status, "available"))],
    ["open", t("Open requests", "الطلبات المفتوحة"), and(visible, eq(listings.type, "request"), eq(listings.status, "available"))],
    ["completed", t("Completed giveaways", "التبرعات المكتملة"), and(visible, eq(listings.type, "giveaway"), eq(listings.status, "completed"))],
    ["hidden", t("Hidden", "مخفي"), eq(listings.hidden, true)],
    ["featured", t("Featured", "مميز"), eq(listings.featured, true)],
  ] as const;
  const reportFilters = [
    ["open", t("Pending", "قيد المراجعة"), eq(reports.status, "open")],
    ["resolved", t("Resolved", "تمت المعالجة"), eq(reports.status, "resolved")],
    ["dismissed", t("Dismissed", "مرفوضة"), eq(reports.status, "dismissed")],
  ] as const;
  const filters = reviewing ? reportFilters : members ? memberFilters : listingFilters;
  const selected = overview ? undefined : filters.find(([key]) => key === query.filter);
  const pattern = "%" + q.replace(/[\\%_]/g, "\\$&") + "%";
  const memberWhere = and(selected?.[2], q ? or(ilike(user.name, pattern), ilike(user.email, pattern)) : undefined);
  const listingWhere = and(selected?.[2], q ? or(ilike(listings.title, pattern), ilike(user.name, pattern)) : undefined,
    typeof query.owner === "string" && !overview && query.owner ? eq(listings.userId, query.owner) : undefined);

  const people = members ? await db.select({
    id: user.id, name: user.name, email: user.email, joined: user.createdAt, trusted: user.trusted, suspended: user.suspended,
    posts: db.$count(listings, eq(listings.userId, user.id)),
  }).from(user).where(memberWhere).orderBy(desc(user.createdAt), user.id)
    .limit(size + 1).offset((page - 1) * size) : [];
  const queue = reviewing ? await db.select({
    id: reports.id, listingId: listings.id, title: listings.title, type: listings.type,
    hidden: listings.hidden, reason: reports.reason, details: reports.details,
    status: reports.status, date: reports.createdAt, author: user.name,
  }).from(reports).innerJoin(listings, eq(listings.id, reports.listingId))
    .innerJoin(user, eq(user.id, listings.userId)).where(listingWhere)
    .orderBy(desc(eq(reports.status, "open")), desc(reports.createdAt), reports.id)
    .limit(size + 1).offset((page - 1) * size) : [];
  const posts = tab !== "listings" && !overview ? [] : await db.select({
    id: listings.id, name: user.name, title: listings.title, description: listings.description,
    type: listings.type, status: listings.status, hidden: listings.hidden, featured: listings.featured,
    date: listings.createdAt,
  }).from(listings).innerJoin(user, eq(listings.userId, user.id)).where(listingWhere)
    .orderBy(desc(listings.createdAt), listings.id).limit(overview ? 5 : size + 1).offset((page - 1) * size);
  const counts = overview ? await Promise.all([
    db.$count(user), db.$count(user, gte(user.createdAt, week)), db.$count(events, and(eq(events.status, "approved"), gte(events.startsAt, new Date()))),
    ...listingFilters.slice(2, 5).map(([, , condition]) => db.$count(listings, condition)),
  ]) : [];
  const cards = [
    [Users, t("Members", "الأعضاء"), url("members")],
    [UserPlus, t("New members in 7 days", "أعضاء جدد خلال ٧ أيام"), url("members", "new")],
    [CalendarDays, t("Upcoming events", "الفعاليات القادمة"), url("events", "approved")],
    [Gift, listingFilters[2][1], url("listings", "available")],
    [HandHeart, listingFilters[3][1], url("listings", "open")],
    [CheckCircle, listingFilters[4][1], url("listings", "completed")],
  ] as const;
  const owner = tab === "listings" && typeof query.owner === "string" ? query.owner : "";
  const paginate = (n: number) => url(tab, selected?.[0], q, n) + (owner ? "&owner=" + encodeURIComponent(owner) : "");
  const rows = reviewing ? queue : members ? people : posts;
  const waiting = await db.$count(events, eq(events.status, "pending"));
  const pending = await db.$count(reports, eq(reports.status, "open"));

  return (
    <div className={`container page-section ${styles.shell}`}>
      <aside className={styles.side}>
        <strong><ShieldCheck size={21} />{t("Admin dashboard", "لوحة الإدارة")}</strong>
        <nav aria-label={t("Admin", "الإدارة")}>
          {tabs.map(([key, label, Icon]) => <Link key={key} href={url(key)} aria-current={key === tab ? "page" : undefined}><Icon size={19}/>{label}{key === "events" && waiting > 0 && <b>({waiting})</b>}{key === "reports" && pending > 0 && <b>({pending})</b>}</Link>)}
          <Link href={"/"+lang+"/admin/reviews"}><Star size={19}/>{lang==="fr"?"Avis sur les services":t("Service reviews","\u062a\u0642\u064a\u064a\u0645\u0627\u062a \u0627\u0644\u062e\u062f\u0645\u0627\u062a")}</Link>
          <Link href={"/"+lang+"/community/manage?view=admin&status=pending"}><ListFilter size={19}/>{hub[lang]} ({await db.$count(communityPosts,eq(communityPosts.status,"pending"))})</Link>
        </nav>
        <Link href={`/${lang}/account`}>{t("My account", "حسابي")}</Link>
      </aside>
      <div className={styles.content}>
        <h1>{heading}</h1>
        {overview && <div className={styles.metrics}>
          {cards.map(([Icon, label, href], i) => <Link key={href} href={href}>
            <Icon size={21}/><strong>{counts[i].toLocaleString(lang)}</strong><span>{label}</span>
          </Link>)}
        </div>}
        {overview && <Analytics lang={lang} range={query.days}/>}
        {tab === "events" || tab === "announcements" ?
          <Publishing lang={lang} tab={tab} page={page} filter={typeof query.filter === "string" ? query.filter : ""}/> :
        <section className={styles.panel}>
          {overview ? <header><h2>{t("Latest listings", "أحدث الإعلانات")}</h2>
            <Link href={url("listings")}>{t("View all", "عرض الكل")}</Link></header> :
            <form className={styles.search} action={base}>
              <input type="hidden" name="tab" value={tab}/>
              {owner && <input type="hidden" name="owner" value={owner}/>}
              <input key={q} type="search" name="q" maxLength={120} defaultValue={q} aria-label={t("Search", "بحث")}
                placeholder={members ? t("Name or email", "الاسم أو البريد الإلكتروني") : t("Listing or author", "العنوان أو الناشر")}/>
              <select key={selected?.[0] ?? ""} name="filter" aria-label={t("Filter", "تصفية")} defaultValue={selected?.[0] ?? ""}>
                <option value="">{t("All", "الكل")}</option>
                {filters.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
              <button className="btn btn-primary btn-sm"><Search size={16}/>{t("Search", "بحث")}</button>
              {(owner || q || selected) && <Link href={url(tab)}>{t("Clear filters", "إلغاء التصفية")}</Link>}
            </form>}
          {owner && <p>{t("Showing one member’s listings", "إعلانات عضو واحد")}</p>}
          {!rows.length && <p>{t("No results found.", "لا توجد نتائج.")}</p>}
          {queue.slice(0, size).map(report => (
            <article key={report.id} className={styles.row}>
              <div>
                <small>{reportFilters.find(([key]) => key === report.status)?.[1]} · {date.format(report.date)}</small>
                <h3>{reasons[report.reason as keyof typeof reasons]?.[lang === "fr" ? "en" : lang] ?? report.reason}</h3>
                {report.details && <p dir="auto">{report.details}</p>}
                <small>{report.author} · </small>
                {report.hidden ? <span>{report.title} · {t("Hidden", "مخفي")}</span> :
                  <Link href={`/${lang}/${report.type === "request" ? "requests" : "giveaways"}/${report.listingId}`}>{report.title}</Link>}
              </div>
              {report.status === "open" && <div className={styles.controls}>
                {!report.hidden && <Controls ar={ar} id={report.listingId} name={report.title} options={["hide"]}/>}
                <Controls ar={ar} id={report.id} name={report.title} options={["resolve", "dismiss"]}/>
              </div>}
            </article>
          ))}
          {people.slice(0, size).map(person => {
            const admin = roleFor(person.id) === "admin";
            return <article className={styles.row} key={person.id}>
              <div>
                <strong dir="auto">{person.name}</strong> · {admin ? t("Admin", "مسؤول") : person.suspended ? t("Suspended", "معلّق") : t("Active", "نشط")}
                <p dir="auto">{person.email}</p>
                <small>{t("Joined", "انضم في")} {date.format(person.joined)} · <Link href={url("listings") + "&owner=" + encodeURIComponent(person.id)}>{t("Listings", "الإعلانات")} ({person.posts})</Link></small>
              </div>
              {(!admin || person.suspended) && <Controls ar={ar} id={person.id} name={person.email} options={person.suspended ? ["reactivate"] : [person.trusted ? "untrust" : "trust", "suspend"]}/>}
            </article>;
          })}
          {posts.slice(0, size).map(post => {
            const giveaway = post.type === "giveaway";
            return <article className={styles.row} key={post.id}>
              <div>
                <small>{giveaway ? t("Giveaway", "تبرع") : t("Request", "طلب")} · {getStatusLabel(post.status, post.type as ListingType, lang)}</small>
                {post.hidden && <span><EyeOff size={14}/> {t("Hidden", "مخفي")}</span>}
                {post.featured && <span><Star size={14}/> {t("Featured", "مميز")}</span>}
                <h3 dir="auto">{post.hidden ? post.title : <Link href={`/${lang}/${giveaway ? "giveaways" : "requests"}/${post.id}`}>{post.title}</Link>}</h3>
                <small><bdi>{post.name}</bdi> · {date.format(post.date)}</small>
                {!overview && post.description && <details><summary>{t("Description", "الوصف")}</summary><p dir="auto">{post.description}</p></details>}
              </div>
              {!overview && <Controls ar={ar} id={post.id} name={post.title} description={post.description} giveaway={giveaway}
                options={post.hidden ? ["edit", "restore", "remove"] : giveaway && post.status === "available"
                  ? ["edit", post.featured ? "unfeature" : "feature", "hide"] : ["edit", "hide"]}/>}
            </article>;
          })}
          {!overview && (page > 1 || rows.length > size) && <footer>
            {page > 1 && <Link href={paginate(page - 1)}>{t("Previous", "السابق")}</Link>}
            {page.toLocaleString(lang)}
            {rows.length > size && <Link href={paginate(page + 1)}>{t("Next", "التالي")}</Link>}
          </footer>}
        </section>}
      </div>
    </div>
  );
}
