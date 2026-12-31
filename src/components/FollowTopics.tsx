"use client";
import { useState } from "react";
import { text } from "@/lib/boards";
import type { Locale } from "@/lib/i18n/config";
import { topics,topicName } from "@/lib/topics";
import { savePreferences } from "@/lib/save-preferences";
import styles from "./CommunityUpdates.module.css";

export function FollowTopics({lang,selected}:{lang:Locale;selected:string[]}) {
  const t=text(lang);
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  return <details className={styles.follow}>
    <summary>{t("Categories I follow","الفئات التي أتابعها","Mes catégories suivies")}</summary>
    <form onChange={()=>setStatus("")} onSubmit={async e=>{
      e.preventDefault();
      const data=new FormData(e.currentTarget);
      setBusy(true);
      const ok=await savePreferences(data).catch(()=>false);
      setBusy(false);
      setStatus(ok?t("Saved","تم الحفظ","Enregistré"):t("Could not save","تعذر الحفظ","Échec de l’enregistrement"));
    }}>
      <p>{t("Choose new posts for your inbox and enabled phone alerts.","اختر المنشورات الجديدة لإشعارات الحساب والهاتف.","Choisissez les nouveautés à recevoir dans votre boîte et sur votre téléphone.")}</p>
      <fieldset disabled={busy}>
        {topics.map(key=><label key={key}><input type="checkbox" name="topics" value={key} defaultChecked={selected.includes(key)}/>{topicName(key,lang)}</label>)}
      </fieldset>
      <button disabled={busy}>{t("Save preferences","حفظ التفضيلات","Enregistrer")}</button> <span role="status">{status}</span>
    </form>
  </details>;
}
