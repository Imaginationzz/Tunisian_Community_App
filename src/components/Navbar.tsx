"use client";

import Link, { useLinkStatus } from "next/link";
import { boards, hub } from "@/lib/boards";
import { usePathname, useRouter } from "next/navigation";
import { Bell, BookOpen, CalendarDays, Gift, Info, Search, Globe, Home, Menu, Plus, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import styles from "./Navbar.module.css";

function NavLink({ children, ...props }: React.ComponentProps<typeof Link>) {
  return <Link {...props}>{children}<NavigationPending /></Link>;
}

function NavigationPending() {
  const { pending } = useLinkStatus();
  return pending ? <span className={styles.pending} aria-hidden="true" /> : null;
}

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

  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      const target = event.target as Node;
      if (!panel.current?.contains(target) && !toggle.current?.contains(target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 1160px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const languages = {ar:"العربية", en:"English", fr:"Français"};

  const links = [
    { href: `/${locale}/giveaways`, label: dict.nav.giveaways, icon: Gift },
    { href: `/${locale}/requests`, label: dict.nav.requests, icon: Search },
    { href: `/${locale}/events`, label: dict.nav.events, icon: CalendarDays },
    { href: `/${locale}/newcomers`, label: dict.nav.newcomers, icon: BookOpen },
    { href: `/${locale}/info`, label: dict.nav.info, icon: Info },
  ];

  const community = `/${locale}/community`;
  const shortcuts = [
    { href: `/${locale}`, label: { en: "Main", ar: "الرئيسية", fr: "Accueil" }[locale] },
    { href: community, label: hub[locale] },
    ...(["jobs", "services", "housing", "rides"] as const).map(key => ({
      href: `${community}/${key}`,
      label: boards[key].name[locale],
    })),
  ];

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    const { signOut } = await import("@/lib/auth-client");
    await signOut();
    setOpen(false);
    router.refresh();
  }

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <NavLink href={`/${locale}`} className={styles.brand} onClick={() => setOpen(false)}>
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
        </NavLink>

        <nav className={styles.nav} aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              className={`${styles.navLink} ${isActive(link.href) ? styles.navLinkActive : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions}>
          {user && <NavLink href={`/${locale}/account#inbox`} className={styles.bell} onClick={() => setOpen(false)}
            aria-label={`${locale === "ar" ? "إشعارات غير مقروءة" : "Unread notifications"} (${unread})`}>
            <Bell size={19}/>{unread > 0 && <b>{unread > 99 ? "99+" : unread}</b>}
          </NavLink>}
          <label className={styles.langBtn}>
            <Globe size={14}/>
            <select aria-label="Language / Langue / اللغة" value={locale} style={{background:"transparent",border:0,color:"inherit",font:"inherit",maxWidth:"5.4rem"}}
              onChange={e=>router.push("/"+e.target.value+pathname.slice(3)+location.search+location.hash)}>
              {Object.entries(languages).map(([code,label])=><option key={code} value={code}>{label}</option>)}
            </select>
          </label>

          <div className={styles.desktopAuth}>
            <NavLink href={`/${locale}/post`} className="btn btn-accent btn-sm">
              <Plus size={15} />
              <span>{dict.nav.post}</span>
            </NavLink>
          </div>

          {user ? (
            <div className={styles.desktopAuth}>
              <NavLink href={`/${locale}/account`} className="btn btn-secondary btn-sm">
                <User size={15} />
                <span>{user.name.split(" ")[0]}</span>
              </NavLink>
            </div>
          ) : (
            <div className={styles.desktopAuth}>
              <NavLink href={`/${locale}/login`} className="btn btn-primary btn-sm">
                {dict.nav.login}
              </NavLink>
            </div>
          )}

          <button
            type="button"
            className={styles.mobileToggle}
            aria-label={dict.nav.menu}
            ref={toggle}
            aria-controls="site-menu"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div id="site-menu" ref={panel} className={`${styles.mobilePanel} ${open ? styles.mobilePanelOpen : ""}`}>
        <div>
          <nav aria-label={dict.nav.menu} className={styles.mobileLinks}>
            {links.map(({icon: Icon, ...link}) => (
              <NavLink
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`${styles.mobileLink} ${isActive(link.href) ? styles.mobileLinkActive : ""}`}
              >
                <Icon size={18} aria-hidden="true" />
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.mobileActions}>
            <NavLink
              href={`/${locale}/post`}
              className="btn btn-accent"
              onClick={() => setOpen(false)}
            >
              <Plus size={16} />
              <span>{dict.nav.post}</span>
            </NavLink>
            {user ? (
              <>
                <NavLink
                  href={`/${locale}/account`}
                  className="btn btn-secondary"
                  onClick={() => setOpen(false)}
                >
                  <User size={16} />
                  <span>{dict.nav.account}</span>
                </NavLink>
                <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                  {dict.nav.logout}
                </button>
              </>
            ) : (
              <>
                <NavLink
                  href={`/${locale}/login`}
                  className="btn btn-primary"
                  onClick={() => setOpen(false)}
                >
                  {dict.nav.login}
                </NavLink>
                <NavLink
                  href={`/${locale}/signup`}
                  className="btn btn-secondary"
                  onClick={() => setOpen(false)}
                >
                  {dict.nav.signup}
                </NavLink>
              </>
            )}
          </div>
        </div>
      </div>

      <nav className={styles.shortcuts} aria-label={hub[locale]}>
        {shortcuts.map(({ href, label }) => (
          <NavLink
            key={href}
            href={href}
            aria-current={isActive(href, href === community || href === `/${locale}`) ? "location" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </NavLink>
        ))}
      </nav>

    </header>
  );
}
