import { z } from "zod";
import { boardKeys, boards } from "./boards";
import { parsePoint } from "./points";

const base = z.object({
  board: z.enum(boardKeys),
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(3000),
  category: z.string(),
  location: z.string().trim().max(100).default(""),
});
export function parsePost(data: FormData, actor: string, now = new Date()) {
  const result = base.safeParse(Object.fromEntries(data));
  if (!result.success) return null;
  const { board, category, location } = result.data;
  const spec = boards[board];
  if (!spec.types.includes(category) || (!location && board !== "discussions")) return null;
  const details: Record<string,string> = {};
  const pin=data.get("pin");
  if(pin && (board==="businesses"||board==="services")) {
    if(typeof pin!=="string"||!parsePoint(pin)) return null;
    details.pin=pin;
  }
  let expiresAt: Date | null = null;
  for (const key of spec.fields) {
    const raw = data.get(key);
    if (raw !== null && typeof raw !== "string") return null;
    const value = raw?.trim();
    if (!value) {
      if (spec.required.includes(key)) return null;
      continue;
    }
    if (value.length > (key === "link" ? 500 : 180)) return null;
    if (key === "experience" && !/^(0|[1-9]\d?)$/.test(value)) return null;
    if (key === "whatsapp" && !/^\+?[1-9]\d{7,14}$/.test(value)) return null;
    if ((key === "freeEstimate" || key === "comparison") && value !== "yes") return null;
    if (key === "link" && (!URL.canParse(value) || !/^https?:\/\//i.test(value))) return null;
    if (key === "intent" && !["offer","request"].includes(value)) return null;
    if (key === "seats" && !/^[1-8]$/.test(value)) return null;
    if ((key === "cost" || key === "rent") && !/^\d{1,6}(\.\d{1,2})?$/.test(value)) return null;
    if (key === "date" && !z.iso.date().safeParse(value).success) return null;
    if (key === "departure") {
      if (!z.iso.datetime().safeParse(value).success || new Date(value) <= now) return null;
      expiresAt = new Date(value);
    }
    details[key] = value;
  }
  const photos = data.getAll("photo").map(String);
  if (details.comparison && (photos.length < 2 || photos[0] === photos[1])) return null;
  if (photos.length > 5 || (photos.length && board !== "housing" && board !== "services")) return null;
  for (const src of photos) {
    if (src.length > 512 || !URL.canParse(src)) return null;
    const url = new URL(src);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".public.blob.vercel-storage.com") ||
        !url.pathname.startsWith("/listings/" + actor + "/")) return null;
  }
  return { ...result.data, details, expiresAt, photos };
}
