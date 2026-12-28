export type CategoryKey =
  | "furniture"
  | "winter_clothes"
  | "kids_baby"
  | "kitchen"
  | "electronics"
  | "books"
  | "other";

export type AreaKey =
  | "centretown"
  | "kanata"
  | "barrhaven"
  | "orleans"
  | "nepean"
  | "glebe"
  | "alta_vista"
  | "gatineau" | "vanier" | "gloucester" | "riverside_south" | "stittsville" | "westboro" | "hunt_club" | "aylmer" | "hull";

export type ConditionKey = "new" | "gently_used" | "well_loved" | "any";
export type ListingType = "giveaway" | "request";
export type ListingStatus = "available" | "reserved" | "completed";
export type EventCategory = "community" | "culture" | "workshop" | "family" | "sports";

export const CATEGORIES: { key: CategoryKey; fr: string; en: string; ar: string }[] = [
  { key: "furniture", fr: "Meubles", en: "Furniture", ar: "أثاث" },
  { key: "winter_clothes", fr: "Vêtements d’hiver", en: "Winter Clothes", ar: "ملابس شتوية" },
  { key: "kids_baby", fr: "Enfants et bébés", en: "Kids & Baby", ar: "أطفال ورضّع" },
  { key: "kitchen", fr: "Cuisine et maison", en: "Kitchen & Home", ar: "مطبخ ومنزل" },
  { key: "electronics", fr: "Électronique", en: "Electronics", ar: "إلكترونيات" },
  { key: "books", fr: "Livres et études", en: "Books & Study", ar: "كتب ودراسة" },
  { key: "other", fr: "Autres", en: "Other", ar: "أخرى" },
];

export const OTTAWA_AREAS: { key: AreaKey; fr: string; en: string; ar: string }[] = [
  { key: "centretown", fr: "Centre-ville", en: "Downtown / Centretown", ar: "وسط المدينة" },
  { key: "kanata", fr: "Kanata", en: "Kanata", ar: "كاناتا" },
  { key: "barrhaven", fr: "Barrhaven", en: "Barrhaven", ar: "بارهافن" },
  { key: "orleans", fr: "Orléans", en: "Orleans", ar: "أورليانز" },
  { key: "nepean", fr: "Nepean", en: "Nepean / Algonquin", ar: "نيبيان" },
  { key: "glebe", fr: "Le Glebe", en: "The Glebe / Old Ottawa", ar: "غليب / أوتاوا القديمة" },
  { key: "alta_vista", fr: "Alta Vista", en: "Alta Vista / Billings", ar: "ألتا فيستا" },
  {"key":"vanier","en":"Vanier","fr":"Vanier","ar":"فانييه"},
  {"key":"gloucester","en":"Gloucester","fr":"Gloucester","ar":"غلوستر"},
  {"key":"riverside_south","en":"Riverside South","fr":"Riverside South","ar":"ريفرسايد ساوث"},
  {"key":"stittsville","en":"Stittsville","fr":"Stittsville","ar":"ستيتسفيل"},
  {"key":"westboro","en":"Westboro","fr":"Westboro","ar":"ويستبورو"},
  {"key":"hunt_club","en":"Hunt Club","fr":"Hunt Club","ar":"هانت كلوب"},
  {"key":"aylmer","en":"Aylmer","fr":"Aylmer","ar":"أيلمر"},
  {"key":"hull","en":"Hull","fr":"Hull","ar":"هال"},
  { key: "gatineau", fr: "Gatineau", en: "Gatineau Side", ar: "غاتينو" },
];

export const CONDITIONS: { key: ConditionKey; fr: string; en: string; ar: string }[] = [
  { key: "new", fr: "Comme neuf", en: "Like New", ar: "شبه جديد" },
  { key: "gently_used", fr: "Bon état", en: "Gently Used", ar: "مستعمل بحالة جيدة" },
  { key: "well_loved", fr: "Usagé", en: "Well Used", ar: "مستعمل" },
];

export const EVENT_CATEGORIES: { key: EventCategory; fr: string; en: string; ar: string }[] = [
  { key: "community", fr: "Rencontre", en: "Community Meetup", ar: "لقاء جالية" },
  { key: "culture", fr: "Culture et patrimoine", en: "Culture & Heritage", ar: "ثقافة وتراث" },
  { key: "workshop", fr: "Atelier", en: "Workshop / Info Session", ar: "ورشة / جلسة إعلامية" },
  { key: "family", fr: "Familles", en: "Family & Kids", ar: "عائلات وأطفال" },
  { key: "sports", fr: "Sports", en: "Sports & Outdoors", ar: "رياضة وهواء طلق" },
];

export function getCategoryLabel(key: string, locale: "ar" | "en" | "fr"): string {
  return CATEGORIES.find((c) => c.key === key)?.[locale] ?? key;
}

export function getAreaLabel(key: string, locale: "ar" | "en" | "fr"): string {
  return OTTAWA_AREAS.find((a) => a.key === key)?.[locale] ?? key;
}

export function getConditionLabel(key: string, locale: "ar" | "en" | "fr"): string {
  return CONDITIONS.find((c) => c.key === key)?.[locale] ?? key;
}

export function getEventCategoryLabel(key: string, locale: "ar" | "en" | "fr"): string {
  return EVENT_CATEGORIES.find((c) => c.key === key)?.[locale] ?? key;
}

export function getStatusLabel(status: string, type: ListingType, locale: "ar" | "en" | "fr"): string {
  if (locale === "fr") {
    if (status === "reserved") return "Réservé";
    if (type === "request") return status === "available" ? "Demande ouverte" : "Satisfaite";
    return status === "available" ? "Disponible" : "Donné";
  }
  if (status === "available") {
    if (type === "request") return locale === "ar" ? "طلب مفتوح" : "Open Request";
    return locale === "ar" ? "متاح مجاناً" : "Available";
  }
  if (status === "reserved") {
    return locale === "ar" ? "محجوز" : "Reserved";
  }
  if (type === "request") return locale === "ar" ? "تمّت التلبية" : "Fulfilled";
  return locale === "ar" ? "تمّ التسليم" : "Given Away";
}

export function getWhatsAppHref(contact: string): string | null {
  const digits = contact.replace(/[^\d]/g, "");
  if (digits.length >= 10 && digits.length <= 15 && !contact.includes("@")) {
    const normalized = digits.length === 10 ? `1${digits}` : digits;
    return `https://wa.me/${normalized}`;
  }
  return null;
}

export function getMailtoHref(contact: string): string | null {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim())) {
    return `mailto:${contact.trim()}`;
  }
  return null;
}
