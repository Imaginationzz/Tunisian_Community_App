import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { communityPosts as posts, serviceReviewReports as reports, serviceReviews as reviews } from "@/db/schema";
import { getServerSession } from "@/lib/session";
import { roleFor } from "@/lib/roles";
import { reviewsReady } from "@/lib/review-data";
import { isLocale } from "@/lib/i18n/config";
import { text } from "@/lib/boards";
import { ReviewForm } from "@/components/ReviewForm";
import s from "@/components/Reviews.module.css";

export default async function Page({params}:{params:Promise<{lang:string}>}) {
  const {lang}=await params;
  const actor=(await getServerSession())?.user.id;
  if(!isLocale(lang)||roleFor(actor)!=="admin") notFound();
  const t=text(lang);
  if(!await reviewsReady()) return <p className="container">{t("Run the Phase 10 migration first.","نفّذ تحديث قاعدة البيانات للمرحلة العاشرة أولاً.","Exécutez la migration de la phase 10.")}</p>;
  const rows=await getDb().select({id:reviews.id,post:posts.id,title:posts.title,
    body:reviews.body,response:reviews.response,rating:reviews.rating,
    reasons:sql<string>`string_agg(${reports.reason}, ', ' order by ${reports.createdAt})`
  }).from(reports).innerJoin(reviews,eq(reports.reviewId,reviews.id))
    .innerJoin(posts,eq(posts.id,reviews.postId))
    .where(and(eq(reports.resolved,false),eq(reviews.hidden,false)))
    .groupBy(reviews.id,posts.id).orderBy(desc(sql`max(${reports.createdAt})`)).limit(30);
  const labels:Record<string,string>={
    spam:t("Spam","إعلانات مزعجة","Pourriel"),abuse:t("Abuse","إساءة","Abus"),
    misleading:t("Misleading","مضلل","Trompeur"),privacy:t("Private information","معلومات خاصة","Données privées"),
  };
  return <div className="container page-section"><div className={s.panel}>
    <Link href={"/"+lang+"/admin"}>{t("Dashboard","لوحة التحكم","Tableau de bord")}</Link>
    <h1>{t("Reported service reviews","بلاغات تقييمات الخدمات","Avis signalés")}</h1>
    {!rows.length&&<p>{t("No open reports.","لا توجد بلاغات مفتوحة.","Aucun signalement en attente.")}</p>}
    {rows.map(r=><article key={r.id} className={s.review}>
      <Link href={"/"+lang+"/community/services/"+r.post+"#reviews"}>{r.title}</Link>
      <strong>{r.reasons.split(", ").map(k=>labels[k]).join(" · ")}</strong>
      <p dir="auto">{r.rating}/5 · {r.body}</p>
      {r.response&&<p className={s.response} dir="auto">{r.response}</p>}
      <div className={s.row}>
        <ReviewForm action="hide" id={r.id} lang={lang}/>
        <ReviewForm action="dismiss" id={r.id} lang={lang}/>
      </div>
    </article>)}
  </div></div>;
}
