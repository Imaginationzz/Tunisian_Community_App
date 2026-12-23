import { NewcomerChecklist } from "@/components/NewcomerChecklist";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export default async function NewcomersPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);

  return (
    <div className="container page-section" style={{ maxWidth: 920 }}>
      <div className="section-header">
        <div>
          <h1 className="section-title">{dict.newcomers.title}</h1>
          <p className="section-subtitle">{dict.newcomers.sub}</p>
        </div>
      </div>

      <NewcomerChecklist locale={locale} dict={dict} />
    </div>
  );
}
