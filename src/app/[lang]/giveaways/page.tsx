import Link from "next/link";
import { Plus } from "lucide-react";
import { FilterBar } from "@/components/FilterBar";
import { ListingCard } from "@/components/ListingCard";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getListings } from "@/lib/queries";

export default async function GiveawaysPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ q?: string; category?: string; area?: string; status?: string }>;
}) {
  const { lang } = await params;
  const sp = await searchParams;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);

  const { items } = await getListings({
    type: "giveaway",
    q: sp.q,
    category: sp.category,
    area: sp.area,
    status: sp.status,
  });

  return (
    <div className="container page-section">
      <div className="section-header">
        <div>
          <h1 className="section-title">{dict.board.giveawaysTitle}</h1>
          <p className="section-subtitle">{dict.board.giveawaysSub}</p>
        </div>
        <Link href={`/${locale}/post?type=giveaway`} className="btn btn-accent">
          <Plus size={16} />
          <span>{dict.board.postGiveaway}</span>
        </Link>
      </div>

      <FilterBar
        basePath={`/${locale}/giveaways`}
        locale={locale}
        dict={dict}
        values={sp}
      />

      {items.length === 0 ? (
        <div className="alert alert-info">{dict.board.noResults}</div>
      ) : (
        <div className="grid-3">
          {items.map((item) => (
            <ListingCard key={item.id} item={item} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
