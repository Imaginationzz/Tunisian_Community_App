"use client";

import { ExternalLink, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { NEWCOMER_GUIDES } from "@/lib/content/newcomers";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import styles from "./NewcomerChecklist.module.css";

const STORAGE_KEY = "hometna_newcomer_checklist_v1";

interface NewcomerChecklistProps {
  locale: Locale;
  dict: Dictionary;
}

export function NewcomerChecklist({ locale, dict }: NewcomerChecklistProps) {
  const [checked, setChecked] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const totalItems = NEWCOMER_GUIDES.reduce((acc, s) => acc + s.items.length, 0);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setChecked(JSON.parse(saved));
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  function toggle(id: string) {
    setChecked((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  function reset() {
    setChecked([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }

  const pct = totalItems > 0 ? Math.round((checked.length / totalItems) * 100) : 0;

  return (
    <div>
      <div className={styles.progressCard}>
        <div className={styles.progressHeader}>
          <div>
            <div className={styles.progressTitle}>
              {dict.newcomers.progressLabel}: {hydrated ? `${checked.length} / ${totalItems} (${pct}%)` : `0 / ${totalItems}`}
            </div>
            <div className="hint">{dict.newcomers.savedHint}</div>
          </div>
          {checked.length > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={reset}>
              <RotateCcw size={14} />
              <span>{dict.newcomers.resetProgress}</span>
            </button>
          )}
        </div>
        <div className={styles.barTrack} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className={styles.barFill} style={{ width: `${hydrated ? pct : 0}%` }} />
        </div>
      </div>

      <div className={styles.sections}>
        {NEWCOMER_GUIDES.map((section) => (
          <section key={section.id} className={styles.sectionCard}>
            <h2 className={styles.sectionTitle}>
              {locale === "ar" ? section.titleAr : locale === "fr" ? section.titleFr : section.titleEn}
            </h2>
            <p className={styles.sectionDesc}>
              {locale === "ar" ? section.descAr : locale === "fr" ? section.descFr : section.descEn}
            </p>
            <div className={styles.list}>
              {section.items.map((item) => {
                const isDone = checked.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`${styles.item} ${isDone ? styles.itemDone : ""}`}
                  >
                    <input
                      type="checkbox"
                      className={styles.checkbox}
                      checked={isDone}
                      onChange={() => toggle(item.id)}
                    />
                    <div className={styles.itemText}>
                      <div className={`${styles.itemTitle} ${isDone ? styles.itemTitleDone : ""}`}>
                        {locale === "ar" ? item.ar : locale === "fr" ? item.fr : item.en}
                      </div>
                      {(item.hintAr || item.hintEn) && (
                        <div className={styles.itemHint}>
                          {locale === "ar" ? item.hintAr : locale === "fr" ? item.hintFr : item.hintEn}
                        </div>
                      )}
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.itemLink}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span>{locale === "ar" ? "الموقع الرسمي" : locale === "fr" ? "Site officiel" : "Official website"}</span>
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
