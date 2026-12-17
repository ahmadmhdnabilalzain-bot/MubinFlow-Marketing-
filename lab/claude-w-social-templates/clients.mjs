// Four made-up UAE businesses, one per sector, with the copy of a
// carousel (cover, two inner slides, closing), a three-frame story and
// a single post, in English and Arabic. No client is real.
export const CLIENTS = {
  hosp: { sector: "hospitality", photo: "hosp", brand: { name:
    "Majlis Tea House", handle: "@majlis.tea", colours: { ground: "#F6EBDD",
      ink: "#3A2417", accent: "#B4572B", accentInk: "#FFF6EA" } },
  en: { car: [
    { headline: "Afternoon tea, the slow way", kicker: "Now open in Al Barsha" },
    { headline: "Brass pots, fresh mint", body: "Poured from a height the "
      + "old way, with dates from our own farm.", stat: "AED 29" },
    { headline: "Three glasses, one long afternoon", kicker: "The ritual",
      body: "Order the sharing pot and stay as long as you like." },
    { headline: "Book your table", body: "Open daily 3pm to midnight.",
      cta: "Book a table", kicker: "See you soon" }],
  story: [{ headline: "Afternoon tea, the slow way", kicker: "Al Barsha" },
    { headline: "Brass pots, fresh mint", body: "Dates from our own farm.",
      stat: "AED 29" },
    { headline: "Book your table", cta: "Book a table",
      body: "Open daily 3pm to midnight." }],
  post: { headline: "Fresh mint, brass pot, no rush", kicker: "Tea of the day",
    stat: "AED 29", cta: "Book a table" } },
  ar: { car: [
    { headline: "شاي العصر على مهل", kicker: "افتتحنا في البرشاء" },
    { headline: "إبريق نحاسي ونعناع طازج", body: "نسكب الشاي من علوّ على "
      + "الطريقة القديمة، مع تمر من مزرعتنا.", stat: "٢٩ درهماً" },
    { headline: "ثلاثة أكواب لعصر طويل", kicker: "الطقس",
      body: "اطلب الإبريق المشترك وابقَ كما تشاء." },
    { headline: "احجز طاولتك", body: "نفتح يومياً من الثالثة عصراً حتى "
      + "منتصف الليل.", cta: "احجز طاولة", kicker: "نراك قريباً" }],
  story: [{ headline: "شاي العصر على مهل", kicker: "البرشاء" },
    { headline: "إبريق نحاسي ونعناع طازج", body: "تمر من مزرعتنا.",
      stat: "٢٩ درهماً" },
    { headline: "احجز طاولتك", cta: "احجز طاولة",
      body: "نفتح يومياً من الثالثة عصراً." }],
  post: { headline: "نعناع طازج وإبريق نحاسي", kicker: "شاي اليوم",
    stat: "٢٩ درهماً", cta: "احجز طاولة" } } },
  ret: { sector: "retail", photo: "ret", brand: { name: "Oud Atelier",
    handle: "@oud.atelier", colours: { ground: "#EFE7DD", ink: "#241A1F",
      accent: "#A3763D", accentInk: "#FFF8EC" } },
  en: { car: [
    { headline: "A scent for long evenings", kicker: "The Amber Edit" },
    { headline: "Rose, oud and amber", body: "Three notes that stay on the "
      + "skin until the last coffee.", stat: "AED 480" },
    { headline: "A bottle made to be given", kicker: "Gifting",
      body: "Wrapped by hand, with a card in your own words." },
    { headline: "Find your signature", body: "Ask for a sample before you "
      + "decide.", cta: "Visit the shop", kicker: "Dubai Mall" }],
  story: [{ headline: "A scent for long evenings", kicker: "The Amber Edit" },
    { headline: "Rose, oud and amber", body: "Notes that last all night.",
      stat: "AED 480" },
    { headline: "Find your signature", cta: "Visit the shop",
      body: "Ask for a sample." }],
  post: { headline: "Amber, oud and a little rose", kicker: "New edit",
    stat: "AED 480", cta: "Visit the shop" } },
  ar: { car: [
    { headline: "عطر لأمسيات طويلة", kicker: "تشكيلة العنبر" },
    { headline: "ورد وعود وعنبر", body: "ثلاث نغمات تبقى على الجلد حتى "
      + "آخر فنجان قهوة.", stat: "٤٨٠ درهماً" },
    { headline: "زجاجة صُنعت لتُهدى", kicker: "الهدايا",
      body: "تغليف يدوي وبطاقة بكلماتك أنت." },
    { headline: "اعثر على عطرك", body: "اطلب عيّنة قبل أن تقرر.",
      cta: "زر المتجر", kicker: "دبي مول" }],
  story: [{ headline: "عطر لأمسيات طويلة", kicker: "تشكيلة العنبر" },
    { headline: "ورد وعود وعنبر", body: "نغمات تدوم الليل كله.",
      stat: "٤٨٠ درهماً" },
    { headline: "اعثر على عطرك", cta: "زر المتجر", body: "اطلب عيّنة." }],
  post: { headline: "عنبر وعود وقليل من الورد", kicker: "تشكيلة جديدة",
    stat: "٤٨٠ درهماً", cta: "زر المتجر" } } },
  pro: { sector: "professional", photo: "pro", brand: { name:
    "Bright Smile Dental", handle: "@brightsmile.ae", colours: { ground:
      "#F2F7F7", ink: "#0E2A33", accent: "#0E7C86", accentInk: "#FFFFFF" } },
  en: { car: [
    { headline: "A calmer visit to the dentist", kicker: "Dental clinic" },
    { headline: "Same-day check-ups", body: "Book in the morning and leave "
      + "with a clear plan before lunch.", stat: "30 min" },
    { headline: "Clear prices before we start", kicker: "No surprises",
      body: "You see the cost in writing and agree to it first." },
    { headline: "Book your check-up", body: "Open Saturday to Thursday.",
      cta: "Book a check-up", kicker: "Jumeirah" }],
  story: [{ headline: "A calmer visit to the dentist", kicker: "Jumeirah" },
    { headline: "Same-day check-ups", body: "A clear plan before lunch.",
      stat: "30 min" },
    { headline: "Book your check-up", cta: "Book a check-up",
      body: "Open Saturday to Thursday." }],
  post: { headline: "Your next check-up, without the dread", kicker:
    "Dental clinic", stat: "30 min", cta: "Book a check-up" } },
  ar: { car: [
    { headline: "زيارة أهدأ إلى طبيب الأسنان", kicker: "عيادة أسنان" },
    { headline: "فحص في اليوم نفسه", body: "احجز صباحاً واخرج بخطة "
      + "علاج واضحة قبل الظهر.", stat: "٣٠ دقيقة" },
    { headline: "أسعار واضحة قبل أن نبدأ", kicker: "بلا مفاجآت",
      body: "ترى التكلفة مكتوبة وتوافق عليها أولاً." },
    { headline: "احجز فحصك", body: "نستقبلك من السبت إلى الخميس.",
      cta: "احجز فحصاً", kicker: "جميرا" }],
  story: [{ headline: "زيارة أهدأ إلى طبيب الأسنان", kicker: "جميرا" },
    { headline: "فحص في اليوم نفسه", body: "خطة واضحة قبل الظهر.",
      stat: "٣٠ دقيقة" },
    { headline: "احجز فحصك", cta: "احجز فحصاً",
      body: "من السبت إلى الخميس." }],
  post: { headline: "فحصك القادم بلا قلق", kicker: "عيادة أسنان",
    stat: "٣٠ دقيقة", cta: "احجز فحصاً" } } },
  prop: { sector: "property", photo: "prop", brand: { name: "Mirage Villas",
    handle: "@miragevillas.ae", colours: { ground: "#EDE6D8", ink: "#1F2A24",
      accent: "#2F6B4F", accentInk: "#F6F2E7" } },
  en: { car: [
    { headline: "Your villa, finished as you drew it", kicker: "New launch" },
    { headline: "Handover in 14 months", body: "A written schedule for each "
      + "stage, from foundations to keys.", stat: "14 months" },
    { headline: "Visit the show villa", kicker: "See it first",
      body: "Half an hour is enough to judge the space and the finish." },
    { headline: "Book your visit", body: "We arrange the time in one day.",
      cta: "Book a visit", kicker: "Dubai South" }],
  story: [{ headline: "Your villa, finished as you drew it", kicker:
    "Dubai South" }, { headline: "Handover in 14 months", body: "Written "
    + "schedule, stage by stage.", stat: "14 months" },
  { headline: "Book your visit", cta: "Book a visit",
    body: "We arrange it in one day." }],
  post: { headline: "Four bedrooms, a pool, a plot of your own",
    kicker: "Just launched", stat: "4 beds", cta: "Book a visit" } },
  ar: { car: [
    { headline: "فيلتك كما رسمتها", kicker: "إطلاق جديد" },
    { headline: "تسليم خلال ١٤ شهراً", body: "جدول مكتوب لكل مرحلة، من "
      + "الأساسات حتى المفتاح.", stat: "١٤ شهراً" },
    { headline: "زر الفيلا النموذجية", kicker: "شاهدها أولاً",
      body: "نصف ساعة تكفي لتحكم على المساحة والتشطيب." },
    { headline: "احجز زيارتك", body: "نرتب لك الموعد في يوم واحد.",
      cta: "احجز زيارة", kicker: "دبي الجنوب" }],
  story: [{ headline: "فيلتك كما رسمتها", kicker: "دبي الجنوب" },
    { headline: "تسليم خلال ١٤ شهراً", body: "جدول مكتوب لكل مرحلة.",
      stat: "١٤ شهراً" },
    { headline: "احجز زيارتك", cta: "احجز زيارة",
      body: "نرتب لك الموعد في يوم." }],
  post: { headline: "أربع غرف ومسبح وأرض لك", kicker: "إطلاق جديد",
    stat: "٤ غرف", cta: "احجز زيارة" } } },
};
