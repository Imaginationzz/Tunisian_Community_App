"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { text } from "@/lib/boards";
import type { Locale } from "@/lib/i18n/config";
import { submitReviewAction } from "@/lib/review-actions";
import s from "./Reviews.module.css";

type Action="review"|"report"|"reply"|"dismiss"|"hide"|"restore"|"verify"|"revoke";
export function ReviewForm({id,action,lang}:{id:string;action:Action;lang:Locale}) {
  const t=text(lang), router=useRouter();
  const [busy,setBusy]=useState(false), [failed,setFailed]=useState(false);
  const [rating,setRating]=useState(0);
  const label={
    review:t("Post review","انشر التقييم","Publier l’avis"),
    reply:t("Reply publicly","ردّ علني","Répondre publiquement"),
    report:t("Report","إبلاغ","Signaler"),
    hide:t("Hide review","إخفاء التقييم","Masquer l’avis"),
    restore:t("Restore review","استعادة التقييم","Rétablir l’avis"),
    dismiss:t("Dismiss reports","رفض البلاغات","Classer les signalements"),
    verify:t("Verify provider","توثيق مقدم الخدمة","Vérifier le prestataire"),
    revoke:t("Remove verification","إلغاء التوثيق","Retirer la vérification"),
  }[action];
  const form=<form className={s.form} onSubmit={async e=>{
    e.preventDefault();
    if(busy) return;
    if(["verify","revoke","hide","restore","dismiss"].includes(action)&&!confirm(label+"?")) return;
    const el=e.currentTarget;
    setBusy(true);setFailed(false);
    try {
      if(!await submitReviewAction(new FormData(el))) throw Error();
      el.reset();setRating(0);router.refresh();
    }catch{setFailed(true)}finally{setBusy(false)}
  }}>
    <input type="hidden" name="id" value={id}/>
    <input type="hidden" name="action" value={action}/>
    {action==="review"&&<fieldset className={s.stars}>
      <legend>{t("Your rating","تقييمك","Votre note")}</legend>
      {[1,2,3,4,5].map(n=><label key={n} data-on={n<=rating}>
        <input type="radio" name="rating" value={n} required aria-label={n+" / 5"} checked={rating===n} onChange={()=>setRating(n)}/>
        <span aria-hidden="true">★</span>
      </label>)}
    </fieldset>}
    {(action==="review"||action==="reply")&&<textarea dir="auto" name="body" rows={3} maxLength={1200} required aria-label={label}
      placeholder={t("Share your experience without private details","شارك تجربتك دون معلومات خاصة","Décrivez votre expérience sans détails privés")}/>}
    {action==="report"&&<select name="reason" required aria-label={label} defaultValue="">
      <option value="" disabled>{t("Select a reason","اختر السبب","Motif")}</option>
      <option value="spam">{t("Spam","إعلانات مزعجة","Pourriel")}</option>
      <option value="abuse">{t("Abuse","إساءة","Abus")}</option>
      <option value="privacy">{t("Private information","معلومات خاصة","Données privées")}</option>
      <option value="misleading">{t("Misleading","مضلل","Trompeur")}</option>
    </select>}
    <button className="btn btn-secondary btn-sm" disabled={busy}>{busy?"…":label}</button>
    {failed&&<small role="alert">{t("Could not save. Refresh and check your entry.","تعذّر الحفظ. حدّث الصفحة وراجع البيانات.","Échec. Actualisez la page et vérifiez votre saisie.")}</small>}
  </form>;
  return action==="report"||action==="reply"?<details><summary className={s.toggle}>{label}</summary>{form}</details>:form;
}
