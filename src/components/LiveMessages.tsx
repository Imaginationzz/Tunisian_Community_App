"use client";
import { useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { text } from "@/lib/boards";
import type { Locale } from "@/lib/i18n/config";

export function LiveMessages({lang,latest,kind="",item="",member=""}:{
  lang:Locale;latest:string;kind?:string;item?:string;member?:string;
}) {
  const router=useRouter();
  const [connected,setConnected]=useState(false);
  useEffect(()=>{
    let source:EventSource|undefined;
    function connect(){
      source?.close();
      if(document.hidden || !navigator.onLine) {setConnected(false);return;}
      source=new EventSource("/api/messages/live?"+new URLSearchParams({kind,item,member}));
      source.onopen=()=>setConnected(true);
      source.onerror=()=>setConnected(false);
      source.onmessage=e=>{
        if(JSON.parse(e.data)!==latest) router.refresh();
      };
    }
    connect();
    document.addEventListener("visibilitychange",connect);
    window.addEventListener("online",connect);
    window.addEventListener("offline",connect);
    return ()=>{
      source?.close();
      document.removeEventListener("visibilitychange",connect);
      window.removeEventListener("online",connect);
      window.removeEventListener("offline",connect);
    };
  },[router,kind,item,member,latest]);
  const t=text(lang);
  return <small role="status" style={{color:"var(--color-primary)"}}>
    {connected?t("● Live messages","● الرسائل المباشرة","● Messages en direct"):t("Connecting…","جارٍ الاتصال…","Connexion…")}
  </small>;
}
