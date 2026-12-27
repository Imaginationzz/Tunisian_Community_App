import { roleFor } from "@/lib/roles";
import Link from "next/link";
import { CalendarPlus, Plus, User } from "lucide-react";
import { EventCard } from "@/components/EventCard";
import { ListingCard } from "@/components/ListingCard";
import { SignOutButton } from "@/components/SignOutButton";
import { isDatabaseConfigured } from "@/db";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { ListingTools, Profile } from "@/components/MemberTools";
import styles from "@/components/MemberTools.module.css";
import { getFavorites, getUserPosts } from "@/lib/queries";
import { getServerSession } from "@/lib/session";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);

  const dbReady = isDatabaseConfigured();
  const session = await getServerSession();

  if (!dbReady || !session?.user) {
    return (
      <div className="container page-section" style={{ maxWidth: 600 }}>
        <div
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-xl)",
            padding: "var(--space-8)",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "var(--space-4)",
          }}
        >
          <User size={36} color="var(--color-primary)" />
          <h1 style={{ fontSize: "var(--text-xl)", fontWeight: 800 }}>
            {dict.auth.loginRequiredTitle}
          </h1>
          <p style={{ color: "var(--color-text-muted)" }}>
            {dbReady ? dict.auth.loginRequiredBody : dict.errors.dbMissing}
          </p>
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", justifyContent: "center" }}>
            <Link href={`/${locale}/login`} className="btn btn-primary">
              {dict.nav.login}
            </Link>
            <Link href={`/${locale}/signup`} className="btn btn-secondary">
              {dict.nav.signup}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [posts, saved, [profile]] = await Promise.all([
    getUserPosts(session.user.id),
    getFavorites(session.user.id),
    getDb().select({ name: user.name, avatar: user.avatar, bio: user.bio }).from(user).where(eq(user.id, session.user.id)),
  ]);
  const myGiveaways = posts.listings.filter((l) => l.type === "giveaway");
  const myRequests = posts.listings.filter((l) => l.type === "request");

  return (
    <div className="container page-section">
      <div
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-xl)",
          padding: "var(--space-6)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "var(--space-4)",
          flexWrap: "wrap",
          marginBottom: "var(--space-8)",
        }}
      >
        <div style={{ minWidth: 0, maxWidth: "100%", overflowWrap: "anywhere" }}>
          <h1 style={{ fontSize: "var(--text-2xl)", fontWeight: 800 }}>
            {profile.name}
          </h1>
          <p style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
            {session.user.email}
          </p>
          <Profile {...profile} locale={locale}/>
        </div>

        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          <Link href={`/${locale}/post`} className="btn btn-accent btn-sm">
            <Plus size={15} />
            <span>{dict.account.quickAddGiveaway}</span>
          </Link>
          <Link href={`/${locale}/events/new`} className="btn btn-primary btn-sm">
            <CalendarPlus size={15} />
            <span>{dict.account.quickAddEvent}</span>
          </Link>
          {roleFor(session.user.id) === "admin" && (
            <Link href={`/${locale}/admin`} className="btn btn-primary btn-sm">
              {locale === "ar" ? "لوحة الإدارة" : "Admin dashboard"}
            </Link>
          )}
          <SignOutButton label={dict.nav.logout} redirectTo={`/${locale}`} />
        </div>
      </div>

      <section style={{ marginBottom: "var(--space-10)" }}>
        <h2 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
          {locale === "ar" ? "المفضلة" : "Favorites"} ({saved.length})
        </h2>
        {saved.length ? <div className="grid-3">
          {saved.map(item => <div key={item.id} className={styles.saved}>
            <ListingCard item={item} locale={locale}/>
            <ListingTools locale={locale} id={item.id} saved compact/>
          </div>)}
        </div> : <p>{locale === "ar" ? "احفظ إعلاناً من صفحة التفاصيل ليظهر هنا." : "Save a listing from its details page to see it here."}</p>}
      </section>

      <section style={{ marginBottom: "var(--space-10)" }}>
        <h2 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
          {dict.account.myGiveaways} ({myGiveaways.length})
        </h2>
        {myGiveaways.length === 0 ? (
          <div className="alert alert-info">{dict.account.emptyGiveaways}</div>
        ) : (
          <div className="grid-3">
            {myGiveaways.map((item) => (
              <ListingCard key={item.id} item={item} locale={locale} />
            ))}
          </div>
        )}
      </section>

      <section style={{ marginBottom: "var(--space-10)" }}>
        <h2 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
          {dict.account.myRequests} ({myRequests.length})
        </h2>
        {myRequests.length === 0 ? (
          <div className="alert alert-info">{dict.account.emptyRequests}</div>
        ) : (
          <div className="grid-3">
            {myRequests.map((item) => (
              <ListingCard key={item.id} item={item} locale={locale} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="section-title" style={{ marginBottom: "var(--space-4)" }}>
          {dict.account.myEvents} ({posts.events.length})
        </h2>
        {posts.events.length === 0 ? (
          <div className="alert alert-info">{dict.account.emptyEvents}</div>
        ) : (
          <div className="grid-3">
            {posts.events.map((event) => (
              <EventCard key={event.id} event={event} locale={locale} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
