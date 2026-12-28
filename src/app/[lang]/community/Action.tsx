"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { boardAction } from "@/lib/board-actions";
import { text } from "@/lib/boards";
import type { Locale } from "@/lib/i18n/config";

export default function Action({lang,id,action,label,participant,revision}:{lang:Locale;id:string;action:string;label:string;participant?:string;revision?:string}) {
  const [busy,setBusy]=useState(false), [failed,setFailed]=useState(false);
  const router=useRouter(), t=text(lang);
  const writing=action==="message"||action==="comment";
  return <form onSubmit={async e=>{
    e.preventDefault();
    if(busy||(!writing&&!confirm(label+"?"))) return;
    const form=e.currentTarget;
    setBusy(true);setFailed(false);
    try {
      if(!await boardAction(new FormData(form))) throw Error();
      form.reset();
      router.refresh();
    } catch {setFailed(true);}
    finally {setBusy(false);}
  }}>
    <input type="hidden" name="action" value={action}/>
    <input type="hidden" name="id" value={id}/>
    {revision&&<input type="hidden" name="revision" value={revision}/>}
    {participant&&<input type="hidden" name="participant" value={participant}/>}
    {writing&&<textarea name="body" rows={3} required maxLength={1500} aria-label={label} disabled={busy}/>}
    <button className="btn btn-primary btn-sm" disabled={busy}>{busy?"…":label}</button>
    {failed&&<p role="alert">{t("Unable to save. Refresh and try again.","تعذّر الحفظ. حدّث الصفحة وحاول مجدداً.","Échec. Actualisez la page et réessayez.")}</p>}
  </form>;
}
