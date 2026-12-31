import { notFound } from "next/navigation";
import { and,desc,inArray,sql } from "drizzle-orm";
import { getDb,isDatabaseConfigured } from "@/db";
import { communityPosts as p } from "@/db/schema";
import { active } from "@/lib/board-data";
import { isLocale } from "@/lib/i18n/config";
import { text } from "@/lib/boards";
import { parsePoint } from "@/lib/points";
import { CommunityMap } from "@/components/CommunityMap";
import s from "../community/board.module.css";

export const dynamic="force-dynamic";
export default async function MapPage({params}:{params:Promise<{lang:string}>}) {
  const {lang}=await params;
  if(!isLocale(lang)) notFound();
  const places=isDatabaseConfigured()?await getDb().select({id:p.id,title:p.title,board:p.board,location:p.location,
    pin:sql<string|null>`${p.details}->>'pin'`}).from(p).where(and(active(),inArray(p.board,["businesses","services"])))
    .orderBy(desc(p.createdAt)):[];
  return <div className={"container page-section "+s.stack}>
    <h1>{text(lang)("Community map","خريطة الجالية","Carte locale")}</h1>
    <CommunityMap lang={lang} places={places.map(({pin,...place})=>({...place,point:parsePoint(pin)}))}/>
  </div>;
}
