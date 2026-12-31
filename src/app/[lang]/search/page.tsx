import Link from "next/link";
import { notFound } from "next/navigation";
import { Discover } from "@/components/Discover";
import { getDb, isDatabaseConfigured } from "@/db";
import { SEED_EVENTS, SEED_LISTINGS } from "@/db/seed-data";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { NEWCOMER_GUIDES } from "@/lib/content/newcomers";
import { HELPFUL_LINKS, LOCAL_SPOTS, OFFICIAL_CONTACTS } from "@/lib/content/info";
import { isLocale } from "@/lib/i18n/config";
import { text } from "@/lib/boards";
import { topics, isTopic, topicName, topicPath } from "@/lib/topics";
import { publicSearch, pageSize, type Hit } from "@/lib/search";
import s from "../community/board.module.css";

export default async function SearchPage({params,searchParams}:{params:Promise<{lang:string}>;searchParams:Promise<Record<string,string|string[]>>}) {
  const {lang}=await params;
  if(!isLocale(lang)) notFound();
  const query=await searchParams;
  const q=typeof query.q==="string"? query.q.trim().slice(0,100):"";
  const topic=typeof query.topic==="string" && isTopic(query.topic)?query.topic:"";
  const page=Math.min(10000,Math.max(1,parseInt(String(query.page))||1));
  const t=text(lang);
  const dict=getDictionary(lang);
  const matches=(value:string)=>value.toLowerCase().includes(q.toLowerCase());
  const guides=q&&!topic&&page===1?[
    {path:"info",label:dict.info,content:[...HELPFUL_LINKS,...LOCAL_SPOTS,...OFFICIAL_CONTACTS]},
    {path:"newcomers",label:dict.newcomers,content:NEWCOMER_GUIDES},
  ].filter(g=>matches(g.label.title+" "+g.label.sub+" "+JSON.stringify(g.content).replace(/"\w+":/g," "))):[];
  let rows:Hit[]=[];
  if(q && isDatabaseConfigured()) rows=(await getDb().execute<Hit>(publicSearch(q,topic,page))).rows;
  else if(q) {
    const demo:Hit[]=[...SEED_LISTINGS,...SEED_EVENTS].map(r=>({
      id:r.id,title:r.title,description:r.description.slice(0,180),place:"location" in r?r.location:r.area,
      topic:"type" in r?r.type==="giveaway"?"giveaways":"requests":"events"
    }));
    rows=demo.filter(r=>(!topic||topic===r.topic)&&matches([r.title,r.place,r.description,r.topic].join(" ")))
      .slice((page-1)*pageSize,page*pageSize+1);
  }
  const url=(topic:string,page=1)=>"?"+new URLSearchParams({q,topic,page:String(page)});
  return <div className={"container page-section "+s.stack}>
    <h1>{t("Search Hometna","ابحث في حومتنا","Rechercher dans Hometna")}</h1>
    <Discover lang={lang} query={q}/>
    <nav className={s.row}>{(["",...topics] as const).map(k=><Link key={k} href={url(k)}
      className={"btn btn-sm "+(k===topic?"btn-primary":"btn-secondary")} aria-current={k===topic?"page":undefined}>
      {k?topicName(k,lang):t("All","الكل","Tout")}</Link>)}</nav>
    {guides.map(g=><Link key={g.path} href={`/${lang}/${g.path}`} className={s.card}>
      <strong>{g.label.title}</strong>{g.label.sub}
    </Link>)}
    {q&&!rows.length&&!guides.length&&<p>{t("No matches. Try a different keyword.","لا توجد نتائج. جرّب كلمة أخرى.","Aucun résultat. Essayez un autre mot.")}</p>}
    <div className={s.grid}>{rows.slice(0,pageSize).map(r=>
      <Link key={r.topic+r.id} className={s.card} href={`/${lang}/${topicPath(r.topic)}/${encodeURIComponent(r.id)}`}>
        <strong>{topicName(r.topic,lang)} · {r.place}</strong><h2 dir="auto">{r.title}</h2><p dir="auto">{r.description}</p>
      </Link>)}</div>
    <div className={s.row}>
      {page>1&&<Link href={url(topic,page-1)}>{t("Previous","السابق","Précédent")}</Link>}
      {rows.length>pageSize&&<Link href={url(topic,page+1)}>{t("Next","التالي","Suivant")}</Link>}
    </div>
  </div>;
}
