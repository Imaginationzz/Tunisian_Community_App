import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { isDatabaseConfigured } from "@/db";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getServerSession } from "@/lib/session";

export default async function SignupPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);

  const session = await getServerSession();
  if (session?.user) {
    redirect(sp.next && sp.next.startsWith("/") ? sp.next : `/${locale}/account`);
  }

  return (
    <div className="container">
      <AuthForm
        mode="signup"
        locale={locale}
        dict={dict}
        redirectTo={sp.next}
        dbConfigured={isDatabaseConfigured()}
      />
    </div>
  );
}
