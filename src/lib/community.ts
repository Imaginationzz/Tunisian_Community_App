import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(240),
});

export const reasons = {
  spam: { fr: "Publicité indésirable", en: "Spam or advertising", ar: "إعلانات مزعجة" },
  scam: { fr: "Fraude possible", en: "Possible scam", ar: "اشتباه في احتيال" },
  unsafe: { fr: "Contenu dangereux ou offensant", en: "Unsafe or offensive content", ar: "محتوى خطير أو مسيء" },
  other: { fr: "Autre", en: "Other", ar: "سبب آخر" },
};

export const listingAction = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["save", "unsave"]) }),
  z.object({
    action: z.literal("report"),
    reason: z.enum(Object.keys(reasons) as (keyof typeof reasons)[]),
    details: z.string().trim().max(500),
  }),
]);
