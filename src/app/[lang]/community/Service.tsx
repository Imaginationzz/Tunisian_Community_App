import { Rating } from "@/components/Reviews";
import type { Reputation } from "@/lib/review-data";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, MessageCircle, PaintRoller, Hammer, Wrench, Car, Zap, Truck, Leaf, Droplets, Sparkles } from "lucide-react";
import { Gallery } from "@/components/Gallery";
import type { Post } from "@/lib/board-data";
import { categories, fields, text } from "@/lib/boards";
import type { Locale } from "@/lib/i18n/config";
import s from "./service.module.css";

type Props = { stats?: Reputation; post: Post; name: string; avatar: string | null; lang: Locale };
const icons: Record<string, typeof Wrench> = {
  painter: PaintRoller, carpenter: Hammer, mechanic: Car, plumbing: Droplets,
  electrical: Zap, moving: Truck, cleaning: Sparkles, landscaping: Leaf,
};

function Identity({ post, name, avatar, lang }: Props) {
  const business = post.details.businessName;
  return <div className={s.identity}>
    {avatar ? <img src={avatar} alt="" /> : <span>{Array.from(name.trim())[0]}</span>}
    <div><strong dir="auto">{business || name}</strong>
      <small>{business && <><bdi>{name}</bdi> · </>}{categories[post.category][lang]}</small>
    </div>
  </div>;
}

export function ServiceCard(props: Props) {
  const { post:p, lang } = props;
  const d=p.details, t=text(lang), Icon=icons[p.category] || Wrench;
  return <Link href={`/${lang}/community/services/${p.id}`} className={s.tile}>
    <div className={s.cover}>
      {p.photos.length ? <img loading="lazy" src={p.photos[d.comparison ? 1 : 0]} alt=""/> : <Icon size={64} strokeWidth={1.3}/>}
      {d.freeEstimate && <span>{fields.freeEstimate[lang]}</span>}
    </div>
    <div className={s.body}>
      <Identity {...props}/>
      <Rating stats={props.stats} lang={lang}/>
      <h2 dir="auto">{p.title}</h2>
      <div className={s.line}><MapPin size={16}/><bdi>{p.location}</bdi></div>
      {d.availability && <div className={s.line}><Clock size={16}/><bdi>{d.availability}</bdi></div>}
      <div className={s.foot}><strong dir="auto">{d.rate || t("Ask for pricing","استفسر عن السعر","Demander le tarif")}</strong><ArrowUpRight size={20}/></div>
    </div>
  </Link>;
}

export function ServiceProfile({ contact, ...props }: Props & { contact?: string }) {
  const {post:p,lang}=props, d=p.details, t=text(lang);
  const photos=d.comparison?p.photos.slice(2):p.photos;
  return <div className={s.profile}>
    <Link href={`/${lang}/members/${p.authorId}`}><Identity {...props}/></Link>
    <Rating stats={props.stats} lang={lang}/>
    <div className={s.line}><MapPin size={18}/><bdi>{p.location}</bdi></div>
    <div className={s.tags}>
      {d.rate && <strong dir="auto">{d.rate}</strong>}
      {d.freeEstimate && <strong>{fields.freeEstimate[lang]}</strong>}
    </div>
    {contact && <div className={s.actions}>
      <Link className={s.message} href={contact}><MessageCircle size={18}/>{t("Message provider","راسل مقدم الخدمة","Envoyer un message")}</Link>
      {d.whatsapp && <a className={s.whatsapp} href={"https://wa.me/"+d.whatsapp.replace(/^\+/,"")} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>}
    </div>}
    <p dir="auto">{p.description}</p>
    <dl>{(["experience","languages","availability","phone","whatsapp","link"] as const).map(k=>{
      const v=d[k];
      return v && <div key={k}><dt>{fields[k][lang]}</dt><dd dir="auto">{k==="link"?<a href={v} target="_blank" rel="noopener noreferrer nofollow ugc">{new URL(v).hostname} ↗</a>:v}</dd></div>;
    })}</dl>
    {p.photos.length>0 && <h2>{t("Work portfolio","نماذج الأعمال","Réalisations")}</h2>}
    {d.comparison && <div className={s.pair}>{[t("Before","قبل","Avant"),t("After","بعد","Après")].map((label,i)=>
      <figure key={label}><img src={p.photos[i]} alt={label+" · "+p.title}/><figcaption>{label}</figcaption></figure>)}</div>}
    {photos.length>0 && <Gallery photos={photos} title={p.title} locale={lang}/>}
  </div>;
}
