import { and, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { getDb, isDatabaseConfigured } from "@/db";
import { listings, user } from "@/db/schema";
import { formatDate, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ListingCard } from "@/components/ListingCard";
import { mapListingRow } from "@/lib/queries";

export default async function Member({params}:{params:Promise<{lang:string;id:string}>}) {
  const {lang,id}=await params;
  if (!isLocale(lang) || !isDatabaseConfigured()) notFound();
  const db=getDb();
  const [profile]=await db.select({name:user.name,bio:user.bio,avatar:user.avatar,joined:user.createdAt,trusted:user.trusted})
    .from(user).where(and(eq(user.id,id),eq(user.suspended,false)));
  if (!profile) notFound();
  const own=and(eq(listings.userId,id),eq(listings.hidden,false));
  const [count,posts]=await Promise.all([
    db.$count(listings,and(own,eq(listings.type,"giveaway"),eq(listings.status,"completed"))),
    db.select().from(listings).where(and(own,eq(listings.status,"available"))).orderBy(desc(listings.createdAt)),
  ]);
  return <div className="container page-section" style={{overflowWrap:"anywhere"}}>
    {profile.avatar && <img src={profile.avatar} alt="" width="96" height="96" style={{borderRadius:"50%"}}/>}
    <h1>{profile.name}</h1>
    {profile.trusted && <span className="badge badge-primary"><BadgeCheck size={17}/>{{ar:"عضو موثوق",en:"Trusted member",fr:"Membre de confiance"}[lang]}</span>}
    <p dir="auto">{profile.bio}</p>
    <p>{getDictionary(lang).account.memberSince} {formatDate(profile.joined,lang)} · {{en:"Completed donations",ar:"الهبات المكتملة",fr:"Dons effectués"}[lang]} ({count})</p>
    <h2 style={{marginBlock:"1.5rem"}}>{{ar:"الإعلانات النشطة",en:"Active listings",fr:"Annonces actives"}[lang]} ({posts.length})</h2>
    <div className="grid-3">{posts.map(post=><ListingCard key={post.id} locale={lang}
      item={mapListingRow({...post,authorName:profile.name})}/>)}</div>
  </div>;
}
