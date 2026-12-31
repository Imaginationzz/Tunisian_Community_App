import type { Locale } from "./i18n/config";

export type Label = Record<Locale, string>;
export const label = (en: string, ar: string, fr: string): Label => ({ en, ar, fr });
export const text = (lang: Locale) => (en:string, ar:string, fr:string) => label(en,ar,fr)[lang];
export const hub = label("Community", "الجالية", "Communauté");
export const states: Record<string,Label> = {
  pending: label("Pending review","قيد المراجعة","En attente"),
  approved: label("Published","منشور","Publié"),
  rejected: label("Rejected","مرفوض","Refusé"),
  closed: label("Closed","مغلق","Fermé"),
  expired: label("Expired","منتهي","Expiré"),
};

export const offerService = label("Offer a service","أضف خدمتك","Proposer un service");
export const boardKeys = ["jobs","services","housing","rides","businesses","discussions"] as const;
// Keep retired board metadata available for existing posts and messages.
export type Board = typeof boardKeys[number] | "volunteering" | "students" | "travel";
export function isBoard(value: string): value is Board {
  return Object.hasOwn(boards, value);
}
export function isActiveBoard(value: string): value is typeof boardKeys[number] {
  return boardKeys.some(key => key === value);
}

const directions = {
  offer: label("Offering","عرض","Offre"),
  request: label("Looking for","طلب","Recherche"),
};
export const categories: Record<string, Label> = {
  painter: label("Painter","دهّان","Peintre"),
  carpenter: label("Carpenter","نجّار","Menuisier"),
  mechanic: label("Auto mechanic","ميكانيكي سيارات","Mécanicien automobile"),
  plumbing: label("Plumber","سبّاك","Plombier"),
  electrical: label("Electrician","كهربائي","Électricien"),
  cleaning: label("Cleaning","تنظيف","Nettoyage"),
  moving: label("Moving","نقل الأثاث","Déménagement"),
  landscaping: label("Lawn & garden care","العناية بالحدائق","Entretien de jardin"),
  repairs: label("Home repairs","إصلاحات منزلية","Réparations à domicile"),
  otherService: label("Other service","خدمة أخرى","Autre service"),
  ...directions,
  full: label("Full-time","دوام كامل","Temps plein"),
  part: label("Part-time","دوام جزئي","Temps partiel"),
  temporary: label("Temporary","مؤقت","Temporaire"),
  internship: label("Internship","تدريب","Stage"),
  apartment: label("Apartment","شقة","Appartement"),
  room: label("Room","غرفة","Chambre"),
  shared: label("Shared housing","سكن مشترك","Colocation"),
  food: label("Restaurants & cafés","مطاعم ومقاهٍ","Restaurants et cafés"),
  grocery: label("Groceries","مواد غذائية","Épiceries"),
  bookstore: label("Bookstore","مكتبة لبيع الكتب","Librairie"),
  property: label("Real estate","عقارات","Immobilier"),
  trades: label("Trades & repairs","حرف وصيانة","Métiers et réparation"),
  professional: label("Professional services","خدمات مهنية","Services professionnels"),
  university: label("University & college","الدراسة الجامعية","Études supérieures"),
  funding: label("Scholarships & funding","المنح والتمويل","Bourses et financement"),
  mentoring: label("Mentoring","التوجيه","Mentorat"),
  outbound: label("To Tunisia","إلى تونس","Vers la Tunisie"),
  inbound: label("To Canada","إلى كندا","Vers le Canada"),
  question: label("Question","سؤال","Question"),
  advice: label("Tips","نصائح","Conseils"),
  general: label("General","عام","Général"),
};
export const fields = {
  businessName: label("Business name","اسم النشاط","Nom de l’entreprise"),
  experience: label("Years of experience","سنوات الخبرة","Années d’expérience"),
  languages: label("Languages spoken","اللغات المتحدث بها","Langues parlées"),
  freeEstimate: label("Free estimates","تقدير مجاني للتكلفة","Devis gratuit"),
  whatsapp: label("Public WhatsApp number with country code","رقم واتساب علني مع رمز البلد","Numéro WhatsApp public avec indicatif pays"),
  comparison: label("Show the first two photos as before and after","عرض أول صورتين قبل العمل وبعده","Afficher les deux premières photos avant et après"),
  rate: label("Pricing (CAD per hour, per job or by quote)","التسعير بالدولار الكندي (بالساعة أو بالمهمة أو حسب الطلب)","Tarif en dollars canadiens (à l’heure, au forfait ou sur devis)"),
  availability: label("Availability","أوقات العمل","Disponibilités"),
  employer: label("Employer","جهة العمل","Employeur"),
  salary: label("Salary range (CAD) and pay period","نطاق الأجر بالدولار الكندي والفترة","Fourchette salariale (CAD) et période"),
  link: label("Website or application link","الموقع أو رابط التقديم","Site ou lien de candidature"),
  intent: label("Offer or request","عرض أو طلب","Offre ou recherche"),
  rent: label("Monthly rent or budget (CAD)","الإيجار أو الميزانية الشهرية بالدولار الكندي","Loyer ou budget mensuel (CAD)"),
  date: label("Available from","متاح من","Disponible à partir du"),
  destination: label("Destination","الوجهة","Destination"),
  departure: label("Departure (your device time)","المغادرة حسب توقيت جهازك","Départ (heure de votre appareil)"),
  seats: label("Seats","المقاعد","Places"),
  cost: label("Contribution per seat (CAD)","المساهمة لكل مقعد بالدولار الكندي","Contribution par place (CAD)"),
  address: label("Business address","عنوان النشاط","Adresse professionnelle"),
  phone: label("Business phone","هاتف النشاط","Téléphone professionnel"),
  school: label("Institution","المؤسسة التعليمية","Établissement"),
  when: label("When","التوقيت","Disponibilité"),
};
export type Field = keyof typeof fields;
export type BoardSpec = {
  name: Label; summary: Label; types: string[]; fields: Field[]; required: Field[];
};
export const boards: Record<Board, BoardSpec> = {
  services: {
    name: label("Services","الخدمات","Services"),
    summary: label("Find a local painter, carpenter or mechanic, or offer your own services.","ابحث عن دهّان أو نجّار أو ميكانيكي في منطقتك، أو اعرض خدماتك.","Trouvez un peintre, un menuisier ou un mécanicien près de chez vous, ou proposez vos services."),
    types: ["painter","carpenter","mechanic","plumbing","electrical","cleaning","moving","landscaping","repairs","otherService"],
    fields: ["businessName","experience","languages","rate","freeEstimate","availability","phone","whatsapp","link","comparison"], required: [],
  },
  jobs: {
    name: label("Jobs","فرص العمل","Emplois"),
    summary: label("Local openings and internships","فرص عمل وتدريب محلية","Offres et stages locaux"),
    types:["full","part","temporary","internship"], fields:["employer","salary","link"], required:["employer"],
  },
  housing: {
    name: label("Housing","السكن","Logement"),
    summary: label("Find a room, roommate or apartment","ابحث عن غرفة أو شريك سكن أو شقة","Chambres, colocations et appartements"),
    types:["apartment","room","shared"], fields:["intent","rent","date"], required:["intent","rent","date"],
  },
  rides: {
    name: label("Carpooling","النقل المشترك","Covoiturage"),
    summary: label("Offer a seat or find a ride","اعرض مقعداً أو ابحث عن رحلة","Offrir ou chercher un trajet"),
    types:["offer","request"], fields:["destination","departure","seats","cost"], required:["destination","departure","seats","cost"],
  },
  businesses: {
    name: label("Business directory","دليل الأعمال","Répertoire"),
    summary: label("Tunisian shops and local services","متاجر تونسية وخدمات محلية","Commerces tunisiens et services locaux"),
    types:["food","grocery","bookstore","property","trades","professional"], fields:["address","phone","link"], required:[],
  },
  volunteering: {
    name: label("Volunteer help","المساعدة والتطوع","Bénévolat"),
    summary: label("Give your time or ask for help","تطوّع بوقتك أو اطلب المساعدة","Donner du temps ou demander de l’aide"),
    types:["offer","request"], fields:["when"], required:[],
  },
  students: {
    name: label("Student resources","فضاء الطلبة","Espace étudiant"),
    summary: label("Campus life, funding and mentors","الدراسة والمنح والتوجيه","Campus, financement et mentorat"),
    types:["university","funding","mentoring","general"], fields:["school","link"], required:[],
  },
  travel: {
    name: label("Travel to Tunisia","السفر إلى تونس","Voyages en Tunisie"),
    summary: label("Coordinate trips between Canada and Tunisia","نسّق رحلاتك بين كندا وتونس","Organiser un voyage entre le Canada et la Tunisie"),
    types:["outbound","inbound"], fields:["destination","departure"], required:["destination","departure"],
  },
  discussions: {
    name: label("Discussions","منتدى الجالية","Discussions"),
    summary: label("Ask questions and share local tips","اطرح أسئلتك وشارك نصائحك","Poser une question ou donner un conseil"),
    types:["question","advice","general"], fields:[], required:[],
  },
};
