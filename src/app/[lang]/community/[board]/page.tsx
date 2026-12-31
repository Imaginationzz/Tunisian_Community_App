import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { isActiveBoard } from "@/lib/boards";
import type { Search } from "@/lib/board-data";
import BoardList from "../BoardList";

export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{lang:string;board:string}>;searchParams:Promise<Search>}) {
  const {lang,board}=await params;
  if(!isLocale(lang)||!isActiveBoard(board)) notFound();
  return <BoardList lang={lang} board={board} query={await searchParams}/>;
}
