import Link from "next/link";
import { getDb } from "@/db";
import { LiveMessages } from "@/components/LiveMessages";
import { text } from "@/lib/boards";
import { param, type Search } from "@/lib/board-data";
import { formatDateTime, type Locale } from "@/lib/i18n/config";
import { conversationQuery, conversationPageSize, type ConversationRow } from "@/lib/conversations";
import { ExchangeForm } from "@/components/ExchangeForm";
import Action from "./Action";
import s from "./board.module.css";
import styles from "@/components/Exchange.module.css";

export default async function Conversations({viewer,lang,query,page}:{
  viewer:string; lang:Locale; query:Search; page:number;
}) {
  const t=text(lang);
  const labels = {
    giveaway:t("Giveaways","هدايا","Dons"),
    request:t("Requests","طلبات","Demandes"),
    community:t("Community","المجتمع","Communauté"),
  };
  const kind=param(query,"kind");
  const filter=Object.hasOwn(labels,kind)?kind:"";
  const item=param(query,"item"), member=param(query,"member");
  const detail=Boolean(filter && item && member);
  const result=await getDb().execute<ConversationRow>(
    conversationQuery(viewer,page,filter,detail?item:"",detail?member:"")
  );
  const rows=result.rows.slice(0,conversationPageSize);
  const first=rows[0];
  const href=(fields:Record<string,string>)=>"?"+new URLSearchParams({view:"inbox",...fields});
  const thread=(r:ConversationRow)=>({kind:r.kind,item:r.item,member:r.member});
  const paginate=(n:number)=>href({...(detail && first?thread(first):{kind:filter}),page:String(n)});
  const you=t("You","أنت","Vous");
  const title=t("Private messages","الرسائل الخاصة","Messages privés");
  return <section className={s.stack} style={{overflowWrap:"anywhere"}}>
    <h1>{title}</h1>
    {page===1&&<LiveMessages lang={lang} latest={first?.id??""} kind={filter} item={detail?item:""} member={detail?member:""}/>}
    {detail?<Link href={href({})}>{t("All conversations","كل المحادثات","Toutes les conversations")}</Link>:
      <nav className={s.row} aria-label={title}>
        {Object.entries({"":t("All","الكل","Tout"),...labels}).map(([key,label])=>
          <Link key={key} className={"btn btn-sm "+(filter===key?"btn-primary":"btn-secondary")}
            aria-current={filter===key?"page":undefined} href={href({kind:key})}>{label}</Link>)}
      </nav>}
    {!first?<p>{t("No messages here.","لا توجد رسائل هنا.","Aucun message ici.")}</p>:
      detail?<div className={s.card}>
        <h2><bdi>{first.name}</bdi></h2>
        <Link href={`/${lang}/${first.kind==="community"?"community/"+first.board:first.kind==="request"?"requests":"giveaways"}/${encodeURIComponent(first.item)}`}>
          <bdi>{first.title}</bdi>
        </Link>
        {rows.reverse().map(r=><div key={r.id} className={styles.bubble} data-mine={r.mine}>
          <small><bdi>{r.mine?you:r.name}</bdi> · {formatDateTime(r.sent,lang)}</small>
          <p dir="auto">{r.body}</p>
        </div>)}
        {page===1 && (first.kind==="community"?
          <Action lang={lang} id={item} action="message" participant={member} label={t("Reply","رد","Répondre")}/>:
          <ExchangeForm listing={item} member={member} locale={lang} action="message"/>)}
      </div>:rows.map(r=><Link key={href(thread(r))} className={s.card} href={href(thread(r))}>
        <div className={s.row}><strong><bdi>{r.name}</bdi></strong><small>{formatDateTime(r.sent,lang)}</small></div>
        <div>{labels[r.kind]} · <bdi>{r.title}</bdi></div>
        <p>{r.mine && you+" · "}<bdi>{r.body.length>120?r.body.slice(0,120)+"…":r.body}</bdi></p>
      </Link>)}
    <div className={s.row}>
      {page>1 && <Link href={paginate(page-1)}>{t("Newer","الأحدث","Plus récents")}</Link>}
      {result.rows.length>conversationPageSize && <Link href={paginate(page+1)}>{t("Older","الأقدم","Plus anciens")}</Link>}
    </div>
  </section>;
}
