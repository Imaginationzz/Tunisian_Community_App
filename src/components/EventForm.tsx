"use client";

import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { useState, type FormEvent } from "react";
import { EVENT_CATEGORIES, OTTAWA_AREAS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import styles from "./PostForm.module.css";

interface EventFormProps {
  locale: Locale;
  dict: Dictionary;
}

export function EventForm({ locale, dict }: EventFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [area, setArea] = useState("centretown");
  const [category, setCategory] = useState("community");
  const [rsvpUrl, setRsvpUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          startsAt: new Date(startsAt).toISOString(),
          location,
          area,
          category,
          rsvpUrl: rsvpUrl.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.id) {
        setError(data.error || dict.errors.generic);
        setSubmitting(false);
        return;
      }

      router.push(data.status === "pending" ? `/${locale}/account#events` : `/${locale}/events/${data.id}`);
      router.refresh();
    } catch {
      setError(dict.errors.generic);
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h1 className={styles.title}>{dict.events.newEventTitle}</h1>
        <p className={styles.subtitle}>{locale === "ar" ? "تُراجع فعاليات الأعضاء قبل نشرها." : locale === "fr" ? "Les propositions sont examinées avant publication." : "Member submissions are reviewed before publication."}</p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert" style={{ marginBottom: "var(--space-5)" }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className="field">
          <label htmlFor="ev-title" className="label">
            {dict.eventForm.titleLabel}
          </label>
          <input
            id="ev-title"
            className="input"
            required
            minLength={3}
            maxLength={140}
            placeholder={dict.eventForm.titlePlaceholder}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="ev-desc" className="label">
            {dict.eventForm.descLabel}
          </label>
          <textarea
            id="ev-desc"
            className="textarea"
            required
            minLength={10}
            maxLength={2500}
            placeholder={dict.eventForm.descPlaceholder}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className={styles.row}>
          <div className="field">
            <label htmlFor="ev-date" className="label">
              {dict.eventForm.dateLabel}
            </label>
            <input
              id="ev-date"
              type="datetime-local"
              className="input"
              required
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ev-category" className="label">
              {dict.eventForm.categoryLabel}
            </label>
            <select
              id="ev-category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c[locale]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.row}>
          <div className="field">
            <label htmlFor="ev-location" className="label">
              {dict.eventForm.locationLabel}
            </label>
            <input
              id="ev-location"
              className="input"
              required
              minLength={3}
              maxLength={200}
              placeholder={dict.eventForm.locationPlaceholder}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="ev-area" className="label">
              {dict.post.fieldArea}
            </label>
            <select
              id="ev-area"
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

        <div className="field">
          <label htmlFor="ev-rsvp" className="label">
            {dict.eventForm.rsvpLabel}
          </label>
          <input
            id="ev-rsvp"
            className="input"
            maxLength={300}
            placeholder={dict.eventForm.rsvpPlaceholder}
            value={rsvpUrl}
            onChange={(e) => setRsvpUrl(e.target.value)}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
          {submitting ? dict.eventForm.submitting : dict.eventForm.submit}
        </button>
      </form>
    </div>
  );
}
