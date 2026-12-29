"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, Settings } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { text } from "@/lib/boards";
import s from "./AppUpdates.module.css";

const release = process.env.NEXT_PUBLIC_RELEASE_ID;
const version = process.env.NEXT_PUBLIC_APP_VERSION;
const delayKey = "hometna.update.later";
type Release = { version: string; release: string };

async function latest(): Promise<Release> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch("/api/version", { cache: "no-store", signal: controller.signal });
    if (!response.ok) throw Error();
    const data = await response.json();
    if (typeof data.release !== "string" || !data.release || typeof data.version !== "string") throw Error();
    return data;
  } finally { clearTimeout(timeout); }
}

async function activateWorker() {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) return;
  await registration.update();
  const worker = registration.waiting || registration.installing;
  if (!worker) return;
  await new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      worker.removeEventListener("statechange", changed);
      resolve();
    };
    const changed = () => {
      if (worker.state === "installed") worker.postMessage({ type: "ACTIVATE_UPDATE" });
      if (worker.state === "activated" || worker.state === "redundant") finish();
    };
    const timer = setTimeout(finish, 5000);
    worker.addEventListener("statechange", changed);
    changed();
  });
}

export function AppUpdates({ locale }: { locale: Locale }) {
  const t = text(locale);
  const dialog = useRef<HTMLDialogElement>(null);
  const [available, setAvailable] = useState<Release | null>(null);
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState<"idle"|"checking"|"current"|"failed"|"updating">("idle");
  const busy = useRef(false);
  const later = useRef({ release: "", until: 0 });

  const check = useCallback(async (manual = false) => {
    if (busy.current || (!manual && (document.hidden || !navigator.onLine))) return;
    busy.current = true;
    if (manual) setStatus("checking");
    try {
      const data = await latest();
      if (data.release === release) {
        setAvailable(null);
        setShow(false);
        setStatus("current");
      } else {
        try {
          const saved = JSON.parse(localStorage.getItem(delayKey) || "null");
          if (saved?.until > later.current.until) later.current = saved;
        } catch { /* Storage may be disabled. */ }
        setAvailable(data);
        setStatus("idle");
        setShow(!manual && (later.current.release !== data.release || later.current.until <= Date.now()));
      }
    } catch { setStatus("failed"); }
    finally { busy.current = false; }
  }, []);

  useEffect(() => {
    const resume = () => { void check(); };
    resume();
    const timer = window.setInterval(resume, 15 * 60_000);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", resume);
    window.addEventListener("pageshow", resume);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [check]);

  function postpone() {
    if (!available) return;
    later.current = { release: available.release, until: Date.now() + 86400000 };
    try { localStorage.setItem(delayKey, JSON.stringify(later.current)); } catch { /* Session only */ }
    setShow(false);
    dialog.current?.close();
  }

  async function update() {
    if (busy.current) return;
    busy.current = true;
    setStatus("updating");
    try {
      const data = await latest();
      if (data.release === release) {
        setAvailable(null);
        setShow(false);
        setStatus("current");
        return;
      }
      // The website can still refresh if offline support is unavailable.
      await activateWorker().catch(() => undefined);
      if (!navigator.onLine) throw Error();
      window.location.reload();
    } catch { setStatus("failed"); }
    finally { busy.current = false; }
  }

  const settings = t("App settings","إعدادات التطبيق","Paramètres de l’application");
  const checking = status === "checking" || status === "updating";
  const error = t("Cannot check for updates. Check your connection and try again.","تعذّر التحقق من التحديثات. تأكد من الاتصال وحاول مجدداً.","Vérifiez votre connexion et réessayez.");
  const prompt = available && <>
    <strong><RefreshCw size={18} aria-hidden="true"/> {t("Update available","تحديث متاح","Mise à jour disponible")}
      {available.version !== version && <bdi> v{available.version}</bdi>}
    </strong>
    <p>{t("Save your work before reloading this page.","احفظ عملك قبل إعادة تحميل الصفحة.","Enregistrez votre travail avant de recharger la page.")}</p>
    {status === "failed" && <p role="alert">{error}</p>}
    <div className={s.actions}>
      <button className="btn btn-primary btn-sm" disabled={checking} onClick={update}>
        {status === "updating" ? t("Updating…","جارٍ التحديث…","Mise à jour…") : t("Update now","تحديث الآن","Mettre à jour")}
      </button>
      <button className="btn btn-secondary btn-sm" disabled={checking} onClick={postpone}>{t("Later","لاحقاً","Plus tard")}</button>
    </div>
  </>;

  return <div className={s.root} data-update-visible={show && !!available}>
    <button className={s.trigger} onClick={() => { dialog.current?.showModal(); void check(true); }}>
      <Settings size={16} aria-hidden="true"/>{settings} · <bdi>v{version}</bdi>
    </button>
    {show && available && <aside className={s.notice} aria-live="polite">{prompt}</aside>}
    <dialog ref={dialog} className={s.dialog} aria-labelledby="app-settings">
      <h2 id="app-settings">{settings}</h2>
      <p>Hometna Ottawa · <bdi>v{version}</bdi></p>
      <h3>{t("What’s new","ما الجديد؟","Nouveautés")}</h3>
      <ul>
        <li>{t("Service reviews and verified provider badges.","تقييمات الخدمات وشارات مقدمي الخدمات الموثّقين.","Avis sur les services et badges des prestataires vérifiés.")}</li>
        <li>{t("Automatic update alerts and manual checks.","تنبيهات تلقائية وإمكانية التحقق من التحديثات يدوياً.","Alertes automatiques et recherche manuelle de mises à jour.")}</li>
      </ul>
      <div aria-live="polite">
        {prompt || <p>{status==="failed" ? error : status==="current" ? t("You’re up to date.","لديك أحدث إصدار.","Votre application est à jour.") : t("Checking…","جارٍ التحقق…","Vérification…")}</p>}
      </div>
      <div className={s.actions}>
        {!available && <button className="btn btn-primary btn-sm" disabled={checking} onClick={()=>check(true)}>{t("Check for updates","تحقق من التحديثات","Vérifier les mises à jour")}</button>}
        <button className="btn btn-secondary btn-sm" onClick={()=>dialog.current?.close()}>{t("Close","إغلاق","Fermer")}</button>
      </div>
    </dialog>
  </div>;
}
