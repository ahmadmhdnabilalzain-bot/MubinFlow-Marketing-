import type { MarketingCopy } from "./types";

export const CLINIC_EN: MarketingCopy = {
  brand: "Example Dental", city: "Dubai",
  nav: ["Care", "Team", "Prices", "Visit"],
  eyebrow: "Dental care in Dubai",
  title: "A calm visit, a clear price, a smile you keep",
  lead: "Check-ups, whitening and braces in Jumeirah, with the price "
    + "agreed before we start.",
  cta: "Book a visit", cta2: "See prices",
  proof: "Example line: your own proof goes here",
  features: [
    { title: "Same-week slots", text: "Most patients are seen within "
      + "five working days." },
    { title: "Price agreed first", text: "A written plan in dirhams "
      + "before any treatment." },
    { title: "Gentle by design", text: "Quiet rooms, short waits and "
      + "a dentist who explains." },
    { title: "Family friendly", text: "One booking for parents and "
      + "children, Saturday to Thursday." },
    { title: "Clear aligners", text: "Scans in the chair, a preview "
      + "of your result the same day." },
    { title: "Open late", text: "Evening clinics until nine on "
      + "weekdays." },
  ],
  stats: [{ value: "12",
      label: "Example: years open" },
    { value: "3",
      label: "Example: steps to treatment" },
    { value: "5 days",
      label: "Example: to a first slot" },
    { value: "AED",
      label: "Example: prices shown in" }],
  quotes: [{ text: "Your client's own words go here, with their permission.",
      name: "Client name", role: "Example quote" },
    { text: "A second client's words go here, with their permission.",
      name: "Client name", role: "Example quote" },
    { text: "A third client's words go here, with their permission.",
      name: "Client name", role: "Example quote" }],
  faq: [
    { q: "Do you accept insurance?", a: "Say here which insurers you bill." },
    { q: "How long is a first visit?", a: "About 40 minutes, with "
      + "a scan and a written plan." },
    { q: "Do you treat children?", a: "Yes, from age three, "
      + "with a gentle first-visit routine." }],
  plans: [
    { name: "Check-up", price: "AED 250", note: "per visit",
      points: ["Exam and scan", "Written plan", "Polish"] },
    { name: "Whitening", price: "AED 1,100", note: "one session",
      points: ["In-chair, 60 minutes", "Shade guide", "Aftercare kit"] },
    { name: "Aligners", price: "AED 9,500", note: "full course",
      points: ["Digital scan", "Monthly review", "Retainers"] }],
  steps: [
    { title: "Book online", text: "Pick a slot in under a minute." },
    { title: "Meet your dentist", text: "Scan, talk and a plan." },
    { title: "Start when ready", text: "Treatment only after you agree." }],
  rows: [{ name: "Check-ups", value: "182", delta: "+8%" },
    { name: "Whitening", value: "64", delta: "+12%" },
    { name: "Aligners", value: "21", delta: "+5%" },
    { name: "Children", value: "97", delta: "+3%" }],
  footer: [{ head: "Clinic", links: ["Care", "Team", "Prices"] },
    { head: "Visit", links: ["Jumeirah 1", "Opening hours", "Parking"] },
    { head: "Legal", links: ["Privacy", "Terms"] }],
  form: { name: "Your name", email: "Email", message: "How can we help?",
    send: "Send message" },
};

export const CLINIC_AR: MarketingCopy = {
  brand: "عيادة المثال للأسنان", city: "دبي",
  nav: ["العناية", "الفريق", "الأسعار", "الزيارة"],
  eyebrow: "عناية بالأسنان في دبي",
  title: "زيارة هادئة وسعر واضح وابتسامة تدوم",
  lead: "فحوصات وتبييض وتقويم في جميرا، مع الاتفاق على السعر "
    + "قبل أن نبدأ.",
  cta: "احجز زيارة", cta2: "اطلع على الأسعار",
  proof: "سطر مثال: ضع دليلك هنا",
  features: [
    { title: "مواعيد في الأسبوع نفسه", text: "نستقبل معظم المرضى "
      + "خلال خمسة أيام عمل." },
    { title: "السعر أولاً", text: "خطة مكتوبة بالدرهم قبل أي "
      + "علاج." },
    { title: "لطف في كل تفصيل", text: "غرف هادئة وانتظار قصير "
      + "وطبيب يشرح لك." },
    { title: "مناسب للعائلة", text: "حجز واحد للوالدين والأطفال "
      + "من السبت إلى الخميس." },
    { title: "تقويم شفاف", text: "مسح رقمي في العيادة ومعاينة "
      + "للنتيجة في اليوم نفسه." },
    { title: "نعمل مساءً", text: "عيادات مسائية حتى التاسعة "
      + "في أيام الأسبوع." },
  ],
  stats: [{ value: "١٢",
      label: "مثال: سنوات العمل" },
    { value: "٣",
      label: "مثال: خطوات حتى العلاج" },
    { value: "٥ أيام",
      label: "مثال: حتى أول موعد" },
    { value: "د.إ",
      label: "مثال: عملة الأسعار" }],
  quotes: [{ text: "هنا تُكتب كلمات عميلك بإذنه.",
      name: "اسم العميل", role: "رأي توضيحي" },
    { text: "هنا كلمات عميل ثانٍ بإذنه.",
      name: "اسم العميل", role: "رأي توضيحي" },
    { text: "هنا كلمات عميل ثالث بإذنه.",
      name: "اسم العميل", role: "رأي توضيحي" }],
  faq: [
    { q: "هل تقبلون التأمين؟", a: "اذكر هنا شركات التأمين التي تتعامل معها." },
    { q: "كم تستغرق الزيارة الأولى؟", a: "نحو أربعين دقيقة، تشمل "
      + "مسحاً رقمياً وخطة مكتوبة." },
    { q: "هل تعالجون الأطفال؟", a: "نعم، من سن ثلاث سنوات، "
      + "بزيارة أولى لطيفة." }],
  plans: [
    { name: "فحص", price: "٢٥٠ د.إ", note: "للزيارة",
      points: ["كشف ومسح", "خطة مكتوبة", "تلميع"] },
    { name: "تبييض", price: "١٬١٠٠ د.إ", note: "جلسة واحدة",
      points: ["في العيادة، ٦٠ دقيقة", "دليل الدرجات", "حقيبة عناية"] },
    { name: "تقويم", price: "٩٬٥٠٠ د.إ", note: "كامل المدة",
      points: ["مسح رقمي", "مراجعة شهرية", "مثبتات"] }],
  steps: [
    { title: "احجز عبر الإنترنت", text: "اختر موعداً في أقل من دقيقة." },
    { title: "قابل طبيبك", text: "مسح وحديث وخطة." },
    { title: "ابدأ حين تكون مستعداً", text: "لا علاج إلا بموافقتك." }],
  rows: [{ name: "فحوصات", value: "١٨٢", delta: "+٨٪" },
    { name: "تبييض", value: "٦٤", delta: "+١٢٪" },
    { name: "تقويم", value: "٢١", delta: "+٥٪" },
    { name: "أطفال", value: "٩٧", delta: "+٣٪" }],
  footer: [{ head: "العيادة", links: ["العناية", "الفريق", "الأسعار"] },
    { head: "الزيارة", links: ["جميرا ١", "ساعات العمل", "المواقف"] },
    { head: "قانوني", links: ["الخصوصية", "الشروط"] }],
  form: { name: "اسمك", email: "البريد الإلكتروني",
    message: "كيف نساعدك؟", send: "أرسل الرسالة" },
};
