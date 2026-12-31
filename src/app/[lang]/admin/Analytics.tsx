import Link from "next/link";
import { and, count, gte, lt, sql, type AnyColumn } from "drizzle-orm";
import { getDb } from "@/db";
import { appVisits, communityPosts, events, listings, user } from "@/db/schema";
import { text } from "@/lib/boards";
import type { Locale } from "@/lib/i18n/config";
import s from "./admin.module.css";

export async function Analytics({ lang, range }: { lang: Locale; range?: string | string[] }) {
  const days = range === "7" || range === "90" ? Number(range) : 30;
  const end = new Date();
  const duration = days * 86400000;
  const start = new Date(end.getTime() - duration);
  const previous = new Date(start.getTime() - duration);
  const windowFor = (date: AnyColumn) => and(gte(date, previous), lt(date, end));
  const totals = (date: AnyColumn) => ({
    total: count(),
    current: sql<number>`count(*) filter (where ${gte(date, start)})`.mapWith(Number),
  });
  const db = getDb();
  const [[members], items, [calendar], [posts], visits] = await Promise.all([
    db.select(totals(user.createdAt)).from(user).where(windowFor(user.createdAt)),
    db.select({ type: listings.type, ...totals(listings.createdAt) }).from(listings)
      .where(windowFor(listings.createdAt)).groupBy(listings.type),
    db.select(totals(events.createdAt)).from(events).where(windowFor(events.createdAt)),
    db.select(totals(communityPosts.createdAt)).from(communityPosts).where(windowFor(communityPosts.createdAt)),
    db.select({
      ...totals(appVisits.createdAt),
      total: sql<number>`count(*) filter (where ${gte(appVisits.createdAt, previous)})`.mapWith(Number),
      lifetime: count(),
    }).from(appVisits).where(lt(appVisits.createdAt, end)).then(rows => rows[0]).catch(() => null),
  ]);
  const t = text(lang);
  const rows = [
    ...(visits ? [[t("App visits","زيارات التطبيق","Visites"), visits] as const] : []),
    [t("New members","أعضاء جدد","Nouveaux membres"), members],
    [t("Giveaways","الهدايا","Dons"), items.find(i => i.type === "giveaway")],
    [t("Requests","الطلبات","Demandes"), items.find(i => i.type === "request")],
    [t("Events","الفعاليات","Événements"), calendar],
    [t("Community posts","منشورات الجالية","Publications"), posts],
  ] as const;
  const peak = Math.max(1, ...rows.map(([, row]) => row?.current ?? 0));
  return <section className={s.panel + " " + s.analytics} id="analytics">
    <header>
      <h2>{t("Activity analytics","تحليلات النشاط","Analyse de l’activité")}</h2>
      <nav aria-label={t("Period","الفترة","Période")}>
        {[7,30,90].map(n => <Link key={n} href={`/${lang}/admin?days=${n}#analytics`}
          aria-current={days === n ? "true" : undefined}>
          {n.toLocaleString(lang)} {t("days",n===7?"أيام":"يومًا","jours")}
        </Link>)}
      </nav>
    </header>
    {visits ? <p>
      <strong>{t("Total visits","إجمالي الزيارات","Total des visites")} · {visits.lifetime.toLocaleString(lang)}</strong>
      {" — "}{t("A new visit starts after 30 minutes of inactivity.",
        "تبدأ زيارة جديدة بعد 30 دقيقة من عدم النشاط.",
        "Une nouvelle visite commence après 30 minutes d’inactivité.")}
    </p> : <p>{t("Visit data unavailable. Check visits-migration.sql.",
      "بيانات الزيارات غير متاحة. تحقق من visits-migration.sql.",
      "Données de visites indisponibles. Vérifiez visits-migration.sql.")}</p>}
    <p>{t("Signups and submissions, including posts awaiting approval. Compared with the preceding period of the same length.",
      "التسجيلات والمشاركات بما فيها ما ينتظر الموافقة، مقارنة بالفترة السابقة المماثلة.",
      "Inscriptions et publications, y compris celles en attente, comparées à la période précédente de même durée.")}</p>
    <table>
      <thead><tr><th>{t("Activity","النشاط","Activité")}</th><th>{t("Current","الحالية","Actuelle")}</th>
        <th>{t("Previous","السابقة","Précédente")}</th><th>{t("Change","التغير","Écart")}</th></tr></thead>
      <tbody>{rows.map(([label,row]) => {
        const current = row?.current ?? 0;
        const prior = (row?.total ?? 0) - current;
        return <tr key={label}>
          <th scope="row">{label}<span aria-hidden="true" style={{width: current / peak * 100 + "%"}}/></th>
          <td>{current.toLocaleString(lang)}</td><td>{prior.toLocaleString(lang)}</td>
          <td><bdi>{(current-prior).toLocaleString(lang,{signDisplay:"exceptZero"})}</bdi></td>
        </tr>;
      })}</tbody>
    </table>
  </section>;
}
