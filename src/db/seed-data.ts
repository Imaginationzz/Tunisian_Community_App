import type { AreaKey, CategoryKey, ConditionKey, EventCategory, ListingStatus, ListingType } from "@/lib/constants";

export interface PublicListing {
  featured?: boolean;
  id: string;
  type: ListingType;
  title: string;
  description: string;
  category: CategoryKey;
  area: AreaKey;
  condition: ConditionKey;
  status: ListingStatus;
  photos?: string[];
  imageUrl: string | null;
  contactInfo: string;
  userId: string;
  authorName: string;
  createdAt: string;
}

export interface PublicEvent {
  status?: string;
  featured?: boolean;
  id: string;
  title: string;
  description: string;
  startsAt: string;
  location: string;
  area: AreaKey;
  category: EventCategory;
  rsvpUrl: string | null;
  userId: string;
  organizerName: string;
  createdAt: string;
}

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

export const SEED_LISTINGS: PublicListing[] = [
  {
    id: "demo-g-1",
    type: "giveaway",
    title: "معطف شتوي للأطفال (مقاس 6-7 سنوات) / Kids Winter Parka",
    description:
      "معطف دافئ جداً ومقاوم للماء، مستعمل موسم واحد فقط ونظيف تماماً. مناسب لشتاء أوتاوا القارس.\nVery warm waterproof parka worn for one season only, freshly washed and ready for winter.",
    category: "winter_clothes",
    area: "barrhaven",
    condition: "gently_used",
    status: "available",
    imageUrl: null,
    contactInfo: "+1 613 555 0142",
    userId: "demo-user-1",
    authorName: "سارة بن يوسف / Sarra",
    createdAt: new Date(now - 1 * day).toISOString(),
  },
  {
    id: "demo-g-2",
    type: "giveaway",
    title: "طاولة مكتب خشبية + كرسي / Study Desk & Chair",
    description:
      "مكتب عملي للدراسة أو العمل عن بُعد (120x60 سم) بحالة ممتازة. الاستلام من حي نيبيان قرب كلية Algonquin.",
    category: "furniture",
    area: "nepean",
    condition: "gently_used",
    status: "available",
    imageUrl: null,
    contactInfo: "karim.ottawa@example.com",
    userId: "demo-user-2",
    authorName: "كريم الطرابلسي / Karim",
    createdAt: new Date(now - 2 * day).toISOString(),
  },
  {
    id: "demo-g-3",
    type: "giveaway",
    title: "مجموعة أواني مطبخ وكسكاس / Kitchen Pot Set & Couscoussier",
    description:
      "أواني ستانلس ستيل بحالة ممتازة مع كسكاس متوسط الحجم. هدية لعائلة وافدة جديدة أو طالب.",
    category: "kitchen",
    area: "orleans",
    condition: "gently_used",
    status: "available",
    imageUrl: null,
    contactInfo: "+1 613 555 0188",
    userId: "demo-user-3",
    authorName: "ريم المهيري / Rim",
    createdAt: new Date(now - 3 * day).toISOString(),
  },
  {
    id: "demo-g-4",
    type: "giveaway",
    title: "عربة أطفال خفيفة / Lightweight Baby Stroller",
    description:
      "عربة قابلة للطي بسهولة ومناسبة للباص وOC Transpo. نظيفة جداً ومزودة بغطاء للمطر.",
    category: "kids_baby",
    area: "centretown",
    condition: "new",
    status: "reserved",
    imageUrl: null,
    contactInfo: "nabil.family@example.com",
    userId: "demo-user-4",
    authorName: "نبيل العبيدي / Nabil",
    createdAt: new Date(now - 5 * day).toISOString(),
  },
  {
    id: "demo-g-5",
    type: "giveaway",
    title: "كتب تعليم الفرنسية للأطفال / French Kids Books",
    description:
      "حوالي 15 قصة للأطفال باللغة الفرنسية (من 4 إلى 8 سنوات) بحالة ممتازة جداً.",
    category: "books",
    area: "kanata",
    condition: "gently_used",
    status: "available",
    imageUrl: null,
    contactInfo: "+1 613 555 0119",
    userId: "demo-user-1",
    authorName: "سارة بن يوسف / Sarra",
    createdAt: new Date(now - 6 * day).toISOString(),
  },
  {
    id: "demo-r-1",
    type: "request",
    title: "مطلوب حذاء شتوي رجالي مقاس 43 (US 10)",
    description:
      "طالب وافد جديد إلى أوتاوا هذا الشهر وأبحث عن حذاء شتوي بحالة جيدة إن كان لدى أحد غرض لا يحتاجه.",
    category: "winter_clothes",
    area: "centretown",
    condition: "any",
    status: "available",
    imageUrl: null,
    contactInfo: "youssef.student@example.com",
    userId: "demo-user-5",
    authorName: "يوسف الجبالي / Youssef",
    createdAt: new Date(now - 1 * day).toISOString(),
  },
  {
    id: "demo-r-2",
    type: "request",
    title: "Looking for a baby high chair / كرسي طعام للرضيع",
    description:
      "Recently moved to Alta Vista with our 10-month-old. Happy to pick up anywhere accessible by bus.",
    category: "kids_baby",
    area: "alta_vista",
    condition: "any",
    status: "available",
    imageUrl: null,
    contactInfo: "+1 613 555 0177",
    userId: "demo-user-6",
    authorName: "مريم الحاجي / Mariem",
    createdAt: new Date(now - 4 * day).toISOString(),
  },
  {
    id: "demo-r-3",
    type: "request",
    title: "مطلوب ميكروويف أو غلاية ماء / Microwave or Kettle",
    description:
      "ننتقل إلى شقة جديدة في غاتينو الأسبوع القادم ونبحث عن تجهيزات مطبخ بسيطة.",
    category: "kitchen",
    area: "gatineau",
    condition: "any",
    status: "available",
    imageUrl: null,
    contactInfo: "houssem.tn@example.com",
    userId: "demo-user-7",
    authorName: "حسام الغريبي / Houssem",
    createdAt: new Date(now - 7 * day).toISOString(),
  },
];

export const SEED_EVENTS: PublicEvent[] = [
  {
    id: "demo-e-1",
    title: "قهوة وتعارف للوافدين الجدد / Tunisian Newcomers Coffee Meetup",
    description:
      "جلسة ودّية للتعارف وتبادل النصائح حول السكن والعمل والحياة في أوتاوا. مرحباً بالطلبة والعائلات!\nA friendly morning meetup to connect, ask questions about Ottawa, and welcome newcomers.",
    startsAt: new Date(now + 6 * day).toISOString(),
    location: "Bridgehead Roastery, Preston St",
    area: "centretown",
    category: "community",
    rsvpUrl: null,
    userId: "demo-user-1",
    organizerName: "فريق أوتوا حومتنا",
    createdAt: new Date(now - 2 * day).toISOString(),
  },
  {
    id: "demo-e-2",
    title: "ورشة السيرة الذاتية والبحث عن عمل في كندا / Resume Workshop",
    description:
      "نصائح عملية لتكييف الـ CV مع سوق العمل الكندي والتحضير للمقابلات بالفرنسية والإنجليزية.",
    startsAt: new Date(now + 13 * day).toISOString(),
    location: "Ottawa Public Library — Main Branch",
    area: "centretown",
    category: "workshop",
    rsvpUrl: "https://biblioottawalibrary.ca/",
    userId: "demo-user-2",
    organizerName: "كريم الطرابلسي / Karim",
    createdAt: new Date(now - 3 * day).toISOString(),
  },
  {
    id: "demo-e-3",
    title: "يوم عائلي ونشاط للأطفال / Tunisian Family Afternoon",
    description:
      "لقاء مفتوح للعائلات والأطفال مع ألعاب، شاي بالنعناع، وحلويات تونسية تقليدية (المشاركة اختيارية).",
    startsAt: new Date(now + 20 * day).toISOString(),
    location: "Nepean Sportsplex Community Room",
    area: "nepean",
    category: "family",
    rsvpUrl: null,
    userId: "demo-user-3",
    organizerName: "ريم المهيري / Rim",
    createdAt: new Date(now - 4 * day).toISOString(),
  },
];
