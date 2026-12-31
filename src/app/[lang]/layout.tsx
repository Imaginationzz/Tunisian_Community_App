import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "@/app/fonts";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { Navbar } from "@/components/Navbar";
import { PushToggle } from "@/components/PushToggle";
import { pushKey } from "@/lib/push";
import { VisitTracker } from "@/components/VisitTracker";
import { inboxFor } from "@/lib/inbox";
import { notifications } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { getDirection, isLocale, LOCALES } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerSession } from "@/lib/session";
import { roleFor } from "@/lib/roles";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#10507f",
};

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);

  return {
    title: {
      default: `${dict.brand.name} — ${dict.brand.tagline}`,
      template: `%s | ${dict.brand.name}`,
    },
    description: dict.home.heroSubtitle,
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: "Hometna Ottawa", statusBarStyle: "default" },
    icons: { apple: [{ url: "/icon-180.png?v=2", sizes: "180x180" }] },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) {
    notFound();
  }

  const dict = getDictionary(lang);
  const dir = getDirection(lang);
  const session = await getServerSession();
  const publicKey = session ? pushKey() : undefined;
  const unread = session ? await getDb().$count(notifications,
    and(inboxFor(session.user.id), eq(notifications.seen, false))) : 0;
  const isDemo = !isDatabaseConfigured();

  return (
    <html
      lang={lang}
      dir={dir}
    >
      <body>
        {!isDemo && <VisitTracker/>}
        <Navbar unread={unread}
          isAdmin={roleFor(session?.user.id) === "admin"}
          locale={lang}
          dict={dict}
          user={
            session?.user
              ? {
                  id: session.user.id,
                  name: session.user.name,
                  email: session.user.email,
                }
              : null
          }
        />
        {session && publicKey && <PushToggle key={session.user.id} userId={session.user.id}
          locale={lang} publicKey={publicKey} prompt/>}
        {isDemo && <DemoBanner dict={dict} />}
        <main>{children}</main>
        <Footer locale={lang} dict={dict} />
        <MobileBottomNav locale={lang} dict={dict} />
      </body>
    </html>
  );
}
