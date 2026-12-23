export interface OfficialContact {
  titleAr: string;
  titleEn: string;
  detailAr: string;
  detailEn: string;
  phone?: string;
  address?: string;
  url?: string;
}

export interface LocalSpot {
  name: string;
  typeAr: string;
  typeEn: string;
  areaAr: string;
  areaEn: string;
  noteAr: string;
  noteEn: string;
}

export const OFFICIAL_CONTACTS: OfficialContact[] = [
  {
    titleAr: "سفارة الجمهورية التونسية بأوتاوا",
    titleEn: "Embassy of Tunisia in Ottawa",
    detailAr: "الخدمات القنصلية، جوازات السفر، والتصديق على الوثائق. تحقق من الموقع أو الهاتف قبل التنقل لحجز موعد.",
    detailEn: "Consular services, passports, and document legalization. Confirm appointment requirements before visiting.",
    phone: "613-237-0330",
    address: "515 O'Connor St, Ottawa, ON K1S 3P8",
    url: "https://www.embassyoftunisia.ca/",
  },
  {
    titleAr: "الطوارئ (الشرطة · الإسعاف · الحماية المدنية)",
    titleEn: "Emergency (Police · Ambulance · Fire)",
    detailAr: "للحالات الطارئة فقط على مدار الساعة (يدعم خدمات الترجمة عند الطلب).",
    detailEn: "24/7 emergencies only (translation support available upon request).",
    phone: "911",
  },
  {
    titleAr: "خدمات مدينة أوتاوا (311)",
    titleEn: "City of Ottawa Services (311)",
    detailAr: "النظافة، إزالة الثلوج، الأرصفة، الحدائق، والشكاوى البلدية.",
    detailEn: "Waste collection, snow clearing, parks, roads, and municipal inquiries.",
    phone: "311",
    url: "https://ottawa.ca/",
  },
  {
    titleAr: "الدعم الاجتماعي والتوطين (211)",
    titleEn: "Community & Settlement Helpline (211)",
    detailAr: "مساعدة مجانية للعثور على مراكز التوطين، الدعم النفسي، الغذائي، وخدمات الأطفال.",
    detailEn: "Free directory for settlement services, mental health, food support, and child care.",
    phone: "211",
    url: "https://211ontario.ca/",
  },
  {
    titleAr: "الاستشارة الصحية غير الطارئة (Health811)",
    titleEn: "Non-Emergency Health Advice (Health811)",
    detailAr: "للتحدث مع ممرض مرخّص مجاناً على مدار الساعة في أونتاريو.",
    detailEn: "Speak with a registered nurse 24/7 for free across Ontario.",
    phone: "811",
    url: "https://health811.ontario.ca/",
  },
];

export const LOCAL_SPOTS: LocalSpot[] = [
  {
    name: "Marché Adonis (Gatineau / Ottawa)",
    typeAr: "مغازة متوسطية وحلال",
    typeEn: "Mediterranean & Halal Market",
    areaAr: "غاتينو (قريب من وسط المدينة) / أوتاوا",
    areaEn: "Gatineau / Ottawa",
    noteAr: "مواد غذائية، توابل، خبز، ولحوم حلال بمنتجات شمال إفريقية وشرقية.",
    noteEn: "Great selection of spices, bakery, halal meats, and North African pantry staples.",
  },
  {
    name: "Al-Watan / Mid-East Food Centre",
    typeAr: "بقالة عربية وحلال",
    typeEn: "Middle Eastern & Halal Grocery",
    areaAr: "طريق St. Laurent",
    areaEn: "St. Laurent Blvd",
    noteAr: "كسكسي، هريسة، زيت زيتون، ومستلزمات المطبخ العربي والمغاربي.",
    noteEn: "Couscous, harissa, olive oil, and everyday North African/Middle Eastern ingredients.",
  },
  {
    name: "Shiraz / local Maghrebi bakeries",
    typeAr: "مخابز ومواد شرقية",
    typeEn: "Specialty Bakeries & Pantry",
    areaAr: "وسط المدينة وغرب أوتاوا",
    areaEn: "Downtown & West Ottawa",
    noteAr: "تتوفر خيارات متعددة للحلويات والخبز الطازج ومستلزمات الطبخ المنزلي.",
    noteEn: "Multiple neighborhood spots offering fresh bread, pastries, and specialty groceries.",
  },
  {
    name: "Ottawa Public Library — Main & Branches",
    typeAr: "مكتبات عامة ومساحات عائلية",
    typeEn: "Public Libraries & Family Spaces",
    areaAr: "كل أحياء أوتاوا",
    areaEn: "All Ottawa neighborhoods",
    noteAr: "مساحات مجانية للدراسة، أنشطة للأطفال، وورش عمل للوافدين الجدد.",
    noteEn: "Free study spaces, kids storytime, computer access, and newcomer workshops.",
  },
];

export const HELPFUL_LINKS = [
  {
    titleAr: "معلومات الهجرة والوافدين الجدد — كندا",
    titleEn: "Immigration & Newcomers — Government of Canada",
    url: "https://www.canada.ca/en/services/immigration-citizenship.html",
  },
  {
    titleAr: "منظمة توطين الوافدين الجدد بأوتاوا (OCISO)",
    titleEn: "OCISO — Ottawa Community Immigrant Services",
    url: "https://ociso.org/",
  },
  {
    titleAr: "شبكة الخدمات الفرانكوفونية بأوتاوا",
    titleEn: "Réseau de soutien à l'immigration francophone (Est de l'Ontario)",
    url: "https://immigrationfrancophone.ca/",
  },
  {
    titleAr: "مركز الوظائف والتأهيل في أونتاريو",
    titleEn: "Employment Ontario",
    url: "https://www.ontario.ca/page/employment-ontario",
  },
];
