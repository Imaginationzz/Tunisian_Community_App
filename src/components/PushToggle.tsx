"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import { BellRing } from "lucide-react";
import { text } from "@/lib/boards";
import styles from "./PushToggle.module.css";

export function PushToggle({ locale, publicKey, userId, prompt=false }: {
  locale: Locale; publicKey: string; userId:string; prompt?:boolean;
}) {
  const t=text(locale);
  const storageKey="hometna:push-prompt:"+userId;
  const [hidden,setHidden]=useState(false);
  function dismiss(until:number) {
    setHidden(true);
    try { localStorage.setItem(storageKey,String(until)); } catch { /* Session only. */ }
  }
  const [reg, setReg] = useState<ServiceWorkerRegistration>();
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const ar = locale === "ar";

  async function sync(sub: PushSubscription, method: string) {
    const response = await fetch("/api/push", {
      method, headers: { "Content-Type": "application/json", "x-hometna-push": "1" },
      body: JSON.stringify({ ...sub.toJSON(), locale }),
    });
    if (!response.ok) throw new Error();
    if (method === "PUT") return (await response.json()).enabled;
  }

  useEffect(() => {
    if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) return;
    if (prompt) {
      if (Notification.permission==="denied") return;
      try {
        if (Number(localStorage.getItem(storageKey))>Date.now()) return;
      } catch { /* Storage may be disabled. */ }
    }
    let active=true;
    let updated=false;
    function changed(event:Event) {
      updated=true;
      setEnabled((event as CustomEvent<boolean>).detail);
      setError(false);
      if(prompt) setHidden(true);
    }
    window.addEventListener("hometna-push-change",changed);
    navigator.serviceWorker.ready.then(async registration => {
      const sub = await registration.pushManager.getSubscription();
      const subscribed=sub ? await sync(sub, "PUT") : false;
      if(!active) return;
      if(!updated) setEnabled(subscribed);
      setReg(registration);
    }).catch(() => {if(active) setError(true);});
    return ()=>{active=false;window.removeEventListener("hometna-push-change",changed);};
  }, [locale,storageKey,prompt]);

  async function toggle() {
    if (!reg) return;
    setBusy(true);
    setError(false);
    try {
      if (!enabled && Notification.permission !== "granted" && await Notification.requestPermission() !== "granted") {
        if(prompt) return dismiss(Date.now()+7*86400000);
        throw new Error();
      }
      let sub = await reg.pushManager.getSubscription();
      if (enabled) {
        if (sub) {
          await sync(sub, "DELETE");
          await sub.unsubscribe();
        }
      } else {
        sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
        await sync(sub, "POST");
      }
      if(enabled) dismiss(Number.MAX_SAFE_INTEGER);
      else try { localStorage.removeItem(storageKey); } catch { /* Storage may be disabled. */ }
      setEnabled(!enabled);
      window.dispatchEvent(new CustomEvent("hometna-push-change",{detail:!enabled}));
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  if(prompt) {
    if(!reg || enabled || hidden) return null;
    return <aside className={styles.banner} aria-labelledby="push-title">
      <div className={`container ${styles.inner}`}>
        <BellRing size={23} aria-hidden="true"/>
        <div className={styles.copy}>
          <strong id="push-title">{t("Want a heads-up?","هل تريد تلقي تنبيهات؟","Envie de recevoir des alertes ?")}</strong>
          <p>{t("Get phone alerts for new giveaways, events and other categories you follow.",
            "تلقَّ إشعارات على هاتفك بالهدايا والفعاليات الجديدة والفئات الأخرى التي تتابعها.",
            "Recevez des alertes pour les dons, les événements et les autres catégories que vous suivez.")}</p>
          {error&&<p role="alert">{t("Couldn’t enable alerts. Try again.","تعذر تفعيل التنبيهات. حاول مجددًا.","Activation impossible. Réessayez.")}</p>}
        </div>
        <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={toggle}>
          {t("Enable phone notifications","تفعيل إشعارات الهاتف","Activer les notifications")}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={()=>dismiss(Date.now()+7*86400000)}>
          {t("Not now","ليس الآن","Plus tard")}
        </button>
      </div>
    </aside>;
  }

  return <div>
    {reg && <button type="button" aria-pressed={enabled} disabled={busy} onClick={toggle}>
      {enabled ? (ar ? "إيقاف إشعارات الهاتف" : locale === "fr" ? "Désactiver les notifications" : "Turn off phone notifications")
        : (ar ? "تفعيل إشعارات الهاتف" : locale === "fr" ? "Activer les notifications" : "Enable phone notifications")}
    </button>}
    {error && <p role="alert">{ar ? "تعذر تحديث الإشعارات. تحقق من الأذونات." : "Couldn’t update notifications. Check browser permissions."}</p>}
  </div>;
}
