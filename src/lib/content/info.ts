export interface OfficialContact {
  titleAr: string;
  titleEn: string;
  titleFr: string;
  detailAr: string;
  detailEn: string;
  detailFr: string;
  phone?: string;
  address?: string;
  url?: string;
}

export interface LocalSpot {
  name: string;
  typeAr: string;
  typeEn: string;
  typeFr: string;
  areaAr: string;
  areaEn: string;
  areaFr: string;
  noteAr: string;
  noteEn: string;
  noteFr: string;
}

export const OFFICIAL_CONTACTS: OfficialContact[] = [
  {
    titleAr: "سفارة الجمهورية التونسية بأوتاوا",
    titleEn: "Embassy of Tunisia in Ottawa",
    titleFr: "Ambassade de Tunisie à Ottawa",
    detailAr: "الخدمات القنصلية، جوازات السفر، والتصديق على الوثائق. تحقق من الموقع أو الهاتف قبل التنقل لحجز موعد.",
    detailEn: "Consular services, passports, and document legalization. Confirm appointment requirements before visiting.",
    detailFr: "Services consulaires, passeports et légalisation. Vérifiez les modalités de rendez-vous.",
    phone: "613-237-0330",
    address: "515 O'Connor St, Ottawa, ON K1S 3P8",
    url: "https://www.embassyoftunisia.ca/",
  },
  {
    titleAr: "الطوارئ (الشرطة · الإسعاف · الحماية المدنية)",
    titleEn: "Emergency (Police · Ambulance · Fire)",
    titleFr: "Urgences (police, ambulance, incendie)",
    detailAr: "للحالات الطارئة فقط على مدار الساعة (يدعم خدمات الترجمة عند الطلب).",
    detailEn: "24/7 emergencies only (translation support available upon request).",
    detailFr: "Urgences uniquement, en tout temps. Interprétation sur demande.",
    phone: "911",
  },
  {
    titleAr: "خدمات مدينة أوتاوا (311)",
    titleEn: "City of Ottawa Services (311)",
    titleFr: "Ville d’Ottawa (311)",
    detailAr: "النظافة، إزالة الثلوج، الأرصفة، الحدائق، والشكاوى البلدية.",
    detailEn: "Waste collection, snow clearing, parks, roads, and municipal inquiries.",
    detailFr: "Déchets, déneigement, parcs, routes et demandes municipales.",
    phone: "311",
    url: "https://ottawa.ca/",
  },
  {
    titleAr: "الدعم الاجتماعي والتوطين (211)",
    titleEn: "Community & Settlement Helpline (211)",
    titleFr: "Services communautaires (211)",
    detailAr: "مساعدة مجانية للعثور على مراكز التوطين، الدعم النفسي، الغذائي، وخدمات الأطفال.",
    detailEn: "Free directory for settlement services, mental health, food support, and child care.",
    detailFr: "Répertoire gratuit des services d’accueil, de santé mentale, d’aide alimentaire et de garde.",
    phone: "211",
    url: "https://211ontario.ca/",
  },
  {
    titleAr: "الاستشارة الصحية غير الطارئة (Health811)",
    titleEn: "Non-Emergency Health Advice (Health811)",
    titleFr: "Conseils de santé non urgents (Santé811)",
    detailAr: "للتحدث مع ممرض مرخّص مجاناً على مدار الساعة في أونتاريو.",
    detailEn: "Speak with a registered nurse 24/7 for free across Ontario.",
    detailFr: "Parlez gratuitement au personnel infirmier en Ontario, jour et nuit.",
    phone: "811",
    url: "https://health811.ontario.ca/",
  },
];

export const LOCAL_SPOTS: LocalSpot[] = [
  {
    name: "Marché Adonis (Gatineau / Ottawa)",
    typeAr: "مغازة متوسطية وحلال",
    typeEn: "Mediterranean & Halal Market",
    typeFr: "Marché méditerranéen et halal",
    areaAr: "غاتينو (قريب من وسط المدينة) / أوتاوا",
    areaEn: "Gatineau / Ottawa",
    areaFr: "Gatineau et Ottawa",
    noteAr: "مواد غذائية، توابل، خبز، ولحوم حلال بمنتجات شمال إفريقية وشرقية.",
    noteEn: "Great selection of spices, bakery, halal meats, and North African pantry staples.",
    noteFr: "Épices, boulangerie, viandes halal et produits du Maghreb.",
  },
  {
    name: "Al-Watan / Mid-East Food Centre",
    typeAr: "بقالة عربية وحلال",
    typeEn: "Middle Eastern & Halal Grocery",
    typeFr: "Épicerie moyen-orientale et halal",
    areaAr: "طريق St. Laurent",
    areaEn: "St. Laurent Blvd",
    areaFr: "Boulevard Saint-Laurent",
    noteAr: "كسكسي، هريسة، زيت زيتون، ومستلزمات المطبخ العربي والمغاربي.",
    noteEn: "Couscous, harissa, olive oil, and everyday North African/Middle Eastern ingredients.",
    noteFr: "Couscous, harissa, huile d’olive et produits du Maghreb et du Moyen-Orient.",
  },
  {
    name: "Shiraz / local Maghrebi bakeries",
    typeAr: "مخابز ومواد شرقية",
    typeEn: "Specialty Bakeries & Pantry",
    typeFr: "Boulangeries et épiceries spécialisées",
    areaAr: "وسط المدينة وغرب أوتاوا",
    areaEn: "Downtown & West Ottawa",
    areaFr: "Centre-ville et ouest d’Ottawa",
    noteAr: "تتوفر خيارات متعددة للحلويات والخبز الطازج ومستلزمات الطبخ المنزلي.",
    noteEn: "Multiple neighborhood spots offering fresh bread, pastries, and specialty groceries.",
    noteFr: "Pain frais, pâtisseries et produits spécialisés.",
  },
  {
    name: "Ottawa Public Library — Main & Branches",
    typeAr: "مكتبات عامة ومساحات عائلية",
    typeEn: "Public Libraries & Family Spaces",
    typeFr: "Bibliothèques et espaces familiaux",
    areaAr: "كل أحياء أوتاوا",
    areaEn: "All Ottawa neighborhoods",
    areaFr: "Tous les quartiers d’Ottawa",
    noteAr: "مساحات مجانية للدراسة، أنشطة للأطفال، وورش عمل للوافدين الجدد.",
    noteEn: "Free study spaces, kids storytime, computer access, and newcomer workshops.",
    noteFr: "Espaces d’étude, heures du conte, ordinateurs et ateliers d’accueil.",
  },
];

export const HELPFUL_LINKS = [
  {
    titleAr: "معلومات الهجرة والوافدين الجدد — كندا",
    titleEn: "Immigration & Newcomers — Government of Canada",
    titleFr: "Immigration et nouveaux arrivants — Gouvernement du Canada",
    url: "https://www.canada.ca/en/services/immigration-citizenship.html",
  },
  {
    titleAr: "منظمة توطين الوافدين الجدد بأوتاوا (OCISO)",
    titleEn: "OCISO — Ottawa Community Immigrant Services",
    titleFr: "OCISO — Services aux immigrants d’Ottawa",
    url: "https://ociso.org/",
  },
  {
    titleAr: "شبكة الخدمات الفرانكوفونية بأوتاوا",
    titleEn: "Réseau de soutien à l'immigration francophone (Est de l'Ontario)",
    titleFr: "Réseau de soutien à l’immigration francophone (Est de l’Ontario)",
    url: "https://immigrationfrancophone.ca/",
  },
  {
    titleAr: "مركز الوظائف والتأهيل في أونتاريو",
    titleEn: "Employment Ontario",
    titleFr: "Emploi Ontario",
    url: "https://www.ontario.ca/page/employment-ontario",
  },
];
