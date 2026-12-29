import { notFound } from "next/navigation";
import Link from "next/link";
import { Briefcase,House,Car,Store,HeartHandshake,GraduationCap,Plane,MessagesSquare,Wrench } from "lucide-react";
import { isLocale } from "@/lib/i18n/config";
import { boardKeys,boards,hub,text } from "@/lib/boards";
import s from "./board.module.css";

const icons = {jobs:Briefcase,services:Wrench,housing:House,rides:Car,businesses:Store,volunteering:HeartHandshake,students:GraduationCap,travel:Plane,discussions:MessagesSquare};
export default async function Hub({params}:{params:Promise<{lang:string}>}) {
  const {lang}=await params;
  if(!isLocale(lang)) notFound();
  const t=text(lang), root="/"+lang+"/community";
  return <div className={"container page-section "+s.stack}>
    <div className={s.row}><h1>{hub[lang]}</h1>
      <Link className="btn btn-primary" href={root+"/manage"}>{t("My posts and messages","منشوراتي ورسائلي","Mes publications et messages")}</Link>
    </div>
    <div className={s.grid}>{boardKeys.map(key=>{
      const Icon=icons[key], spec=boards[key];
      return <Link key={key} href={root+"/"+key} className={s.card}>
        <Icon size={30}/><h2>{spec.name[lang]}</h2><p>{spec.summary[lang]}</p>
      </Link>;
    })}</div>
  </div>;
}
