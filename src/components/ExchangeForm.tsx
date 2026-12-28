"use client";
import { useState } from "react";
import { exchange } from "@/lib/exchange-action";
import type { Locale } from "@/lib/i18n/config";
import styles from "./Exchange.module.css";

export function ExchangeForm({ action, listing, member, locale }: {
  action: "join" | "leave" | "choose" | "message"; listing: string; member: string; locale: Locale;
}) {
  const [busy,setBusy] = useState(false);
  const [failed,setFailed] = useState(false);
  const t = (en:string, ar:string, fr:string) => ({ en,ar,fr })[locale];
  const label = {
    join: t("I'm interested","أنا مهتم","Ça m’intéresse"),
    leave: t("Withdraw interest","سحب الطلب","Retirer ma demande"),
    choose: t("Reserve for this member","احجز لهذا العضو","Réserver pour ce membre"),
    message: t("Send privately","إرسال خاص","Envoyer en privé"),
  }[action];
  return <form className={styles.form} onSubmit={async e => {
    e.preventDefault();
    if (busy || (action === "choose" && !confirm(label+"?"))) return;
    const target = e.currentTarget;
    const data = new FormData(target);
    data.set("listing",listing);
    data.set("member",member);
    data.set("action",action);
    setBusy(true);
    setFailed(false);
    try {
      if (await exchange(data)) target.reset();
      else setFailed(true);
    } catch { setFailed(true); }
    finally { setBusy(false); }
  }}>
    {action === "message" && <textarea name="body" className="textarea" aria-label={label} dir="auto" required maxLength={1200} rows={2}/>}
    <button disabled={busy} className="btn btn-primary btn-sm">{busy ? "…" : label}</button>
    {failed && <small role="alert">{t("Check your input and refresh.","تحقق من البيانات وحدّث الصفحة.","Vérifiez les données et actualisez la page.")}</small>}
  </form>;
}
