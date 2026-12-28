"use client";

import Link from "next/link";
import { boards, hub } from "@/lib/boards";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Globe, Home, Menu, Plus, User, X } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { signOut } from "@/lib/auth-client";
import styles from "./Navbar.module.css";

interface NavbarProps {
  unread: number;
  locale: Locale;
  dict: Dictionary;
  user: { id: string; name: string; email: string } | null;
}

export function Navbar({ locale, dict, user, unread }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const languages = {ar:"العربية", en:"English", fr:"Français"};

  const links = [
    { href: `/${locale}`, label: dict.nav.home, exact: true },
    { href: `/${locale}/giveaways`, label: dict.nav.giveaways },
    { href: `/${locale}/requests`, label: dict.nav.requests },
    { href: `/${locale}/events`, label: dict.nav.events },
    { href: `/${locale}/newcomers`, label: dict.nav.newcomers },
    { href: `/${locale}/info`, label: dict.nav.info },
  ];

  const community = `/${locale}/community`;
  const shortcuts = [
    { href: `/${locale}`, label: { en: "Main", ar: "الرئيسية", fr: "Accueil" }[locale] },
    { href: community, label: hub[locale] },
    ...(["jobs", "housing", "rides"] as const).map(key => ({
      href: `${community}/${key}`,
      label: boards[key].name[locale],
    })),
  ];

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    await signOut();
    setOpen(false);
    router.refresh();
  }

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href={`/${locale}`} className={styles.brand} onClick={() => setOpen(false)}>
          <span className={styles.logoMark} aria-hidden="true">
            <Home size={18} strokeWidth={2.4} />
            <span className={styles.logoDot} />
          </span>
          <span className={styles.brandText}>
            <span>{dict.brand.name}</span>
            <span className={styles.brandSub}>
              {locale === "ar" ? "Hometna Ottawa" : "أوتوا حومتنا"}
            </span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.navLink} ${isActive(link.href, link.exact) ? styles.navLinkActive : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          {user && <Link href={`/${locale}/account#inbox`} className={styles.bell} onClick={() => setOpen(false)}
            aria-label={`${locale === "ar" ? "إشعارات غير مقروءة" : "Unread notifications"} (${unread})`}>
            <Bell size={19}/>{unread > 0 && <b>{unread > 99 ? "99+" : unread}</b>}
          </Link>}
          <label className={styles.langBtn}>
            <Globe size={14}/>
            <select aria-label="Language / Langue / اللغة" value={locale} style={{background:"transparent",border:0,color:"inherit",font:"inherit",maxWidth:"5.4rem"}}
              onChange={e=>router.push("/"+e.target.value+pathname.slice(3)+location.search+location.hash)}>
              {Object.entries(languages).map(([code,label])=><option key={code} value={code}>{label}</option>)}
            </select>
          </label>

          <div className={styles.desktopAuth}>
            <Link href={`/${locale}/post`} className="btn btn-accent btn-sm">
              <Plus size={15} />
              <span>{dict.nav.post}</span>
            </Link>
          </div>

          {user ? (
            <div className={styles.desktopAuth}>
              <Link href={`/${locale}/account`} className="btn btn-secondary btn-sm">
                <User size={15} />
                <span>{user.name.split(" ")[0]}</span>
              </Link>
            </div>
          ) : (
            <div className={styles.desktopAuth}>
              <Link href={`/${locale}/login`} className="btn btn-primary btn-sm">
                {dict.nav.login}
              </Link>
            </div>
          )}

          <button
            type="button"
            className={styles.mobileToggle}
            aria-label={dict.nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <nav className={styles.shortcuts} aria-label={hub[locale]}>
        {shortcuts.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href, href === community || href === `/${locale}`) ? "location" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className={`${styles.mobilePanel} ${open ? styles.mobilePanelOpen : ""}`}>
        <div className="container">
          <div className={styles.mobileLinks}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`${styles.mobileLink} ${isActive(link.href, link.exact) ? styles.mobileLinkActive : ""}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className={styles.mobileActions}>
            <Link
              href={`/${locale}/post`}
              className="btn btn-accent"
              onClick={() => setOpen(false)}
            >
              <Plus size={16} />
              <span>{dict.nav.post}</span>
            </Link>
            {user ? (
              <>
                <Link
                  href={`/${locale}/account`}
                  className="btn btn-secondary"
                  onClick={() => setOpen(false)}
                >
                  <User size={16} />
                  <span>{dict.nav.account}</span>
                </Link>
                <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                  {dict.nav.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  href={`/${locale}/login`}
                  className="btn btn-primary"
                  onClick={() => setOpen(false)}
                >
                  {dict.nav.login}
                </Link>
                <Link
                  href={`/${locale}/signup`}
                  className="btn btn-secondary"
                  onClick={() => setOpen(false)}
                >
                  {dict.nav.signup}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
