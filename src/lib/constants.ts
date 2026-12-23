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
  | "gatineau";

export type ConditionKey = "new" | "gently_used" | "well_loved" | "any";
export type ListingType = "giveaway" | "request";
export type ListingStatus = "available" | "reserved" | "completed";
export type EventCategory = "community" | "culture" | "workshop" | "family" | "sports";

export const CATEGORIES: { key: CategoryKey; en: string; ar: string }[] = [
  { key: "furniture", en: "Furniture", ar: "أثاث" },
  { key: "winter_clothes", en: "Winter Clothes", ar: "ملابس شتوية" },
  { key: "kids_baby", en: "Kids & Baby", ar: "أطفال ورضّع" },
  { key: "kitchen", en: "Kitchen & Home", ar: "مطبخ ومنزل" },
  { key: "electronics", en: "Electronics", ar: "إلكترونيات" },
  { key: "books", en: "Books & Study", ar: "كتب ودراسة" },
  { key: "other", en: "Other", ar: "أخرى" },
];

export const OTTAWA_AREAS: { key: AreaKey; en: string; ar: string }[] = [
  { key: "centretown", en: "Downtown / Centretown", ar: "وسط المدينة" },
  { key: "kanata", en: "Kanata", ar: "كاناتا" },
  { key: "barrhaven", en: "Barrhaven", ar: "بارهافن" },
  { key: "orleans", en: "Orleans", ar: "أورليانز" },
  { key: "nepean", en: "Nepean / Algonquin", ar: "نيبيان" },
  { key: "glebe", en: "The Glebe / Old Ottawa", ar: "غليب / أوتاوا القديمة" },
  { key: "alta_vista", en: "Alta Vista / Billings", ar: "ألتا فيستا" },
  { key: "gatineau", en: "Gatineau Side", ar: "غاتينو" },
];

export const CONDITIONS: { key: ConditionKey; en: string; ar: string }[] = [
  { key: "new", en: "Like New", ar: "شبه جديد" },
  { key: "gently_used", en: "Gently Used", ar: "مستعمل بحالة جيدة" },
  { key: "well_loved", en: "Well Used", ar: "مستعمل" },
];

export const EVENT_CATEGORIES: { key: EventCategory; en: string; ar: string }[] = [
  { key: "community", en: "Community Meetup", ar: "لقاء جالية" },
  { key: "culture", en: "Culture & Heritage", ar: "ثقافة وتراث" },
  { key: "workshop", en: "Workshop / Info Session", ar: "ورشة / جلسة إعلامية" },
  { key: "family", en: "Family & Kids", ar: "عائلات وأطفال" },
  { key: "sports", en: "Sports & Outdoors", ar: "رياضة وهواء طلق" },
];

export function getCategoryLabel(key: string, locale: "ar" | "en"): string {
  return CATEGORIES.find((c) => c.key === key)?.[locale] ?? key;
}

export function getAreaLabel(key: string, locale: "ar" | "en"): string {
  return OTTAWA_AREAS.find((a) => a.key === key)?.[locale] ?? key;
}

export function getConditionLabel(key: string, locale: "ar" | "en"): string {
  return CONDITIONS.find((c) => c.key === key)?.[locale] ?? key;
}

export function getEventCategoryLabel(key: string, locale: "ar" | "en"): string {
  return EVENT_CATEGORIES.find((c) => c.key === key)?.[locale] ?? key;
}

export function getStatusLabel(status: string, type: ListingType, locale: "ar" | "en"): string {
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
