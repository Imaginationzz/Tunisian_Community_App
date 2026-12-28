import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import type { Search } from "@/lib/board-data";
import BoardList from "../BoardList";

export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{lang:string}>;searchParams:Promise<Search>}) {
  const {lang}=await params;
  if(!isLocale(lang)) notFound();
  return <BoardList lang={lang} query={await searchParams}/>;
}
