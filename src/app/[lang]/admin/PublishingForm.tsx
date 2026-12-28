"use client";

import { useState } from "react";
import { manageCommunity } from "@/lib/engagement-actions";
import { EVENT_CATEGORIES, OTTAWA_AREAS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";
import type { events } from "@/db/schema";
import styles from "./admin.module.css";

type Editable = Pick<typeof events.$inferSelect, "title" | "description" | "location" | "startsAt" | "area" | "category" | "rsvpUrl">;
const labels = {
  approve: ["Approve", "قبول"], reject: ["Reject", "رفض"], cancel: ["Cancel event", "إلغاء الفعالية"],
  feature: ["Feature", "تمييز"], unfeature: ["Unfeature", "إلغاء التمييز"],
  edit: ["Save changes", "حفظ التغييرات"], publish: ["Publish", "نشر"], withdraw: ["Withdraw", "سحب"],
};

export function PublishingForm({ lang, id, options, event }: {
  lang: Locale; id?: string; options: (keyof typeof labels)[]; event?: Editable;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const ar = lang === "ar";
  const publish = options.includes("publish");
  const date = event?.startsAt;
  const local = date && new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16);
  return <form className={publish || event ? styles.editor : styles.controls} onSubmit={async e => {
    e.preventDefault();
    const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (pending || !button || !window.confirm(button.textContent + (ar ? "؟" : "?"))) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set("action", button.value);
    if (id) data.set("id", id);
    setPending(true);
    setError(false);
    try {
      if (event) data.set("startsAt", new Date(String(data.get("startsAt"))).toISOString());
      if (!await manageCommunity(data)) setError(true);
      else {
        if (publish) form.reset();
        form.closest("details")?.removeAttribute("open");
      }
    } catch { setError(true); }
    finally { setPending(false); }
  }}>
    {publish && <>
      <label>{ar ? "النص العربي" : "Arabic message"}<textarea name="ar" dir="rtl" required minLength={3} maxLength={500}/></label>
      <label>{ar ? "النص الإنجليزي" : "English message"}<textarea name="en" dir="ltr" required minLength={3} maxLength={500}/></label>
      <label>{ar ? "مدة العرض بالأيام" : "Days to display"}<input type="number" name="days" min={1} max={90} required defaultValue={7}/></label>
      <small>{ar ? "يظهر في الرئيسية ويُرسل إلى الأعضاء." : "Shown on the homepage and sent to members’ inboxes."}</small>
    </>}
    {event && <>
      <label>{ar ? "العنوان" : "Title"}<input name="title" dir="auto" required minLength={3} maxLength={140} defaultValue={event.title}/></label>
      <label>{ar ? "الوصف" : "Description"}<textarea name="description" dir="auto" required minLength={10} maxLength={2500} defaultValue={event.description}/></label>
      <label>{ar ? "الموقع" : "Location"}<input name="location" dir="auto" minLength={3} maxLength={200} required defaultValue={event.location}/></label>
      <label>{ar ? "التوقيت المحلي لجهازك" : "Date and time on your device"}<input type="datetime-local" name="startsAt" required defaultValue={local}/></label>
      <label>{ar ? "المنطقة" : "Area"}<select name="area" defaultValue={event.area}>{OTTAWA_AREAS.map(a => <option key={a.key} value={a.key}>{a[lang]}</option>)}</select></label>
      <label>{ar ? "الفئة" : "Category"}<select name="category" defaultValue={event.category}>{EVENT_CATEGORIES.map(c => <option key={c.key} value={c.key}>{c[lang]}</option>)}</select></label>
      <label>{ar ? "رابط التسجيل" : "RSVP URL"}<input name="rsvpUrl" type="url" maxLength={300} defaultValue={event.rsvpUrl ?? ""}/></label>
    </>}
    <div className={styles.controls}>
      {options.map(key => <button key={key} value={key} disabled={pending} data-danger={["reject","cancel","withdraw"].includes(key)}>{labels[key][ar ? 1 : 0]}</button>)}
    </div>
    {error && <p role="alert">{ar ? "تعذر الحفظ. تحقق من الحقول وحدّث الصفحة." : "Couldn’t save. Check the fields and refresh."}</p>}
  </form>;
}
