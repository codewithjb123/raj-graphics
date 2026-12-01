export type Lang = "en" | "gu";
export const LANGS: Lang[] = ["en", "gu"];

export function isLang(x: string): x is Lang {
  return x === "en" || x === "gu";
}

/** English pages live at "/…", Gujarati pages at "/gu/…". */
export function href(lang: Lang, path: string): string {
  if (lang === "en") return path;
  return path === "/" ? "/gu" : `/gu${path}`;
}

/** Fixed website text in English and Gujarati. Category names come from the database. */
export const dict = {
  en: {
    tagline: "Printing & Kankotri · Surat",
    heroTitle: "Kankotri & invitation cards with prices",
    heroSub: "See every design and its price per card. Like one? Send us the design code on WhatsApp.",
    comingSoonShort: "Designs coming soon",
    search: "Search by design code or name",
    searchButton: "Search",
    searchPlaceholder: "e.g. RG-1045",
    kankotriTypes: "Kankotri types",
    shopByRange: "Shop by range",
    budget: "Budget",
    medium: "Medium",
    heavy: "Heavy",
    all: "All",
    mostPopular: "Most popular kankotri",
    todaysOffers: "Today's offers",
    offerBanner: "Wedding season offer",
    upTo: "Up to",
    offSelected: "off on selected designs",
    seeOffers: "See offer designs →",
    trending: "Trending",
    popular: "Popular",
    viewAll: "View all",
    perCard: "per card",
    min: "Min",
    cards: "cards",
    off: "OFF",
    save: "Save",
    offerEnds: "Offer ends",
    photos: "photos",
    designs: "designs",
    noDesigns: "No designs here yet.",
    noResults: "No designs found. Try another code.",
    loadMore: "Show more designs",
    showing: "Showing",
    of: "of",
    chatOnWhatsApp: "Chat on WhatsApp",
    enquireOnWhatsApp: "Enquire on WhatsApp",
    whatsappWillSay: "Opens WhatsApp with:",
    minimumOrder: "Minimum order",
    priceMayChange: "Price may change for bigger quantity – ask on WhatsApp",
    details: "Details",
    designCode: "Design code",
    type: "Type",
    range: "Range",
    size: "Size",
    paper: "Paper",
    readyIn: "Ready in",
    days: "days",
    similar: "Similar designs",
    swipe: "Swipe for more photos",
    photo: "Photo",
    back: "Back",
    home: "Home",
    notFound: "This design is not available.",
    resultsFor: "Results for",
    allPopular: "Popular & trending",
    address: "Address",
    phone: "Phone",
    hours: "Open",
    directions: "Get directions",
    comingSoon: "Our new website is coming soon.",
  },
  gu: {
    tagline: "પ્રિન્ટિંગ અને કંકોત્રી · સુરત",
    heroTitle: "કંકોત્રી અને આમંત્રણ કાર્ડ – ભાવ સાથે",
    heroSub: "દરેક ડિઝાઇન અને પ્રતિ કાર્ડ ભાવ જુઓ. પસંદ આવે તો ડિઝાઇન કોડ WhatsApp પર મોકલો.",
    comingSoonShort: "ડિઝાઇન જલ્દી આવશે",
    search: "ડિઝાઇન કોડ અથવા નામથી શોધો",
    searchButton: "શોધો",
    searchPlaceholder: "દા.ત. RG-1045",
    kankotriTypes: "કંકોત્રીના પ્રકાર",
    shopByRange: "બજેટ પ્રમાણે જુઓ",
    budget: "બજેટ",
    medium: "મીડિયમ",
    heavy: "હેવી",
    all: "બધી",
    mostPopular: "સૌથી લોકપ્રિય કંકોત્રી",
    todaysOffers: "આજની ઑફર",
    offerBanner: "લગ્નસરાની ઑફર",
    upTo: "",
    offSelected: "સુધીની છૂટ પસંદગીની ડિઝાઇન પર",
    seeOffers: "ઑફર વાળી ડિઝાઇન જુઓ →",
    trending: "ટ્રેન્ડિંગ",
    popular: "લોકપ્રિય",
    viewAll: "બધું જુઓ",
    perCard: "પ્રતિ કાર્ડ",
    min: "ઓછામાં ઓછા",
    cards: "કાર્ડ",
    off: "છૂટ",
    save: "બચત",
    offerEnds: "ઑફર પૂરી થાય",
    photos: "ફોટા",
    designs: "ડિઝાઇન",
    noDesigns: "અહીં હજુ કોઈ ડિઝાઇન નથી.",
    noResults: "કોઈ ડિઝાઇન મળી નથી. બીજો કોડ અજમાવો.",
    loadMore: "વધુ ડિઝાઇન બતાવો",
    showing: "બતાવે છે",
    of: "માંથી",
    chatOnWhatsApp: "WhatsApp પર વાત કરો",
    enquireOnWhatsApp: "WhatsApp પર પૂછો",
    whatsappWillSay: "WhatsApp માં આ સંદેશ ખુલશે:",
    minimumOrder: "ઓછામાં ઓછો ઓર્ડર",
    priceMayChange: "વધુ જથ્થા માટે ભાવ બદલાઈ શકે – WhatsApp પર પૂછો",
    details: "વિગત",
    designCode: "ડિઝાઇન કોડ",
    type: "પ્રકાર",
    range: "રેન્જ",
    size: "સાઇઝ",
    paper: "કાગળ",
    readyIn: "તૈયાર થવામાં",
    days: "દિવસ",
    similar: "આના જેવી ડિઝાઇન",
    swipe: "વધુ ફોટા માટે સ્વાઇપ કરો",
    photo: "ફોટો",
    back: "પાછા",
    home: "હોમ",
    notFound: "આ ડિઝાઇન ઉપલબ્ધ નથી.",
    resultsFor: "પરિણામ:",
    allPopular: "લોકપ્રિય અને ટ્રેન્ડિંગ",
    address: "સરનામું",
    phone: "ફોન",
    hours: "સમય",
    directions: "રસ્તો જુઓ",
    comingSoon: "અમારી નવી વેબસાઇટ જલ્દી આવી રહી છે.",
  },
} as const;

export type DictKey = keyof (typeof dict)["en"];

export function t(lang: Lang, key: DictKey): string {
  return dict[lang][key];
}

export function categoryName(c: { name_en: string; name_gu: string }, lang: Lang): string {
  return lang === "gu" && c.name_gu ? c.name_gu : c.name_en;
}

/** "2026-12-15" → "15 Dec" / "15 ડિસે" */
export function formatDate(iso: string, lang: Lang): string {
  const d = new Date(iso + "T00:00:00+05:30");
  return new Intl.DateTimeFormat(lang === "gu" ? "gu-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  }).format(d);
}
