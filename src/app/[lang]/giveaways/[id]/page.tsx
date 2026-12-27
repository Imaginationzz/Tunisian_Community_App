import { notFound } from "next/navigation";
import { ListingDetailView } from "@/components/ListingDetailView";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getListingById } from "@/lib/queries";
import { getServerSession } from "@/lib/session";

export default async function GiveawayDetailPage({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}) {
  const { lang, id } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  const dict = getDictionary(locale);

  const [{ item }, session] = await Promise.all([
    getListingById(id),
    getServerSession(),
  ]);

  if (!item) {
    notFound();
  }

  return (
    <ListingDetailView
      item={item}
      locale={locale}
      dict={dict}
      viewer={session?.user.id}
      isOwner={Boolean(session?.user && session.user.id === item.userId)}
    />
  );
}
