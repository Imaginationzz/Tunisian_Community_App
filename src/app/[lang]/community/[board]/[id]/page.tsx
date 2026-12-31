import { ShareListing } from "@/components/ShareListing";
import { Reviews } from "@/components/Reviews";
import { LiveMessages } from "@/components/LiveMessages";
import { Globe, MapPin } from "lucide-react";
import { businessLinks } from "@/lib/business-links";
import { reputations } from "@/lib/review-data";
import { ServiceProfile } from "../../Service";
import service from "../../service.module.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { formatDateTime,isLocale } from "@/lib/i18n/config";
import { getServerSession } from "@/lib/session";
import { roleFor } from "@/lib/roles";
import { boards,categories,fields,isActiveBoard,isBoard,states,text } from "@/lib/boards";
import { expired,readPost,readReplies } from "@/lib/board-data";
import Action from "../../Action";
import s from "../../board.module.css";

export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{searchParams:Promise<{reviews?:string}>;params:Promise<{lang:string;board:string;id:string}>}) {
  const {lang,board,id}=await params;
  if(!isLocale(lang)||!isBoard(board)) notFound();
  const viewer=(await getServerSession())?.user.id;
  const row=await readPost(id,viewer);
  if(!row||row.post.board!==board) notFound();
  const {post:p,name,trusted}=row;
  const business=board==="businesses"?businessLinks(p.details,p.location):undefined;
  const owner=viewer===p.authorId, admin=roleFor(viewer)==="admin";
  const t=text(lang), root="/"+lang+"/community", path=root+"/"+board;
  const status=expired(p)?"expired":p.status;
  const contact = owner || status!=="approved" ? undefined : viewer ? "#private-message"
    : "/"+lang+"/login?next="+encodeURIComponent(path+"/"+id+"#private-message");
  const props={lang,id,revision:p.updatedAt.toISOString()};
  const [replies,ratings]=await Promise.all([readReplies(p,viewer),board==="services"?reputations([id]):undefined]);
  const stats=ratings?.get(id);
  const page=Math.min(10000,Math.max(1,parseInt((await searchParams).reviews||"1",10)||1));
  const threads=new Map<string,typeof replies>();
  if(viewer&&!owner) threads.set(viewer,[]);
  for(const item of replies) {
    const key=item.reply.participantId;
    if(!key) continue;
    if(!threads.has(key)) threads.set(key,[]);
    threads.get(key)!.push(item);
  }
  const renderReply=({reply,name}:typeof replies[number])=><div className={s.reply} key={reply.id}>
    <strong>{name}</strong> · <small>{formatDateTime(reply.createdAt,lang)}</small>
    <p dir="auto">{reply.body}</p>
    {!reply.participantId&&(admin||reply.authorId===viewer)&&<Action lang={lang} id={reply.id} action="removeComment" label={t("Delete comment","حذف التعليق","Supprimer le commentaire")}/>}
  </div>;
  return <div className={"container page-section "+s.narrow}>
    {viewer&&status==="approved"&&<LiveMessages lang={lang} kind="community" item={id}
      latest={replies.filter(r=>r.reply.participantId).at(-1)?.reply.id??""}/>}
    <div className={s.row}><Link href={isActiveBoard(board)?path:root}>{boards[board].name[lang]}</Link>
      {admin&&<Link href={root+"/manage?view=admin&status=pending"}>{t("Review queue","قائمة المراجعة","À examiner")}</Link>}</div>
    <article className={s.card}>
      <strong>{categories[p.category][lang]} · {states[status][lang]}</strong>
      <h1 dir="auto">{p.title}</h1>
      {status==="approved" && <ShareListing locale={lang} title={p.title}/>}
      {(business?.website || business?.maps) && <div className={s.businessActions}>
        {business.website && <a className="btn btn-primary" href={business.website.href} target="_blank" rel="noopener noreferrer nofollow ugc">
          <Globe size={18} aria-hidden="true"/>{t("Visit Website","زيارة الموقع","Visiter le site")}
        </a>}
        {business.maps && <a className="btn btn-secondary" href={business.maps} target="_blank" rel="noopener noreferrer">
          <MapPin size={18} aria-hidden="true"/>{t("View on Google Maps","عرض على خرائط Google","Voir sur Google Maps")}
        </a>}
      </div>}
      {board==="services"?<ServiceProfile stats={stats} post={p} name={name} avatar={row.avatar} lang={lang} contact={contact}/>:<>
      <small><Link href={"/"+lang+"/members/"+p.authorId}>{name}{trusted?" ✓":""}</Link> · {formatDateTime(p.createdAt,lang)}</small>
      {p.photos.length>0&&<Gallery photos={p.photos} title={p.title} locale={lang}/>}
      <p dir="auto">{p.description}</p>
      {p.location&&<strong>{p.location}</strong>}
      <dl>{boards[board].fields.map(k=>{
        if(business && k==="link") return business.website &&
          <div className={s.row} key={k}><dt>{t("Website","الموقع الإلكتروني","Site web")}</dt><dd dir="ltr">{business.website.hostname}</dd></div>;
        const v=p.details[k];
        return v&&<div className={s.row} key={k}><dt>{k==="departure"?t("Departure (Ottawa)","المغادرة بتوقيت أوتاوا","Départ (Ottawa)"):fields[k][lang]}</dt>
          <dd>{k==="intent"?categories[v][lang]:k==="departure"?formatDateTime(v,lang):k==="link"?<a href={v} target="_blank" rel="noopener noreferrer nofollow ugc">{new URL(v).hostname} ↗</a>:v}</dd></div>;
      })}</dl></>}
      <div className={s.row}>
        {owner&&isActiveBoard(board)&&p.status!=="closed"&&<Link href={path+"/new?edit="+id}>{t("Edit","تعديل","Modifier")}</Link>}
        {admin&&status==="pending"&&<>
          <Action {...props} action="approve" label={t("Approve","قبول","Approuver")}/>
          <Action {...props} action="reject" label={t("Reject","رفض","Refuser")}/>
        </>}
        {(owner||admin)&&p.status!=="closed"&&<Action {...props} action="close" label={t("Close post","إغلاق المنشور","Fermer la publication")}/>}
      </div>
    </article>
    {stats&&<Reviews id={id} lang={lang} viewer={viewer} admin={admin} owner={owner} active={status==="approved"} stats={stats} page={page}/>}
    {board==="discussions"&&<section className={s.card}>
      <h2>{t("Public replies","تعليقات عامة","Réponses publiques")}</h2>
      {replies.filter(item=>!item.reply.participantId).map(renderReply)}
      {viewer&&status==="approved"&&<Action lang={lang} id={id} action="comment" label={t("Post publicly","نشر تعليق عام","Commenter publiquement")}/>}
    </section>}
    {!viewer&&board!=="services"&&<Link className="btn btn-primary" href={"/"+lang+"/login"}>{t("Sign in to respond","سجّل الدخول للرد","Se connecter pour répondre")}</Link>}
    {Array.from(threads,([participant,items])=><section key={participant} id={owner?undefined:"private-message"} className={s.card+" "+service.thread}>
      <h2>{t("Private conversation with","محادثة خاصة مع","Conversation privée avec")} {owner?items.find(i=>i.reply.authorId===participant)?.name:name}</h2>
      {items.map(renderReply)}
      {status==="approved"&&<Action lang={lang} id={id} action="message" participant={participant} label={t("Send privately","إرسال رسالة خاصة","Envoyer en privé")}/>}
    </section>)}
  </div>;
}
