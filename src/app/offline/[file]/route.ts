import { NEWCOMER_GUIDES } from "@/lib/content/newcomers";

export const dynamic = "force-static";
export function generateStaticParams() {
  return [{ file: "ar.html" }, { file: "en.html" }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file !== "ar.html" && file !== "en.html") return new Response(null, { status: 404 });
  const ar = file === "ar.html";
  const lang = ar ? "ar" : "en";
  const escape = (text = "") => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const sections = NEWCOMER_GUIDES.map(section => `<details>
    <summary>${escape(ar ? section.titleAr : section.titleEn)}</summary>
    <ul>${section.items.map(item => `<li><b>${escape(item[lang])}</b><br>${escape(ar ? item.hintAr : item.hintEn)}</li>`).join("")}</ul>
  </details>`).join("");
  return new Response(`<!doctype html><html lang="${lang}" dir="${ar ? "rtl" : "ltr"}">
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="robots" content="noindex"><title>Hometna Ottawa</title>
    <style>body{margin:3rem auto;padding:0 1.2rem;max-width:38rem;font:1rem/1.65 system-ui;color:#122739;background:#faf7f2}
    img{border-radius:16px}a,summary{color:#10507f;font-weight:bold}details{background:white;border:1px solid #e4dbce;border-radius:16px;padding:1rem;margin:.7rem 0}li{margin-bottom:1rem}</style>
    <img src="/icon-192.png" width="64" height="64" alt="Hometna Ottawa">
    <h1>${ar ? "لا يوجد اتصال بالإنترنت" : "You’re offline"}</h1>
    <a href="/${lang}">${ar ? "إعادة المحاولة" : "Try again"}</a> ·
    <a href="/offline/${ar ? "en" : "ar"}.html">${ar ? "English" : "العربية"}</a>
    <h2>${ar ? "دليل الوافدين" : "Newcomers guide"}</h2>${sections}</html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
