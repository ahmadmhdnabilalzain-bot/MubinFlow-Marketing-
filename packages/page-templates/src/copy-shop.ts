import type { MarketingCopy } from "./types";

export const SHOP_EN: MarketingCopy = {
  brand: "Example Oud", city: "Sharjah",
  nav: ["Oud", "Bakhoor", "Gifts", "Stores"],
  eyebrow: "Fragrance house, Sharjah",
  title: "Oud blended slowly, delivered the same day",
  lead: "Small-batch oud and bakhoor, gift wrapped and delivered "
    + "across the UAE by tomorrow evening.",
  cta: "Shop the collection", cta2: "Gift finder",
  proof: "Example line: free delivery over AED 250",
  features: [
    { title: "Same-day Dubai", text: "Order before noon, at your door "
      + "by evening." },
    { title: "Gift wrapped", text: "Hand-tied boxes with a card in "
      + "Arabic or English." },
    { title: "Pay your way", text: "Cards, Apple Pay or cash on "
      + "delivery." },
    { title: "Easy returns", text: "Seven days, unopened, no "
      + "questions." }],
  stats: [{ value: "36",
      label: "Example: blends" },
    { value: "AED 250",
      label: "Example: free delivery from" },
    { value: "7 days",
      label: "Example: returns" },
    { value: "7",
      label: "Example: emirates served" }],
  quotes: [{ text: "Your client's own words go here, with their permission.",
      name: "Client name", role: "Example quote" },
    { text: "A second client's words go here, with their permission.",
      name: "Client name", role: "Example quote" }],
  faq: [
    { q: "Do you ship outside the UAE?", a: "Not yet. We deliver "
      + "across the seven emirates." },
    { q: "Can I send a gift directly?", a: "Yes. Add a name, an "
      + "address and a card message at checkout." }],
  plans: [
    { name: "Oud chips", price: "AED 180", note: "50 g",
      points: ["Cambodian oud", "Gift box", "Free delivery"] },
    { name: "Bakhoor set", price: "AED 240", note: "three blends",
      points: ["Burner included", "Gift wrapped", "Free delivery"] },
    { name: "Majlis box", price: "AED 520", note: "the full set",
      points: ["Oud, bakhoor, burner", "Brass tray", "Free delivery"] }],
  steps: [
    { title: "Choose a blend", text: "Browse by mood or occasion." },
    { title: "Pay securely", text: "Card, wallet or on delivery." },
    { title: "Receive by evening", text: "Tracked to your door." }],
  rows: [{ name: "Oud chips", value: "412", delta: "+14%" },
    { name: "Bakhoor", value: "368", delta: "+9%" },
    { name: "Gift boxes", value: "255", delta: "+21%" },
    { name: "Burners", value: "140", delta: "-3%" },
    { name: "Perfume oils", value: "98", delta: "+6%" }],
  footer: [{ head: "Shop", links: ["Oud", "Bakhoor", "Gifts"] },
    { head: "Help", links: ["Delivery", "Returns", "Contact"] },
    { head: "Legal", links: ["Privacy", "Terms"] }],
  form: { name: "Your name", email: "Email", message: "Your message",
    send: "Send" },
};

export const SHOP_AR: MarketingCopy = {
  brand: "عود المثال", city: "الشارقة",
  nav: ["العود", "البخور", "الهدايا", "المتاجر"],
  eyebrow: "دار عطور في الشارقة",
  title: "عود يُمزج على مهل ويصلك في اليوم نفسه",
  lead: "عود وبخور بكميات صغيرة، بتغليف هدايا وتوصيل في أنحاء "
    + "الإمارات حتى مساء الغد.",
  cta: "تسوّق المجموعة", cta2: "دليل الهدايا",
  proof: "سطر مثال: توصيل مجاني فوق ٢٥٠ د.إ",
  features: [
    { title: "توصيل في اليوم نفسه بدبي", text: "اطلب قبل الظهر "
      + "ويصلك مساءً." },
    { title: "تغليف هدايا", text: "علب مربوطة يدوياً مع بطاقة "
      + "بالعربية أو الإنجليزية." },
    { title: "ادفع كما تشاء", text: "بطاقات أو Apple Pay أو "
      + "الدفع عند الاستلام." },
    { title: "إرجاع سهل", text: "سبعة أيام للمنتج غير المفتوح "
      + "دون أسئلة." }],
  stats: [{ value: "٣٦",
      label: "مثال: مزيجاً" },
    { value: "٢٥٠ د.إ",
      label: "مثال: توصيل مجاني من" },
    { value: "٧ أيام",
      label: "مثال: للإرجاع" },
    { value: "٧",
      label: "مثال: إمارات نخدمها" }],
  quotes: [{ text: "هنا تُكتب كلمات عميلك بإذنه.",
      name: "اسم العميل", role: "رأي توضيحي" },
    { text: "هنا كلمات عميل ثانٍ بإذنه.",
      name: "اسم العميل", role: "رأي توضيحي" }],
  faq: [
    { q: "هل تشحنون خارج الإمارات؟", a: "ليس بعد، نوصل إلى "
      + "الإمارات السبع." },
    { q: "هل أرسل هدية مباشرة؟", a: "نعم، أضف الاسم والعنوان "
      + "ورسالة البطاقة عند الدفع." }],
  plans: [
    { name: "رقائق عود", price: "١٨٠ د.إ", note: "٥٠ غراماً",
      points: ["عود كمبودي", "علبة هدية", "توصيل مجاني"] },
    { name: "طقم بخور", price: "٢٤٠ د.إ", note: "ثلاثة مزائج",
      points: ["مبخرة مرفقة", "تغليف هدايا", "توصيل مجاني"] },
    { name: "علبة المجلس", price: "٥٢٠ د.إ", note: "الطقم الكامل",
      points: ["عود وبخور ومبخرة", "صينية نحاسية", "توصيل مجاني"] }],
  steps: [
    { title: "اختر مزيجاً", text: "تصفح حسب المزاج أو المناسبة." },
    { title: "ادفع بأمان", text: "بطاقة أو محفظة أو عند الاستلام." },
    { title: "استلم مساءً", text: "تتبع حتى بابك." }],
  rows: [{ name: "رقائق عود", value: "٤١٢", delta: "+١٤٪" },
    { name: "بخور", value: "٣٦٨", delta: "+٩٪" },
    { name: "علب هدايا", value: "٢٥٥", delta: "+٢١٪" },
    { name: "مباخر", value: "١٤٠", delta: "-٣٪" },
    { name: "زيوت عطرية", value: "٩٨", delta: "+٦٪" }],
  footer: [{ head: "تسوّق", links: ["العود", "البخور", "الهدايا"] },
    { head: "مساعدة", links: ["التوصيل", "الإرجاع", "تواصل"] },
    { head: "قانوني", links: ["الخصوصية", "الشروط"] }],
  form: { name: "اسمك", email: "البريد الإلكتروني",
    message: "رسالتك", send: "أرسل" },
};
