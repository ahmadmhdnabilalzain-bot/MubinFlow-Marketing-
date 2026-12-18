import type { MarketingCopy } from "./types";

export const AI_EN: MarketingCopy = {
  brand: "Rafeeq", city: "Dubai",
  nav: ["Product", "Agents", "Pricing", "Docs"],
  eyebrow: "AI assistant for UAE teams",
  title: "An assistant that answers customers in Arabic and English",
  lead: "Rafeeq reads your policies, answers on WhatsApp and web chat, "
    + "and hands over to a person when it should.",
  cta: "Start free", cta2: "Watch a demo",
  proof: "Answers in under four seconds",
  features: [
    { title: "Grounded answers", text: "Replies cite your own "
      + "documents, never guesses." },
    { title: "Arabic first", text: "Modern Standard Arabic and "
      + "English in one conversation." },
    { title: "Human handover", text: "Hard cases go to your team "
      + "with the full thread." },
    { title: "Private by default", text: "Your data stays in the "
      + "UAE region." }],
  stats: [{ value: "<4 s", label: "to first answer" },
    { value: "82%", label: "resolved without a person" },
    { value: "2", label: "languages, one thread" },
    { value: "UAE", label: "data region" }],
  quotes: [
    { text: "Half our tickets now close before an agent opens them.",
      name: "Sara L.", role: "Head of support" },
    { text: "It cites the policy page, so we trust the answer.",
      name: "Khalid R.", role: "Compliance" }],
  faq: [
    { q: "Which channels work?", a: "WhatsApp Business, web chat "
      + "and email." },
    { q: "Where is data stored?", a: "In a UAE region by default." }],
  plans: [
    { name: "Starter", price: "AED 0", note: "to begin",
      points: ["500 answers", "One channel", "Email support"] },
    { name: "Team", price: "AED 1,400", note: "per month",
      points: ["10,000 answers", "All channels", "Handover inbox"] },
    { name: "Scale", price: "Talk to us", note: "custom",
      points: ["Volume pricing", "Named manager", "Review sessions"] }],
  steps: [
    { title: "Add your documents", text: "Upload or link policies." },
    { title: "Connect a channel", text: "WhatsApp or web chat." },
    { title: "Review and go live", text: "Test, then switch on." }],
  rows: [{ name: "Resolved", value: "8,214", delta: "+11%" },
    { name: "Handed over", value: "1,690", delta: "-4%" },
    { name: "Arabic chats", value: "5,102", delta: "+17%" },
    { name: "English chats", value: "4,802", delta: "+6%" }],
  footer: [{ head: "Product", links: ["Agents", "Channels", "Pricing"] },
    { head: "Company", links: ["About", "Security", "Contact"] },
    { head: "Legal", links: ["Privacy", "Terms"] }],
  form: { name: "Your name", email: "Work email",
    message: "What would you like it to answer?", send: "Request a demo" },
};

export const AI_AR: MarketingCopy = {
  brand: "رفيق", city: "دبي",
  nav: ["المنتج", "الوكلاء", "الأسعار", "التوثيق"],
  eyebrow: "مساعد ذكي لفرق الإمارات",
  title: "مساعد يجيب عملاءك بالعربية والإنجليزية",
  lead: "يقرأ رفيق سياساتك ويجيب على واتساب والمحادثة المباشرة "
    + "ويحيل إلى موظف حين يلزم.",
  cta: "ابدأ مجاناً", cta2: "شاهد عرضاً",
  proof: "يجيب في أقل من أربع ثوانٍ",
  features: [
    { title: "إجابات موثقة", text: "ردود تستند إلى مستنداتك "
      + "ولا تخمّن." },
    { title: "العربية أولاً", text: "الفصحى والإنجليزية في "
      + "محادثة واحدة." },
    { title: "تحويل إلى موظف", text: "تنتقل الحالات الصعبة إلى "
      + "فريقك مع كامل المحادثة." },
    { title: "خاص بطبيعته", text: "تبقى بياناتك في منطقة "
      + "الإمارات." }],
  stats: [{ value: "<٤ ث", label: "حتى أول إجابة" },
    { value: "٨٢٪", label: "تُحل دون موظف" },
    { value: "٢", label: "لغتان في محادثة" },
    { value: "الإمارات", label: "منطقة البيانات" }],
  quotes: [
    { text: "نصف طلباتنا تُغلق قبل أن يفتحها موظف.",
      name: "سارة ل.", role: "رئيسة الدعم" },
    { text: "يذكر صفحة السياسة، فنثق بالإجابة.",
      name: "خالد ر.", role: "الامتثال" }],
  faq: [
    { q: "أي القنوات تعمل؟", a: "واتساب للأعمال والمحادثة "
      + "المباشرة والبريد." },
    { q: "أين تُخزَّن البيانات؟", a: "في منطقة الإمارات افتراضياً." }],
  plans: [
    { name: "البداية", price: "٠ د.إ", note: "للتجربة",
      points: ["٥٠٠ إجابة", "قناة واحدة", "دعم بالبريد"] },
    { name: "الفريق", price: "١٬٤٠٠ د.إ", note: "شهرياً",
      points: ["١٠٬٠٠٠ إجابة", "كل القنوات", "صندوق التحويل"] },
    { name: "التوسع", price: "تواصل معنا", note: "حسب الطلب",
      points: ["تسعير بالحجم", "مدير مخصص", "جلسات مراجعة"] }],
  steps: [
    { title: "أضف مستنداتك", text: "ارفع السياسات أو اربطها." },
    { title: "اربط قناة", text: "واتساب أو محادثة الموقع." },
    { title: "راجع وأطلق", text: "جرّب ثم شغّل." }],
  rows: [{ name: "محلولة", value: "٨٬٢١٤", delta: "+١١٪" },
    { name: "محوّلة", value: "١٬٦٩٠", delta: "-٤٪" },
    { name: "محادثات عربية", value: "٥٬١٠٢", delta: "+١٧٪" },
    { name: "محادثات إنجليزية", value: "٤٬٨٠٢", delta: "+٦٪" }],
  footer: [{ head: "المنتج", links: ["الوكلاء", "القنوات", "الأسعار"] },
    { head: "الشركة", links: ["من نحن", "الأمان", "تواصل"] },
    { head: "قانوني", links: ["الخصوصية", "الشروط"] }],
  form: { name: "اسمك", email: "بريد العمل",
    message: "ما الذي تريد أن يجيب عنه؟", send: "اطلب عرضاً" },
};
