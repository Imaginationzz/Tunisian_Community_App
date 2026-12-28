"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";

export function PushToggle({ locale, publicKey }: { locale: Locale; publicKey: string }) {
  const [reg, setReg] = useState<ServiceWorkerRegistration>();
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const ar = locale === "ar";

  async function sync(sub: PushSubscription, method: string) {
    const response = await fetch("/api/push", {
      method, headers: { "Content-Type": "application/json", "x-hometna-push": "1" },
      body: JSON.stringify({ ...sub.toJSON(), locale: locale === "fr" ? "en" : locale }),
    });
    if (!response.ok) throw new Error();
    if (method === "PUT") return (await response.json()).enabled;
  }

  useEffect(() => {
    if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) return;
    navigator.serviceWorker.ready.then(async registration => {
      const sub = await registration.pushManager.getSubscription();
      if (sub) setEnabled(await sync(sub, "PUT"));
      setReg(registration);
    }).catch(() => setError(true));
  }, [locale]);

  async function toggle() {
    if (!reg) return;
    setBusy(true);
    setError(false);
    try {
      if (!enabled && await Notification.requestPermission() !== "granted") throw new Error();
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
      setEnabled(!enabled);
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  return <div>
    {reg && <button type="button" aria-pressed={enabled} disabled={busy} onClick={toggle}>
      {enabled ? (ar ? "إيقاف إشعارات الهاتف" : locale === "fr" ? "Désactiver les notifications" : "Turn off phone notifications")
        : (ar ? "تفعيل إشعارات الهاتف" : locale === "fr" ? "Activer les notifications" : "Enable phone notifications")}
    </button>}
    {error && <p role="alert">{ar ? "تعذر تحديث الإشعارات. تحقق من الأذونات." : "Couldn’t update notifications. Check browser permissions."}</p>}
  </div>;
}
