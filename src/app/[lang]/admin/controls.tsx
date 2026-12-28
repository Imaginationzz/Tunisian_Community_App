"use client";

import { useRef, useState } from "react";
import type { Action } from "@/lib/moderation";
import { moderate } from "./actions";
import styles from "./admin.module.css";

export function Controls({ id, name, options, ar, description, giveaway }: {
  id: string; name: string; options: Action[]; ar: boolean; description?: string; giveaway?: boolean;
}) {
  const labels = ar
    ? { trust: "منح شارة الثقة", untrust: "إزالة الشارة", resolve: "تمت المعالجة", dismiss: "رفض البلاغ", suspend: "تعليق الحساب", reactivate: "إعادة التفعيل", hide: "إخفاء", restore: "إظهار", feature: "تمييز", unfeature: "إلغاء التمييز", edit: "تعديل", remove: "حذف نهائي" }
    : { trust: "Grant badge", untrust: "Remove badge", resolve: "Resolve", dismiss: "Dismiss", suspend: "Suspend", reactivate: "Reactivate", hide: "Hide", restore: "Restore", feature: "Feature", unfeature: "Unfeature", edit: "Edit", remove: "Delete permanently" };
  const dialog = useRef<HTMLDialogElement>(null);
  const [action, setAction] = useState<Action>(options[0]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const destructive = (a: Action) => a === "remove" || a === "suspend";
  return (
    <div className={styles.controls}>
      {options.map(option => (
        <button type="button" key={option} data-danger={destructive(option)} onClick={() => {
          setAction(option);
          setError(false);
          dialog.current?.showModal();
        }}>{labels[option]}</button>
      ))}
      <dialog ref={dialog} aria-label={labels[action]} onCancel={e => { if (pending) e.preventDefault(); }}>
        <form key={action} onSubmit={async e => {
          e.preventDefault();
          if (pending) return;
          const form = new FormData(e.currentTarget);
          setPending(true);
          try {
            if (await moderate(form)) dialog.current?.close();
            else setError(true);
          } catch {
            setError(true);
          } finally {
            setPending(false);
          }
        }}>
          <input type="hidden" name="action" value={action} />
          <input type="hidden" name="id" value={id} />
          <h2>{labels[action]}</h2>
          <strong dir="auto">{name}</strong>
          {action === "remove" && <p>{ar ? "لا يمكن التراجع عن حذف الإعلان." : "This permanently deletes the listing. This cannot be undone."}</p>}
          {action === "suspend" && <p>{ar ? "سيتم تسجيل الخروج من كل الأجهزة. ستبقى الإعلانات المنشورة مرئية." : "All sessions will end. Existing listings will stay visible."}</p>}
          {action === "edit" && <>
            <label>{ar ? "العنوان" : "Title"}<input required name="title" dir="auto" minLength={3} maxLength={120} defaultValue={name} /></label>
            <input type="hidden" name="type" value={giveaway ? "giveaway" : "request"}/>
            <label>{ar ? "الوصف" : "Description"}{giveaway && (ar ? " (اختياري)" : " (optional)")}<textarea required={!giveaway} name="description" dir="auto" rows={6} minLength={giveaway ? undefined : 10} maxLength={2000} defaultValue={description} /></label>
          </>}
          {error && <p role="alert">{ar ? "تعذر الحفظ. تحقق من البيانات وحدّث الصفحة." : "Couldn't save. Check the details and refresh the page."}</p>}
          <div className={styles.controls}>
            <button type="button" disabled={pending} onClick={() => dialog.current?.close()}>{ar ? "إلغاء" : "Cancel"}</button>
            <button type="submit" disabled={pending} data-danger={destructive(action)}>{pending ? "…" : action === "edit" ? (ar ? "حفظ" : "Save") : labels[action]}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
