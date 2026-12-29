"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { offerService } from "@/lib/boards";
import { AlertCircle, Gift, HandHeart, ImagePlus, Trash2 } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  CATEGORIES,
  CONDITIONS,
  OTTAWA_AREAS,
  type ListingType,
} from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import styles from "./PostForm.module.css";

interface PostFormProps {
  locale: Locale;
  dict: Dictionary;
  initialType?: ListingType;
  blobConfigured: boolean;
}

export function PostForm({
  locale,
  dict,
  initialType = "giveaway",
  blobConfigured,
}: PostFormProps) {
  const router = useRouter();
  const [type, setType] = useState<ListingType>(initialType);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("furniture");
  const [area, setArea] = useState("centretown");
  const [condition, setCondition] = useState("gently_used");
  const [contactInfo, setContactInfo] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    if (photos.length + files.length > 5 || files.some(f=>f.size>4*1024*1024)) {
      setError(dict.post.fieldPhotoHint);
      return;
    }
    setError(null);
    setUploading(true);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file",file);
        const res = await fetch("/api/upload", { method:"POST", body:formData });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setPhotos(current=>[...current,data.url]);
      }
    } catch {
      setError(dict.post.uploadError);
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          title,
          description,
          category,
          area,
          condition: type === "request" ? "any" : condition,
          contactInfo,
          photos,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.id) {
        setError(data.error || dict.errors.generic);
        setSubmitting(false);
        return;
      }

      const section = type === "request" ? "requests" : "giveaways";
      router.push(`/${locale}/${section}/${data.id}`);
      router.refresh();
    } catch {
      setError(dict.errors.generic);
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h1 className={styles.title}>{dict.post.title}</h1>
        <p className={styles.subtitle}>{dict.post.sub}</p>
        <Link className="btn btn-secondary btn-sm" href={`/${locale}/community/services/new`}>{offerService[locale]}</Link>
      </div>

      <div className={styles.typeSwitch} role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={type === "giveaway"}
          className={`${styles.typeBtn} ${type === "giveaway" ? styles.typeBtnActiveGive : ""}`}
          onClick={() => setType("giveaway")}
        >
          <Gift size={18} />
          <span>{dict.post.typeGiveaway}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={type === "request"}
          className={`${styles.typeBtn} ${type === "request" ? styles.typeBtnActiveReq : ""}`}
          onClick={() => setType("request")}
        >
          <HandHeart size={18} />
          <span>{dict.post.typeRequest}</span>
        </button>
      </div>

      {type === "giveaway" && (
        <div className="alert alert-info" style={{ marginBottom: "var(--space-5)" }}>
          <span>{dict.post.freeRuleNote}</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: "var(--space-5)" }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className="field">
          <label htmlFor="title" className="label">
            {dict.post.fieldTitle}
          </label>
          <input
            id="title"
            className="input"
            required
            minLength={3}
            maxLength={120}
            placeholder={dict.post.fieldTitlePlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="description" className="label">
            {dict.post.fieldDescription}{type === "giveaway" && (locale === "ar" ? " (اختياري)" : locale === "fr" ? " (facultatif)" : " (optional)")}
          </label>
          <textarea
            id="description"
            className="textarea"
            required={type === "request"}
            minLength={type === "request" ? 10 : undefined}
            maxLength={2000}
            placeholder={dict.post.fieldDescriptionPlaceholder}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className={styles.row}>
          <div className="field">
            <label htmlFor="category" className="label">
              {dict.post.fieldCategory}
            </label>
            <select
              id="category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c[locale]}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="area" className="label">
              {dict.post.fieldArea}
            </label>
            <select
              id="area"
              className="select"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            >
              {OTTAWA_AREAS.map((a) => (
                <option key={a.key} value={a.key}>
                  {a[locale]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.row}>
          {type === "giveaway" && (
            <div className="field">
              <label htmlFor="condition" className="label">
                {dict.post.fieldCondition}
              </label>
              <select
                id="condition"
                className="select"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                {CONDITIONS.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c[locale]}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="field" style={type === "request" ? { gridColumn: "1 / -1" } : undefined}>
            <label htmlFor="contact" className="label">
              {dict.post.fieldContact}
            </label>
            <input
              id="contact"
              className="input"
              minLength={5}
              maxLength={160}
              placeholder={dict.post.fieldContactPlaceholder}
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <span className="label">{dict.post.fieldPhoto} ({photos.length}/5)</span>
          <div className={styles.uploadBox}>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {photos.map((src,i)=><div key={src}>
                <img src={src} alt={String(i+1)} width={100} height={90} style={{objectFit:"cover",borderRadius:12}}/>
                <button type="button" className="btn btn-secondary btn-sm" disabled={uploading}
                  aria-label={dict.board.deleteBtn+" "+(i+1)} onClick={()=>setPhotos(photos.filter(url=>url!==src))}>
                  <Trash2 size={16}/>
                </button>
              </div>)}
            </div>
            <span className="hint">{dict.post.fieldPhotoHint}</span>
            {blobConfigured && photos.length<5 && <label className="btn btn-secondary btn-sm">
              <ImagePlus size={20}/>{uploading ? dict.post.uploading : dict.post.fieldPhoto}
              <input multiple type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
                disabled={uploading || submitting} onChange={handleFileChange}/>
            </label>}
          </div>
        </div>

        <button
          type="submit"
          className={`btn btn-lg ${type === "giveaway" ? "btn-primary" : "btn-accent"}`}
          disabled={submitting || uploading}
        >
          {submitting
            ? dict.post.submitting
            : type === "giveaway"
            ? dict.post.submitGiveaway
            : dict.post.submitRequest}
        </button>
      </form>
    </div>
  );
}
