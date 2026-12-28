"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart, Flag, Pencil, CircleUserRound } from "lucide-react";
import { reasons } from "@/lib/community";
import { updateListing } from "@/lib/member-actions";
import type { Locale } from "@/lib/i18n/config";
import styles from "./MemberTools.module.css";

export function Profile({ name, avatar, bio, locale }: {
  name: string; avatar: string | null; bio: string; locale: Locale;
}) {
  const ar = locale === "ar";
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  return <div className={styles.tools}>
    <div className={styles.line}>
      {avatar ? <img className={styles.avatar} src={avatar} alt="" /> : <CircleUserRound size={48}/>}
      <button type="button" className="btn btn-secondary btn-sm" aria-expanded={editing}
        disabled={pending} onClick={() => { setEditing(!editing); setMessage(""); }}>
        <Pencil size={15}/>{editing ? (ar ? "إلغاء" : locale === "fr" ? "Annuler" : "Cancel") : (ar ? "تعديل الملف الشخصي" : locale === "fr" ? "Modifier le profil" : "Edit profile")}
      </button>
    </div>
    {!editing && bio && <p dir="auto">{bio}</p>}
    {editing && <form onSubmit={async e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const photo = form.get("photo");
      if (photo instanceof File && photo.size > 4 * 1024 * 1024) {
        setMessage(ar ? "الحد الأقصى ٤ ميغابايت" : locale === "fr" ? "Choisissez une photo de moins de 4 Mo." : "Choose a photo under 4 MB.");
        return;
      }
      setPending(true);
      setMessage("");
      try {
        const res = await fetch("/api/profile", { method: "POST", headers: { "x-profile-update": "1" }, body: form });
        if (!res.ok) throw new Error();
        setMessage(ar ? "تم حفظ الملف الشخصي" : locale === "fr" ? "Profil enregistré" : "Profile saved");
        setEditing(false);
        router.refresh();
      } catch {
        setMessage(ar ? "تعذر الحفظ. تحقق من الاسم والصورة." : locale === "fr" ? "Vérifiez votre nom et votre photo." : "Couldn’t save. Check your name and photo.");
      } finally { setPending(false); }
    }}>
      <small>{ar ? "يظهر الاسم والصورة والنبذة على إعلاناتك." : locale === "fr" ? "Votre nom, votre photo et votre biographie seront visibles sur vos annonces." : "Your name, photo and bio appear on your listings."}</small>
      <label>{ar ? "الاسم" : locale === "fr" ? "Nom affiché" : "Display name"}<input name="name" required minLength={2} maxLength={80} defaultValue={name} dir="auto"/></label>
      <label>{ar ? "نبذة عني" : "Bio"}<textarea name="bio" rows={3} maxLength={240} defaultValue={bio} dir="auto"/></label>
      <label>{ar ? "صورة شخصية" : locale === "fr" ? "Photo de profil" : "Profile photo"} · JPG, PNG, WebP · 4 MB
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp"/>
      </label>
      {avatar && <label><input type="checkbox" name="remove"/> {ar ? "حذف الصورة الحالية" : locale === "fr" ? "Supprimer la photo" : "Remove current photo"}</label>}
      <button className="btn btn-primary" disabled={pending}>{pending ? "…" : ar ? "حفظ" : locale === "fr" ? "Enregistrer" : "Save changes"}</button>
    </form>}
    <p role="status">{message}</p>
  </div>;
}

export function ListingTools({ id, locale, saved, reported, owner, compact = false }: {
  id: string; locale: Locale; saved: boolean; reported?: boolean; owner?: boolean; compact?: boolean;
}) {
  const ar = locale === "ar";
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  function submit(action: string, form = new FormData()) {
    form.set("action", action);
    setError(false);
    start(async () => {
      try {
        if (!await updateListing(id, form)) throw new Error();
        if (action === "report") setSent(true);
      } catch { setError(true); }
    });
  }
  return <div className={styles.tools}>
    <button type="button" className="btn btn-secondary btn-sm" aria-pressed={saved}
      disabled={pending} onClick={() => submit(saved ? "unsave" : "save")}>
      <Heart size={17} fill={saved ? "currentColor" : "none"}/>
      {saved ? (ar ? "إزالة من المفضلة" : locale === "fr" ? "Retirer des favoris" : "Remove from favorites") : (ar ? "إضافة إلى المفضلة" : locale === "fr" ? "Ajouter aux favoris" : "Save to favorites")}
    </button>
    {!compact && !owner && (reported || sent
      ? <small role="status">{ar ? "تم إرسال البلاغ إلى الإدارة" : locale === "fr" ? "Signalement transmis." : "Report sent to the admins."}</small>
      : <>
        <button type="button" className={styles.flag} aria-expanded={open} onClick={() => setOpen(!open)}>
          <Flag size={15}/>{open ? (ar ? "إلغاء" : locale === "fr" ? "Annuler" : "Cancel") : (ar ? "الإبلاغ عن الإعلان" : locale === "fr" ? "Signaler l’annonce" : "Report listing")}
        </button>
        {open && <form onSubmit={e => { e.preventDefault(); submit("report", new FormData(e.currentTarget)); }}>
          <label>{ar ? "سبب البلاغ" : locale === "fr" ? "Motif" : "Reason"}<select name="reason" required defaultValue="">
            <option disabled value="">{ar ? "اختر السبب" : locale === "fr" ? "Choisissez un motif" : "Select a reason"}</option>
            {Object.entries(reasons).map(([key, label]) => <option key={key} value={key}>{label[locale]}</option>)}
          </select></label>
          <label>{ar ? "تفاصيل اختيارية" : locale === "fr" ? "Détails (facultatif)" : "Details (optional)"}<textarea name="details" maxLength={500} rows={3} dir="auto"/></label>
          <button disabled={pending} className="btn btn-primary btn-sm">{ar ? "إرسال البلاغ" : locale === "fr" ? "Envoyer le signalement" : "Send report"}</button>
        </form>}
      </>)}
    {error && <small role="alert">{ar ? "تعذرت العملية. حدّث الصفحة." : locale === "fr" ? "Actualisez et réessayez." : "Couldn’t save. Refresh and try again."}</small>}
  </div>;
}
