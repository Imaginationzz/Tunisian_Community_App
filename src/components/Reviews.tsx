import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { text } from "@/lib/boards";
import { formatDateTime, type Locale } from "@/lib/i18n/config";
import { reviewFeed, reviewLimit, type Reputation } from "@/lib/review-data";
import { ReviewForm } from "./ReviewForm";
import s from "./Reviews.module.css";

export function Rating({stats,lang}:{stats?:Reputation;lang:Locale}) {
  if(!stats) return null;
  const t=text(lang);
  return <div className={s.row}>
    {stats.count?<span><b>★</b> <bdi>{stats.average.toFixed(1)} / 5</bdi> ({stats.count})</span>:
      <small>{t("No reviews yet","لا تقييمات بعد","Aucun avis")}</small>}
    {stats.verified&&<span className={s.badge}><BadgeCheck size={17}/>{t("Verified provider","مقدم خدمة موثّق","Prestataire vérifié")}</span>}
  </div>;
}

export async function Reviews({id,lang,viewer,admin,owner,active,stats,page}:{
  id:string;lang:Locale;viewer?:string;admin:boolean;owner:boolean;active:boolean;stats:Reputation;page:number;
}) {
  const t=text(lang);
  const {rows,contacted,reviewed}=await reviewFeed(id,viewer,admin,page);
  const path="/"+lang+"/community/services/"+id;
  return <section className={s.panel} id="reviews">
    <h2>{t("Service reviews","تقييمات الخدمة","Avis sur le service")} ({stats.count})</h2>
    {admin&&(stats.verified||(!owner&&active))&&<div>
      <small>{t("Verification applies to all this provider’s services.","يشمل التوثيق جميع خدمات هذا العضو.","La vérification couvre tous les services de ce membre.")}</small>
      <ReviewForm id={id} lang={lang} action={stats.verified?"revoke":"verify"}/>
    </div>}
    {!owner&&active&&!reviewed&&(contacted?<ReviewForm lang={lang} action="review" id={id}/>:
      <p>{t("Send the provider a private message here before leaving a review.","راسل مقدم الخدمة هنا على الخاص قبل إضافة تقييم.","Envoyez un message privé ici avant de laisser un avis.")}</p>)}
    {rows.slice(0,reviewLimit).map(r=><article key={r.id} className={s.review}>
      <div className={s.row}><strong dir="auto">{r.name}</strong>
        <b aria-label={r.rating+" / 5"}>{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</b>
        <small>{formatDateTime(r.date,lang)}</small>
        {r.hidden&&<strong>{t("Hidden","مخفي","Masqué")}</strong>}
      </div>
      <p dir="auto">{r.body}</p>
      {r.response&&<div className={s.response}>
        <strong>{t("Provider response","رد مقدم الخدمة","Réponse du prestataire")}</strong>
        <p dir="auto">{r.response}</p>
      </div>}
      {active&&!r.hidden&&owner&&!r.response&&<ReviewForm id={r.id} action="reply" lang={lang}/>}
      {active&&!r.hidden&&viewer&&(viewer!==r.reviewer||r.response)&&(r.reported?
        <small>{t("Report submitted","تم إرسال البلاغ","Signalement envoyé")}</small>:
        <ReviewForm id={r.id} action="report" lang={lang}/>)}
      {admin&&<ReviewForm id={r.id} action={r.hidden?"restore":"hide"} lang={lang}/>}
    </article>)}
    <div className={s.row}>
      {page>1&&<Link href={path+"?reviews="+(page-1)+"#reviews"}>{t("Newer","الأحدث","Plus récents")}</Link>}
      {rows.length>reviewLimit&&<Link href={path+"?reviews="+(page+1)+"#reviews"}>{t("Older","الأقدم","Plus anciens")}</Link>}
    </div>
  </section>;
}
