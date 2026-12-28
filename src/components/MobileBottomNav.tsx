"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Gift, HandHeart, Home, Plus } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import styles from "./MobileBottomNav.module.css";

interface MobileBottomNavProps {
  locale: Locale;
  dict: Dictionary;
}

export function MobileBottomNav({ locale, dict }: MobileBottomNavProps) {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const shortLabels = locale === "fr" ? {home:"Accueil", giveaways:"Dons", requests:"Demandes", post:"Publier", events:"Agenda"} :
    locale === "ar"
      ? {
          home: "الرئيسية",
          giveaways: "هبة",
          post: "أضف",
          requests: "مطلوب",
          events: "فعاليات",
        }
      : {
          home: "Home",
          giveaways: "Free",
          post: "Post",
          requests: "Needed",
          events: "Events",
        };

  return (
    <nav className={styles.bar} aria-label={dict.nav.menu}>
      <Link
        href={`/${locale}`}
        className={`${styles.item} ${isActive(`/${locale}`, true) ? styles.active : ""}`}
      >
        <Home size={20} strokeWidth={isActive(`/${locale}`, true) ? 2.4 : 2} />
        <span className={styles.label}>{shortLabels.home}</span>
      </Link>

      <Link
        href={`/${locale}/giveaways`}
        className={`${styles.item} ${isActive(`/${locale}/giveaways`) ? styles.active : ""}`}
      >
        <Gift size={20} strokeWidth={isActive(`/${locale}/giveaways`) ? 2.4 : 2} />
        <span className={styles.label}>{shortLabels.giveaways}</span>
      </Link>

      <Link href={`/${locale}/post`} className={styles.postBtn} aria-label={dict.nav.post}>
        <span className={styles.postCircle}>
          <Plus size={20} strokeWidth={2.6} />
        </span>
        <span className={styles.label}>{shortLabels.post}</span>
      </Link>

      <Link
        href={`/${locale}/requests`}
        className={`${styles.item} ${isActive(`/${locale}/requests`) ? styles.active : ""}`}
      >
        <HandHeart size={20} strokeWidth={isActive(`/${locale}/requests`) ? 2.4 : 2} />
        <span className={styles.label}>{shortLabels.requests}</span>
      </Link>

      <Link
        href={`/${locale}/events`}
        className={`${styles.item} ${isActive(`/${locale}/events`) ? styles.active : ""}`}
      >
        <Calendar size={20} strokeWidth={isActive(`/${locale}/events`) ? 2.4 : 2} />
        <span className={styles.label}>{shortLabels.events}</span>
      </Link>
    </nav>
  );
}
