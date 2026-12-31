import { reputations } from "@/lib/review-data";
import { ServiceCard } from "./Service";
import service from "./service.module.css";
import Conversations from "./Conversations";
import Link from "next/link";
import { redirect,notFound } from "next/navigation";
import { isDatabaseConfigured } from "@/db";
import { getServerSession } from "@/lib/session";
import { roleFor } from "@/lib/roles";
import { boards,boardKeys,categories,offerService,hub,states,text,type Board } from "@/lib/boards";
import { formatDateTime,type Locale } from "@/lib/i18n/config";
import { browse,expired,param,pageSize,type Search } from "@/lib/board-data";
import s from "./board.module.css";

export default async function BoardList({lang,board,query}:{lang:Locale;board?:Board;query:Search}) {
  const t=text(lang), root="/"+lang+"/community", manage=root+"/manage";
  const viewer=board?undefined:(await getServerSession())?.user.id;
  if(!board&&!viewer) redirect("/"+lang+"/login");
  const admin=roleFor(viewer)==="admin", view=param(query,"view");
  const scope=board?"public":view==="admin"?"admin":"mine";
  if(scope==="admin"&&!admin) notFound();
  const tabs={mine:t("My posts","منشوراتي","Mes publications"),inbox:t("Private messages","رسائل خاصة","Messages privés"),admin:t("Review posts","مراجعة المنشورات","Modération")};
  const spec=board?boards[board]:null;
  const page=Math.min(10000,Math.max(1,parseInt(param(query,"page"),10)||1));
  if (!board && viewer && view==="inbox") return <div className="container page-section">
    <nav className={s.row}>
      <Link href={root}>{hub[lang]}</Link>
      <Link href={manage}>{tabs.mine}</Link>
      {admin && <Link href={manage+"?view=admin"}>{tabs.admin}</Link>}
    </nav>
    <Conversations viewer={viewer} lang={lang} query={query} page={page}/>
  </div>;
  const filters=new URLSearchParams();
  for(const key of ["q","area",...(board?["category"]:["view","board","status"]),...(board==="housing"?["intent","max"]:[])]) {
    if(param(query,key)) filters.set(key,param(query,key));
  }
  const rows=isDatabaseConfigured()?await browse({...Object.fromEntries(filters),...(board?{board}:{})},page,scope,viewer):[];
  const ratings=board==="services"?await reputations(rows.slice(0,pageSize).map(r=>r.post.id)):undefined;
  const next=(n:number)=>"?"+filters.toString()+"&page="+n;
  const all=t("All types","كل الأنواع","Tous les types");
  return <div className={"container page-section "+s.stack}>
    <div className={s.row}><Link href={root}>{hub[lang]}</Link>
      {(board==="businesses"||board==="services")&&<Link href={`/${lang}/map`}>{t("Community map","خريطة الجالية","Carte locale")}</Link>}
      {board?<Link href={manage}>{tabs.mine}</Link>:admin&&<Link href={"/"+lang+"/admin"}>{t("Dashboard","لوحة الإدارة","Tableau de bord")}</Link>}
    </div>
    {spec?<div className={s.row}><div><h1>{spec.name[lang]}</h1><p>{spec.summary[lang]}</p></div>
      <Link className="btn btn-primary" href={root+"/"+board+"/new"}>{board==="services"?offerService[lang]:t("New post","منشور جديد","Publier")}</Link>
    </div>:<nav className={s.row}>{Object.entries(tabs).map(([key,label])=> (admin||key!=="admin")&&
      <Link key={key} className={key===scope?"btn btn-primary":"btn"} href={manage+"?view="+key}>{label}</Link>)}</nav>}
    <form className={s.filters} key={filters.toString()}>
      {!board&&<input type="hidden" name="view" value={scope}/>}
      <input name="q" type="search" defaultValue={param(query,"q")} placeholder={t("Search","بحث","Rechercher")}/>
      {board!=="discussions"&&<input name="area" defaultValue={param(query,"area")} placeholder={t("Location","المكان","Lieu")}/>}
      {spec?<select name="category" aria-label={all} defaultValue={param(query,"category")}><option value="">{all}</option>
        {spec.types.map(k=><option key={k} value={k}>{categories[k][lang]}</option>)}</select>:
        <select name="board" aria-label={hub[lang]} defaultValue={param(query,"board")}><option value="">{hub[lang]}</option>
          {boardKeys.map(k=><option key={k} value={k}>{boards[k].name[lang]}</option>)}</select>}
      {scope==="admin"&&<select name="status" aria-label={tabs.admin} defaultValue={param(query,"status")}>
        <option value="">{t("All statuses","كل الحالات","Tous les statuts")}</option>
        {["pending","approved","rejected","closed"].map(k=><option key={k} value={k}>{states[k][lang]}</option>)}</select>}
      {board==="housing"&&<><select name="intent" aria-label={all} defaultValue={param(query,"intent")}><option value="">{t("Offers and requests","العروض والطلبات","Offres et demandes")}</option>
        {["offer","request"].map(k=><option key={k} value={k}>{categories[k][lang]}</option>)}</select>
        <input type="number" name="max" min="0" max="999999" placeholder={t("Max rent ($)","أقصى إيجار ($)","Loyer max ($)")} defaultValue={param(query,"max")}/></>}
      <button className="btn btn-primary">{t("Filter","تصفية","Filtrer")}</button>
    </form>
    {!rows.length&&<p className={s.card}>{t("No posts found.","لا توجد منشورات.","Aucune publication.")}</p>}
    <div className={board==="services"?service.grid:s.grid}>{rows.slice(0,pageSize).map(({post:p,name,avatar})=>
      board==="services"?<ServiceCard stats={ratings?.get(p.id)} key={p.id} post={p} name={name} avatar={avatar} lang={lang}/>:
      <Link className={s.card} key={p.id} href={root+"/"+p.board+"/"+p.id}>
        {p.photos[0]&&<img src={p.photos[0]} alt=""/>}
        <small>{boards[p.board as Board].name[lang]} · {categories[p.category][lang]} {p.details.intent&&categories[p.details.intent][lang]}</small>
        {!board&&<strong>{states[expired(p)?"expired":p.status][lang]}</strong>}
        <h2 dir="auto">{p.title}</h2>
        <p>{[p.location,p.details.destination].filter(Boolean).join(" → ")}</p>
        <strong>{p.details.rate||p.details.salary|| (p.details.rent||p.details.cost?"$"+(p.details.rent||p.details.cost):"")}</strong>
        <small>{name} · {formatDateTime(p.expiresAt||p.createdAt,lang)}</small>
      </Link>)}</div>
    <div className={s.row}>{page>1&&<Link href={next(page-1)}>{t("Previous","السابق","Précédent")}</Link>}
      {rows.length>pageSize&&<Link href={next(page+1)}>{t("Next","التالي","Suivant")}</Link>}</div>
  </div>;
}
