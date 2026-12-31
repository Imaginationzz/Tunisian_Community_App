"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import styles from "./InstallApp.module.css";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallApp({ locale }: { locale: Locale }) {
  const path = usePathname();
  const ar = locale === "ar";
  const [device, setDevice] = useState<"ios" | "android" | "desktop" | null>(null);
  const [hidden, setHidden] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const prompt = useRef<InstallEvent | null>(null);
  const label = ar ? "تثبيت التطبيق" : locale === "fr" ? "Installer" : "Install app";

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => console.warn("Offline access unavailable"));
    }
    const standalone = matchMedia("(display-mode: standalone)");
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    function detect() {
      const installed = standalone.matches || (navigator as Navigator & { standalone?: boolean }).standalone;
      setDevice(installed ? null : ios ? "ios" : /Android/.test(navigator.userAgent) ? "android" : "desktop");
    }
    detect();
    try { setHidden(localStorage.getItem("install-dismissed") === "1"); } catch { setHidden(false); }
    function ready(event: Event) {
      event.preventDefault();
      prompt.current = event as InstallEvent;
    }
    function installed() {
      setDevice(null);
      prompt.current = null;
    }
    standalone.addEventListener("change", detect);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", installed);
    return () => {
      standalone.removeEventListener("change", detect);
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  async function install() {
    const event = prompt.current;
    if (device === "ios" || !event) return dialog.current?.showModal();
    prompt.current = null;
    try {
      await event.prompt();
      if ((await event.userChoice).outcome === "accepted") setDevice(null);
    } catch { dialog.current?.showModal(); }
  }

  if (!device) return null;
  const instructions = device === "ios"
    ? (ar ? "افتح الموقع في سفاري، اضغط على مشاركة ثم إضافة إلى الشاشة الرئيسية. فعّل فتح كتطبيق ويب إذا ظهر الخيار، ثم اضغط على إضافة." :
      "Open in Safari. Tap Share, then Add to Home Screen. Turn on Open as Web App if shown, then tap Add.")
    : device === "android"
    ? (ar ? "افتح الموقع في كروم، ثم من قائمة ⋮ اختر إضافة إلى الشاشة الرئيسية أو تثبيت التطبيق." :
      "Open in Chrome. Tap the ⋮ menu and choose Add to Home screen or Install app.")
    : (ar ? "اختر تثبيت التطبيق من قائمة المتصفح إن كان متاحاً، أو افتح الموقع على هاتفك." :
      "Choose Install app from your browser menu if available, or open this site on your phone.");
  return <>
    {!hidden && path === "/" + locale && device !== "desktop" && <div className={styles.banner}>
      <img src="/icon-192.png?v=2" alt="" width="42" height="42"/>
      <strong>{ar ? "حومتنا" : "Hometna"}</strong>
      <button className="btn btn-primary btn-sm" onClick={install}>{label}</button>
      <button type="button" className={styles.close} aria-label={ar ? "إغلاق" : "Dismiss"} onClick={() => {
        setHidden(true);
        try { localStorage.setItem("install-dismissed", "1"); } catch { /* Session only */ }
      }}><X size={18}/></button>
    </div>}
    <button className={styles.trigger} onClick={install}><Download size={16}/>{label}</button>
    <dialog ref={dialog} className={styles.modal} aria-labelledby="install-heading">
      <img src="/icon-192.png?v=2" width="56" height="56" alt=""/>
      <h2 id="install-heading">{label}</h2>
      <p>{locale !== "fr" ? instructions : device === "ios"
        ? "Dans Safari, touchez Partager, puis Sur l’écran d’accueil et Ajouter."
        : "Dans le menu du navigateur, choisissez Installer ou Ajouter à l’écran d’accueil."}</p>
      <button className="btn btn-primary btn-sm" onClick={() => dialog.current?.close()}>{ar ? "إغلاق" : locale === "fr" ? "Fermer" : "Close"}</button>
    </dialog>
  </>;
}
