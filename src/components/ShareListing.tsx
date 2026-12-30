"use client";

import { Share2 } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { shareUrl } from "@/lib/sharing";
import styles from "./ShareListing.module.css";

export function ShareListing({ locale, title }: { locale: Locale; title: string }) {
  const label = { en: "Share on", ar: "مشاركة عبر", fr: "Partager sur" }[locale];
  return <div className={styles.share} role="group" aria-label={label}>
    <span><Share2 size={16} aria-hidden="true"/>{label}</span>
    {(["WhatsApp", "Facebook"] as const).map(network =>
      <button key={network} type="button" className="btn btn-secondary btn-sm"
        aria-label={label + " " + network}
        onClick={() => window.open(shareUrl(network, window.location.href, title), "_blank", "noopener,noreferrer")}>
        {network}
      </button>)}
  </div>;
}
