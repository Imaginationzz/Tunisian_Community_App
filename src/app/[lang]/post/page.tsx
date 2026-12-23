import Link from "next/link";
import { Lock } from "lucide-react";
import { PostForm } from "@/components/PostForm";
import { isDatabaseConfigured } from "@/db";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerSession } from "@/lib/session";

export default async function PostPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);
  const initialType = sp.type === "request" ? "request" : "giveaway";

  const session = await getServerSession();
  const dbReady = isDatabaseConfigured();
  const blobConfigured = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  if (!dbReady || !session?.user) {
    const nextUrl = `/${locale}/post${initialType === "request" ? "?type=request" : ""}`;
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
          <Lock size={34} color="var(--color-primary)" />
          <h1 style={{ fontSize: "var(--text-xl)", fontWeight: 800 }}>
            {dict.auth.loginRequiredTitle}
          </h1>
          <p style={{ color: "var(--color-text-muted)" }}>
            {dbReady ? dict.auth.loginRequiredBody : dict.errors.dbMissing}
          </p>
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap", justifyContent: "center" }}>
            <Link
              href={`/${locale}/login?next=${encodeURIComponent(nextUrl)}`}
              className="btn btn-primary"
            >
              {dict.nav.login}
            </Link>
            <Link
              href={`/${locale}/signup?next=${encodeURIComponent(nextUrl)}`}
              className="btn btn-secondary"
            >
              {dict.nav.signup}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <PostForm
        locale={locale}
        dict={dict}
        initialType={initialType}
        blobConfigured={blobConfigured}
      />
    </div>
  );
}
