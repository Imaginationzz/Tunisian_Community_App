import { notFound,redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n/config";
import { isActiveBoard } from "@/lib/boards";
import { param,readPost,type Search } from "@/lib/board-data";
import { getServerSession } from "@/lib/session";
import { roleFor } from "@/lib/roles";
import PostForm from "../../PostForm";

export const dynamic="force-dynamic";
export default async function Page({params,searchParams}:{params:Promise<{lang:string;board:string}>;searchParams:Promise<Search>}) {
  const {lang,board}=await params;
  if(!isLocale(lang)||!isActiveBoard(board)) notFound();
  const viewer=(await getServerSession())?.user.id;
  if(!viewer) redirect("/"+lang+"/login?next="+encodeURIComponent("/"+lang+"/community/"+board+"/new"));
  const id=param(await searchParams,"edit");
  const post=id?(await readPost(id,viewer))?.post:undefined;
  if(id&&(!post||post.board!==board||post.authorId!==viewer||post.status==="closed")) notFound();
  return <PostForm lang={lang} board={board} post={post} admin={roleFor(viewer)==="admin"} uploads={!!process.env.BLOB_READ_WRITE_TOKEN}/>;
}
