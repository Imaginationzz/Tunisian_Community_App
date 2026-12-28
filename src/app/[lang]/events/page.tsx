import Link from "next/link";
import { Plus } from "lucide-react";
import { EventCard } from "@/components/EventCard";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getEvents } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EventsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);

  const { items } = await getEvents();

  return (
    <div className="container page-section">
      <div className="section-header">
        <div>
          <h1 className="section-title">{dict.events.title}</h1>
          <p className="section-subtitle">{dict.events.sub}</p>
        </div>
        <Link href={`/${locale}/events/new`} className="btn btn-primary">
          <Plus size={16} />
          <span>{dict.events.addEvent}</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="alert alert-info">{dict.events.noEvents}</div>
      ) : (
        <div className="grid-3">
          {items.map((event) => (
            <EventCard key={event.id} event={event} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
