import Link from "next/link";
import { and, desc, eq, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { interests, listings, messages, user } from "@/db/schema";
import { formatDateTime, type Locale } from "@/lib/i18n/config";
import { ExchangeForm } from "./ExchangeForm";
import styles from "./Exchange.module.css";

export async function threadRows(listing: string, viewer: string) {
  const db = getDb();
  const [item] = await db.select({ owner:listings.userId, recipient:listings.recipientId,
    status:listings.status, type:listings.type }).from(listings)
    .where(and(eq(listings.id,listing),eq(listings.hidden,false)));
  if (!item) return null;
  const owner = item.owner === viewer;
  const [people, history] = await Promise.all([
    db.select({ id:user.id,name:user.name }).from(interests).innerJoin(user,eq(user.id,interests.memberId))
      .where(and(eq(interests.listingId,listing), owner ? undefined : eq(interests.memberId,viewer)))
      .orderBy(interests.createdAt),
    db.select({ id:messages.id, member:messages.memberId, name:user.name, body:messages.body,
      mine:sql<boolean>`${messages.fromOwner} = ${owner}`, date:messages.createdAt })
      .from(messages).innerJoin(user,eq(user.id,messages.memberId))
      .where(and(eq(messages.listingId,listing),owner ? undefined : eq(messages.memberId,viewer)))
      .orderBy(messages.createdAt,messages.id),
  ]);
  return { item,owner,people,history };
}

export async function Threads({ listing, viewer, locale }: {listing:string; viewer:string; locale:Locale}) {
  const data = await threadRows(listing,viewer);
  if (!data) return null;
  const {item,owner,people,history} = data;
  const t = (en:string,ar:string,fr:string) => ({en,ar,fr})[locale];
  const available = item.type === "giveaway" && item.status === "available";
  const participants = new Map(people.map(p=>[p.id,p.name]));
  history.forEach(m=>participants.set(m.member,m.name));
  if (!owner) participants.set(viewer,t("Private messages","الرسائل الخاصة","Messages privés"));
  return <section id="messages" className={styles.threads}>
    {owner && <h3>{t("Private conversations","المحادثات الخاصة","Conversations privées")} ({participants.size})</h3>}
    {!owner && item.type === "giveaway" && item.recipient !== viewer && (people.length > 0 || available) &&
      <ExchangeForm listing={listing} member={viewer} locale={locale} action={people.length ? "leave" : "join"}/>}
    {Array.from(participants, ([id,name]) => {
      const interested = people.some(p=>p.id===id);
      return <details key={id} open={!owner}>
        <summary>{name} {owner && interested && "♥"} {item.recipient===id && t(" · Selected"," · تم الاختيار"," · Sélectionné")}</summary>
        {owner && <Link href={`/${locale}/members/${encodeURIComponent(id)}`}>{t("View profile","عرض الملف","Voir le profil")}</Link>}
        {owner && interested && available && <ExchangeForm listing={listing} member={id} locale={locale} action="choose"/>}
        {history.filter(m=>m.member===id).slice(-50).map(m=><div key={m.id} className={styles.bubble} data-mine={m.mine}>
          <small>{m.mine ? t("You","أنت","Vous") : owner ? name : t("Poster","صاحب الإعلان","Auteur")} · {formatDateTime(m.date,locale)}</small>
          <p dir="auto">{m.body}</p>
        </div>)}
        <ExchangeForm listing={listing} member={id} locale={locale} action="message"/>
      </details>;
    })}
  </section>;
}

export async function Conversations({viewer,locale}:{viewer:string;locale:Locale}) {
  const db=getDb();
  const rows=await db.select({id:listings.id,title:listings.title,type:listings.type,
    last:sql`max(${messages.createdAt})`}).from(messages).innerJoin(listings,eq(messages.listingId,listings.id))
    .where(and(eq(listings.hidden,false),or(eq(messages.memberId,viewer),eq(listings.userId,viewer))))
    .groupBy(listings.id).orderBy(desc(sql`max(${messages.createdAt})`));
  if (!rows.length) return null;
  return <section className={styles.threads}>
    <h2>{{ar:"رسائلي",en:"My messages",fr:"Mes messages"}[locale]}</h2>
    {rows.map(r=><Link className="btn btn-secondary btn-sm" key={r.id}
      href={`/${locale}/${r.type==="request"?"requests":"giveaways"}/${r.id}#messages`}>{r.title}</Link>)}
  </section>;
}
