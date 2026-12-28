import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { favorites, reports, user } from "@/db/schema";
import type { Locale } from "@/lib/i18n/config";
import { ListingTools } from "./MemberTools";
import styles from "./MemberTools.module.css";

export async function ListingMemberPanel({ id, owner, viewer, locale }: {
  id: string; owner: string; viewer?: string; locale: Locale;
}) {
  if (!isDatabaseConfigured()) return null;
  const db = getDb();
  const [[profile], saved, reported] = await Promise.all([
    db.select({ avatar: user.avatar, bio: user.bio, trusted: user.trusted }).from(user).where(eq(user.id, owner)),
    viewer ? db.$count(favorites, and(eq(favorites.userId, viewer), eq(favorites.listingId, id))) : 0,
    viewer ? db.$count(reports, and(eq(reports.reporterId, viewer), eq(reports.listingId, id))) : 0,
  ]);
  return <>
    {profile?.trusted && <span className="badge badge-primary">✓ {{en:"Trusted member",ar:"عضو موثوق",fr:"Membre de confiance"}[locale]}</span>}
    {(profile?.avatar || profile?.bio) && <div className={styles.tools}>
      {profile.avatar && <img className={styles.avatar} alt="" src={profile.avatar}/>}
      {profile.bio && <p dir="auto">{profile.bio}</p>}
    </div>}
    {viewer ? <ListingTools id={id} locale={locale} saved={!!saved} reported={!!reported} owner={viewer === owner}/>
      : <Link className="btn btn-secondary btn-sm" href={`/${locale}/login`}>
        {locale === "ar" ? "سجّل الدخول للحفظ أو الإبلاغ" : locale === "fr" ? "Connectez-vous pour enregistrer ou signaler" : "Sign in to save or report"}
      </Link>}
  </>;
}
