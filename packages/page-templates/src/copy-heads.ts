// Section headings by industry and language, so a section never
// repeats the hero's eyebrow or title.
export interface MarketingHeads {
  features: string; steps: string; pricing: string; quotes: string;
  faq: string; stats: string; bento: string;
}

export const MARKETING_HEADS: Record<string,
  Record<"en" | "ar", MarketingHeads>> = {
  clinic: {
    en: { features: "Care that fits your week", steps: "Three steps",
      pricing: "Prices, before you sit down", quotes: "Patients say",
      faq: "Before you book", stats: "In numbers",
      bento: "Everything in one clinic" },
    ar: { features: "عناية تناسب أسبوعك", steps: "ثلاث خطوات",
      pricing: "الأسعار قبل أن تجلس", quotes: "يقول مرضانا",
      faq: "قبل أن تحجز", stats: "بالأرقام",
      bento: "كل شيء في عيادة واحدة" } },
  trade: {
    en: { features: "What we run for you", steps: "How a load moves",
      pricing: "Rates per pallet", quotes: "Teams that ship with us",
      faq: "Good to know", stats: "The network in numbers",
      bento: "One partner, every leg" },
    ar: { features: "ما ندير لأجلك", steps: "كيف تتحرك الحمولة",
      pricing: "الأسعار للمنصة", quotes: "فرق تشحن معنا",
      faq: "من المفيد أن تعرف", stats: "الشبكة بالأرقام",
      bento: "شريك واحد لكل مرحلة" } },
  shop: {
    en: { features: "Why people order again", steps: "From click to door",
      pricing: "The collection", quotes: "Kind words",
      faq: "Delivery and gifts", stats: "At a glance",
      bento: "Made slowly, sent quickly" },
    ar: { features: "لماذا يطلبون مجدداً", steps: "من النقرة إلى الباب",
      pricing: "المجموعة", quotes: "كلمات طيبة",
      faq: "التوصيل والهدايا", stats: "لمحة سريعة",
      bento: "يُصنع على مهل ويُرسل بسرعة" } },
  ai: {
    en: { features: "Built for support teams", steps: "Live in an afternoon",
      pricing: "Simple plans", quotes: "Teams using it",
      faq: "Common questions", stats: "Measured results",
      bento: "What it handles" },
    ar: { features: "مصمم لفرق الدعم", steps: "يعمل في عصر يوم",
      pricing: "خطط بسيطة", quotes: "فرق تستخدمه",
      faq: "أسئلة شائعة", stats: "نتائج مقيسة",
      bento: "ما يتولاه" } },
};
