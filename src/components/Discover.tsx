import Link from "next/link";
import { MapPinned, MessagesSquare, Search } from "lucide-react";
import { text } from "@/lib/boards";
import type { Locale } from "@/lib/i18n/config";
import s from "./Discover.module.css";

export function Discover({lang, query=""}:{lang:Locale; query?:string}) {
  const t=text(lang);
  const label=t("Search Hometna","ابحث في حومتنا","Rechercher dans Hometna");
  return <div className={s.tools}>
    <form role="search" action={`/${lang}/search`} key={query}>
      <input type="search" name="q" dir="auto" aria-label={label} placeholder={label} defaultValue={query} maxLength={100} required/>
      <button className="btn btn-primary" aria-label={label}><Search size={19}/></button>
    </form>
    <Link href={`/${lang}/map`}><MapPinned size={18}/>{t("Community map","خريطة الجالية","Carte locale")}</Link>
    <Link href={`/${lang}/community/manage?view=inbox`}><MessagesSquare size={18}/>{t("Messages","الرسائل","Messages")}</Link>
  </div>;
}
