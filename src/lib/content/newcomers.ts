export interface ChecklistItem {
  id: string;
  ar: string;
  en: string;
  fr: string;
  hintAr?: string;
  hintEn?: string;
  hintFr?: string;
  url?: string;
}

export interface GuideSection {
  id: string;
  titleAr: string;
  titleEn: string;
  titleFr: string;
  descAr: string;
  descEn: string;
  descFr: string;
  items: ChecklistItem[];
}

export const NEWCOMER_GUIDES: GuideSection[] = [
  {
    id: "first-steps",
    titleAr: "الخطوات الإدارية الأولى",
    titleEn: "First Administrative Steps",
    titleFr: "Premières démarches",
    descAr: "الوثائق الأساسية التي يُنصح بإنجازها في أول أسبوعين بعد الوصول.",
    descEn: "Essential documents to complete during your first two weeks.",
    descFr: "Les documents essentiels des deux premières semaines.",
    items: [
      {
        id: "sin",
        ar: "استخراج رقم الضمان الاجتماعي (SIN)",
        en: "Apply for your Social Insurance Number (SIN)",
        fr: "Demander un numéro d’assurance sociale (NAS)",
        hintAr: "مجاني عبر مكاتب Service Canada أو عبر الإنترنت.",
        hintEn: "Free at a Service Canada centre or online.",
        hintFr: "Gratuit en ligne ou dans un centre Service Canada.",
        url: "https://www.canada.ca/en/employment-social-development/services/sin.html",
      },
      {
        id: "ohip",
        ar: "التسجيل في التأمين الصحي لأونتاريو (OHIP)",
        en: "Register for OHIP health coverage",
        fr: "Demander la carte Santé de l’Ontario",
        hintAr: "في أقرب مكتب ServiceOntario مع إثبات السكن والإقامة.",
        hintEn: "Visit ServiceOntario with proof of residency and status.",
        hintFr: "Apportez vos justificatifs de résidence et de statut à ServiceOntario.",
        url: "https://www.ontario.ca/page/apply-ohip-and-get-health-card",
      },
      {
        id: "bank",
        ar: "فتح حساب بنكي (عروض الوافدين الجدد)",
        en: "Open a bank account (Newcomer packages)",
        fr: "Ouvrir un compte bancaire",
        hintAr: "أغلب البنوك الكبرى (RBC, TD, Scotiabank, BMO, National Bank) تقدم سنة أو أكثر بدون رسوم.",
        hintEn: "Major banks offer 1+ year fee-free newcomer accounts and starter credit cards.",
        hintFr: "Comparez les forfaits sans frais et cartes de crédit pour nouveaux arrivants.",
      },
      {
        id: "phone",
        ar: "خط هاتف محلي وإنترنت منزلي",
        en: "Get a Canadian mobile plan & home internet",
        fr: "Choisir un forfait mobile et Internet",
        hintAr: "تحقق من العروض الاقتصادية مثل Public Mobile وFizz وKoodo وFreedom.",
        hintEn: "Check value carriers like Fizz, Public Mobile, Koodo, and Freedom.",
        hintFr: "Comparez Fizz, Public Mobile, Koodo et Freedom.",
      },
    ],
  },
  {
    id: "transit-winter",
    titleAr: "التنقّل والشتاء في أوتاوا",
    titleEn: "Transit & Ottawa Winter",
    titleFr: "Transports et hiver à Ottawa",
    descAr: "كيف تتنقل بسهولة وتستعد للشتاء الكندي بثقة.",
    descEn: "Getting around the city and staying warm through your first winter.",
    descFr: "Se déplacer et se préparer au premier hiver.",
    items: [
      {
        id: "presto",
        ar: "بطاقة Presto للمواصلات العامة (OC Transpo)",
        en: "Get a Presto card for OC Transpo & O-Train",
        fr: "Obtenir une carte PRESTO pour OC Transpo et l’O-Train",
        hintAr: "متوفرة في محطات القطار وصيدليات Shoppers Drug Mart أو عبر Apple/Google Wallet.",
        hintEn: "Available at O-Train stations, Shoppers Drug Mart, or mobile wallet.",
        hintFr: "Disponible aux stations, chez Pharmaprix ou dans un portefeuille mobile.",
        url: "https://www.octranspo.com/",
      },
      {
        id: "winter-coat",
        ar: "تجهيز ملابس الشتاء الأساسية",
        en: "Prepare essential winter clothing",
        fr: "Préparer ses vêtements d’hiver",
        hintAr: "معطف مقاوم للريح والماء، حذاء شتوي مبطّن (Boots)، قفازات وقبعة. تفقّد قسم الهبات المجانية!",
        hintEn: "Waterproof insulated parka, winter boots, gloves, and toque. Check our Giveaways first!",
        hintFr: "Manteau chaud imperméable, bottes, gants et tuque. Consultez les dons !",
      },
      {
        id: "license",
        ar: "استبدال أو إجراء رخصة السياقة في أونتاريو",
        en: "Ontario Driver's Licence (DriveTest)",
        fr: "Permis de conduire de l’Ontario",
        hintAr: "إذا كانت لديك خبرة سياقة من تونس، أحضر شهادة موثّقة لتقليص فترات الانتظار.",
        hintEn: "Bring an authenticated driving record from Tunisia to credit your experience.",
        hintFr: "Apportez votre relevé de conduite authentifié de Tunisie pour faire reconnaître votre expérience.",
        url: "https://drivetest.ca/",
      },
    ],
  },
  {
    id: "housing-families",
    titleAr: "السكن والعائلات والدراسة",
    titleEn: "Housing, Families & Integration",
    titleFr: "Logement, famille et intégration",
    descAr: "خطوات عملية لإيجاد السكن المناسب، تسجيل الأطفال، والبحث عن عمل.",
    descEn: "Finding a home, enrolling children, and connecting with employment services.",
    descFr: "Trouver un logement, inscrire les enfants et accéder aux services d’emploi.",
    items: [
      {
        id: "library",
        ar: "بطاقة مكتبة أوتاوا العامة (Ottawa Public Library)",
        en: "Get a free Ottawa Public Library card",
        fr: "Demander la carte gratuite de la Bibliothèque publique d’Ottawa",
        hintAr: "تعطيك كتباً وموارد بالفرنسية والإنجليزية والعربية، وإنترنت مجاني وتذاكر متاحف.",
        hintEn: "Free books, French/English/Arabic learning tools, Wi-Fi, and museum passes.",
        hintFr: "Livres, outils linguistiques, Wi-Fi et laissez-passer pour les musées.",
        url: "https://biblioottawalibrary.ca/",
      },
      {
        id: "schools",
        ar: "تسجيل الأطفال في المدارس (مجالس إنجليزية أو فرنسية)",
        en: "Enroll kids in school (English or French boards)",
        fr: "Inscrire ses enfants à l’école",
        hintAr: "في أوتاوا تتوفر مجالس رسمية باللغتين: OCDSB / OCSB (إنجليزي) وCEPEO / CECCE (فرنسي).",
        hintEn: "Ottawa offers English (OCDSB/OCSB) and French (CEPEO/CECCE) public & Catholic boards.",
        hintFr: "Conseils scolaires anglophones (OCDSB/OCSB) et francophones (CEPEO/CECCE).",
      },
      {
        id: "language",
        ar: "دروس لغة مجانية للقادمين الجدد (LINC / CLIC)",
        en: "Free newcomer language classes (LINC / CLIC)",
        fr: "Cours de langue gratuits (CLIC / LINC)",
        hintAr: "تقدمها مراكز توطين مثل OCISO وYMCA وLa Cité.",
        hintEn: "Offered through local settlement agencies like OCISO, YMCA, and La Cité.",
        hintFr: "Renseignez-vous auprès de l’OCISO, du YMCA et de La Cité.",
      },
      {
        id: "211",
        ar: "اكتشف خدمات الدعم المجاني عبر الرقم 211",
        en: "Explore community & settlement help via 211",
        fr: "Explorer les services communautaires du 211",
        hintAr: "دليل مجاني وسري للدعم الغذائي، السكن، التوظيف، وخدمات العائلة في أونتاريو.",
        hintEn: "Free confidential helpline for food, housing, jobs, and family support in Ontario.",
        hintFr: "Service confidentiel gratuit pour l’alimentation, le logement, l’emploi et les familles.",
        url: "https://211ontario.ca/",
      },
    ],
  },
];
