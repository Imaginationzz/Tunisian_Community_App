export interface ChecklistItem {
  id: string;
  ar: string;
  en: string;
  hintAr?: string;
  hintEn?: string;
  url?: string;
}

export interface GuideSection {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  items: ChecklistItem[];
}

export const NEWCOMER_GUIDES: GuideSection[] = [
  {
    id: "first-steps",
    titleAr: "الخطوات الإدارية الأولى",
    titleEn: "First Administrative Steps",
    descAr: "الوثائق الأساسية التي يُنصح بإنجازها في أول أسبوعين بعد الوصول.",
    descEn: "Essential documents to complete during your first two weeks.",
    items: [
      {
        id: "sin",
        ar: "استخراج رقم الضمان الاجتماعي (SIN)",
        en: "Apply for your Social Insurance Number (SIN)",
        hintAr: "مجاني عبر مكاتب Service Canada أو عبر الإنترنت.",
        hintEn: "Free at a Service Canada centre or online.",
        url: "https://www.canada.ca/en/employment-social-development/services/sin.html",
      },
      {
        id: "ohip",
        ar: "التسجيل في التأمين الصحي لأونتاريو (OHIP)",
        en: "Register for OHIP health coverage",
        hintAr: "في أقرب مكتب ServiceOntario مع إثبات السكن والإقامة.",
        hintEn: "Visit ServiceOntario with proof of residency and status.",
        url: "https://www.ontario.ca/page/apply-ohip-and-get-health-card",
      },
      {
        id: "bank",
        ar: "فتح حساب بنكي (عروض الوافدين الجدد)",
        en: "Open a bank account (Newcomer packages)",
        hintAr: "أغلب البنوك الكبرى (RBC, TD, Scotiabank, BMO, National Bank) تقدم سنة أو أكثر بدون رسوم.",
        hintEn: "Major banks offer 1+ year fee-free newcomer accounts and starter credit cards.",
      },
      {
        id: "phone",
        ar: "خط هاتف محلي وإنترنت منزلي",
        en: "Get a Canadian mobile plan & home internet",
        hintAr: "تحقق من العروض الاقتصادية مثل Public Mobile وFizz وKoodo وFreedom.",
        hintEn: "Check value carriers like Fizz, Public Mobile, Koodo, and Freedom.",
      },
    ],
  },
  {
    id: "transit-winter",
    titleAr: "التنقّل والشتاء في أوتاوا",
    titleEn: "Transit & Ottawa Winter",
    descAr: "كيف تتنقل بسهولة وتستعد للشتاء الكندي بثقة.",
    descEn: "Getting around the city and staying warm through your first winter.",
    items: [
      {
        id: "presto",
        ar: "بطاقة Presto للمواصلات العامة (OC Transpo)",
        en: "Get a Presto card for OC Transpo & O-Train",
        hintAr: "متوفرة في محطات القطار وصيدليات Shoppers Drug Mart أو عبر Apple/Google Wallet.",
        hintEn: "Available at O-Train stations, Shoppers Drug Mart, or mobile wallet.",
        url: "https://www.octranspo.com/",
      },
      {
        id: "winter-coat",
        ar: "تجهيز ملابس الشتاء الأساسية",
        en: "Prepare essential winter clothing",
        hintAr: "معطف مقاوم للريح والماء، حذاء شتوي مبطّن (Boots)، قفازات وقبعة. تفقّد قسم العطايا المجانية!",
        hintEn: "Waterproof insulated parka, winter boots, gloves, and toque. Check our Giveaways first!",
      },
      {
        id: "license",
        ar: "استبدال أو إجراء رخصة السياقة في أونتاريو",
        en: "Ontario Driver's Licence (DriveTest)",
        hintAr: "إذا كانت لديك خبرة سياقة من تونس، أحضر شهادة موثّقة لتقليص فترات الانتظار.",
        hintEn: "Bring an authenticated driving record from Tunisia to credit your experience.",
        url: "https://drivetest.ca/",
      },
    ],
  },
  {
    id: "housing-families",
    titleAr: "السكن والعائلات والدراسة",
    titleEn: "Housing, Families & Integration",
    descAr: "خطوات عملية لإيجاد السكن المناسب، تسجيل الأطفال، والبحث عن عمل.",
    descEn: "Finding a home, enrolling children, and connecting with employment services.",
    items: [
      {
        id: "library",
        ar: "بطاقة مكتبة أوتاوا العامة (Ottawa Public Library)",
        en: "Get a free Ottawa Public Library card",
        hintAr: "تعطيك كتباً وموارد بالفرنسية والإنجليزية والعربية، وإنترنت مجاني وتذاكر متاحف.",
        hintEn: "Free books, French/English/Arabic learning tools, Wi-Fi, and museum passes.",
        url: "https://biblioottawalibrary.ca/",
      },
      {
        id: "schools",
        ar: "تسجيل الأطفال في المدارس (مجالس إنجليزية أو فرنسية)",
        en: "Enroll kids in school (English or French boards)",
        hintAr: "في أوتاوا تتوفر مجالس رسمية باللغتين: OCDSB / OCSB (إنجليزي) وCEPEO / CECCE (فرنسي).",
        hintEn: "Ottawa offers English (OCDSB/OCSB) and French (CEPEO/CECCE) public & Catholic boards.",
      },
      {
        id: "language",
        ar: "دروس لغة مجانية للقادمين الجدد (LINC / CLIC)",
        en: "Free newcomer language classes (LINC / CLIC)",
        hintAr: "تقدمها مراكز توطين مثل OCISO وYMCA وLa Cité.",
        hintEn: "Offered through local settlement agencies like OCISO, YMCA, and La Cité.",
      },
      {
        id: "211",
        ar: "اكتشف خدمات الدعم المجاني عبر الرقم 211",
        en: "Explore community & settlement help via 211",
        hintAr: "دليل مجاني وسري للدعم الغذائي، السكن، التوظيف، وخدمات العائلة في أونتاريو.",
        hintEn: "Free confidential helpline for food, housing, jobs, and family support in Ontario.",
        url: "https://211ontario.ca/",
      },
    ],
  },
];
