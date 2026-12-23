import type { MarketingCopy } from "./types";

const FORM_EN = { name: "Your name", email: "Work email",
  message: "What do you need moved?", send: "Request a quote" };
const FORM_AR = { name: "اسمك", email: "بريد العمل",
  message: "ما الذي تريد نقله؟", send: "اطلب عرض سعر" };

export const TRADE_EN: MarketingCopy = {
  brand: "Example Freight", city: "Abu Dhabi",
  nav: ["Services", "Network", "Tracking", "Contact"],
  eyebrow: "Freight across the Emirates",
  title: "Every pallet tracked from Jebel Ali to the door",
  lead: "Road, air and sea freight with one booking, live tracking "
    + "and customs paperwork handled for you.",
  cta: "Get a quote", cta2: "Track a shipment",
  proof: "Example line: your own figure goes here",
  features: [
    { title: "Live tracking", text: "See every leg on one screen, "
      + "with alerts before a delay happens." },
    { title: "Customs handled", text: "Documents checked and filed "
      + "before the truck arrives." },
    { title: "Cold chain", text: "Temperature logged every five "
      + "minutes, from dock to dock." },
    { title: "One invoice", text: "Freight, duties and storage "
      + "billed together in dirhams." }],
  stats: [{ value: "4,800",
      label: "Example: shipments a quarter" },
    { value: "98%",
      label: "Example: on time" },
    { value: "7",
      label: "Example: emirates covered" },
    { value: "24/7",
      label: "Example: control room" }],
  quotes: [{ text: "Your client's own words go here, with their permission.",
      name: "Client name", role: "Example quote" },
    { text: "A second client's words go here, with their permission.",
      name: "Client name", role: "Example quote" }],
  faq: [
    { q: "Which emirates do you serve?", a: "All seven, with daily "
      + "routes between Dubai, Abu Dhabi and Sharjah." },
    { q: "Can you store goods?", a: "Yes, in bonded and cold "
      + "storage near Jebel Ali." }],
  plans: [
    { name: "Pay as you go", price: "AED 450", note: "per pallet",
      points: ["Door to door", "Tracking", "Proof of delivery"] },
    { name: "Contract", price: "AED 380", note: "per pallet",
      points: ["Monthly volume", "Named manager", "Priority slots"] }],
  steps: [
    { title: "Share the load", text: "Tell us what, where and when." },
    { title: "We book and clear", text: "Carrier, customs, slot." },
    { title: "Track to the door", text: "Live, until signed for." }],
  rows: [{ name: "Jebel Ali", value: "1,240", delta: "+6%" },
    { name: "Abu Dhabi", value: "980", delta: "+4%" },
    { name: "Sharjah", value: "760", delta: "-2%" },
    { name: "Al Ain", value: "310", delta: "+9%" },
    { name: "Fujairah", value: "205", delta: "+1%" }],
  footer: [{ head: "Services", links: ["Road", "Air", "Sea"] },
    { head: "Company", links: ["About", "Careers", "Press"] },
    { head: "Legal", links: ["Privacy", "Terms"] }],
  form: FORM_EN,
};

export const TRADE_AR: MarketingCopy = {
  brand: "شحن المثال", city: "أبوظبي",
  nav: ["الخدمات", "الشبكة", "التتبع", "تواصل"],
  eyebrow: "شحن في أنحاء الإمارات",
  title: "كل منصة شحن مُتتبَّعة من جبل علي إلى الباب",
  lead: "شحن بري وجوي وبحري بحجز واحد وتتبع مباشر، "
    + "ونتولى عنك أوراق الجمارك.",
  cta: "اطلب عرض سعر", cta2: "تتبع شحنة",
  proof: "سطر مثال: ضع رقمك هنا",
  features: [
    { title: "تتبع مباشر", text: "شاهد كل مرحلة على شاشة واحدة، "
      + "مع تنبيه قبل أي تأخير." },
    { title: "جمارك منجزة", text: "نراجع المستندات ونقدمها "
      + "قبل وصول الشاحنة." },
    { title: "سلسلة تبريد", text: "تُسجَّل الحرارة كل خمس دقائق "
      + "من الرصيف إلى الرصيف." },
    { title: "فاتورة واحدة", text: "الشحن والرسوم والتخزين "
      + "في فاتورة واحدة بالدرهم." }],
  stats: [{ value: "٤٬٨٠٠",
      label: "مثال: شحنة في الربع" },
    { value: "٩٨٪",
      label: "مثال: في الموعد" },
    { value: "٧",
      label: "مثال: إمارات نغطيها" },
    { value: "٢٤/٧",
      label: "مثال: غرفة تحكم" }],
  quotes: [{ text: "هنا تُكتب كلمات عميلك بإذنه.",
      name: "اسم العميل", role: "رأي توضيحي" },
    { text: "هنا كلمات عميل ثانٍ بإذنه.",
      name: "اسم العميل", role: "رأي توضيحي" }],
  faq: [
    { q: "أي إمارات تخدمون؟", a: "جميعها السبع، مع رحلات يومية "
      + "بين دبي وأبوظبي والشارقة." },
    { q: "هل تخزنون البضائع؟", a: "نعم، في مخازن جمركية ومبردة "
      + "قرب جبل علي." }],
  plans: [
    { name: "حسب الطلب", price: "٤٥٠ د.إ", note: "للمنصة",
      points: ["من الباب إلى الباب", "تتبع", "إثبات التسليم"] },
    { name: "عقد", price: "٣٨٠ د.إ", note: "للمنصة",
      points: ["حجم شهري", "مدير مخصص", "أولوية في المواعيد"] }],
  steps: [
    { title: "شاركنا الحمولة", text: "ماذا ومن أين وإلى أين ومتى." },
    { title: "نحجز ونخلّص", text: "الناقل والجمارك والموعد." },
    { title: "تتبع حتى الباب", text: "مباشرة حتى التوقيع." }],
  rows: [{ name: "جبل علي", value: "١٬٢٤٠", delta: "+٦٪" },
    { name: "أبوظبي", value: "٩٨٠", delta: "+٤٪" },
    { name: "الشارقة", value: "٧٦٠", delta: "-٢٪" },
    { name: "العين", value: "٣١٠", delta: "+٩٪" },
    { name: "الفجيرة", value: "٢٠٥", delta: "+١٪" }],
  footer: [{ head: "الخدمات", links: ["بري", "جوي", "بحري"] },
    { head: "الشركة", links: ["من نحن", "وظائف", "الإعلام"] },
    { head: "قانوني", links: ["الخصوصية", "الشروط"] }],
  form: FORM_AR,
};
