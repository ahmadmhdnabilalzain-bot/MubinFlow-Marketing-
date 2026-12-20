// Section headings by industry and language, so a section never
// repeats the hero's eyebrow or title.
import { marketingArabicOr } from "@payroll/contract";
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
    ar: { features:
      marketingArabicOr("page-templates-copy-heads.k001",
        "Care that fits your week"),
      steps:
      marketingArabicOr("page-templates-copy-heads.k002", "Three steps"),
      pricing:
        marketingArabicOr("page-templates-copy-heads.k003",
          "Prices, before you sit down"),
        quotes:
        marketingArabicOr("page-templates-copy-heads.k004", "Patients say"),
      faq:
        marketingArabicOr("page-templates-copy-heads.k005", "Before you book"),
        stats:
        marketingArabicOr("page-templates-copy-heads.k006", "In numbers"),
      bento:
        marketingArabicOr("page-templates-copy-heads.k007",
          "Everything in one clinic") } },
  trade: {
    en: { features: "What we run for you", steps: "How a load moves",
      pricing: "Rates per pallet", quotes: "Teams that ship with us",
      faq: "Good to know", stats: "The network in numbers",
      bento: "One partner, every leg" },
    ar: { features:
      marketingArabicOr("page-templates-copy-heads.k008",
        "What we run for you"),
      steps:
      marketingArabicOr("page-templates-copy-heads.k009", "How a load moves"),
      pricing:
        marketingArabicOr("page-templates-copy-heads.k010", "Rates per pallet"),
        quotes:
        marketingArabicOr("page-templates-copy-heads.k011",
          "Teams that ship with us"),
      faq: marketingArabicOr("page-templates-copy-heads.k012", "Good to know"),
        stats:
        marketingArabicOr("page-templates-copy-heads.k013",
          "The network in numbers"),
      bento:
        marketingArabicOr("page-templates-copy-heads.k014",
          "One partner, every leg") } },
  shop: {
    en: { features: "Why people order again", steps: "From click to door",
      pricing: "The collection", quotes: "Kind words",
      faq: "Delivery and gifts", stats: "At a glance",
      bento: "Made slowly, sent quickly" },
    ar: { features:
      marketingArabicOr("page-templates-copy-heads.k015",
        "Why people order again"),
      steps:
      marketingArabicOr("page-templates-copy-heads.k016", "From click to door"),
      pricing:
        marketingArabicOr("page-templates-copy-heads.k017", "The collection"),
        quotes:
        marketingArabicOr("page-templates-copy-heads.k018", "Kind words"),
      faq:
        marketingArabicOr("page-templates-copy-heads.k019",
          "Delivery and gifts"),
        stats:
        marketingArabicOr("page-templates-copy-heads.k020", "At a glance"),
      bento:
        marketingArabicOr("page-templates-copy-heads.k021",
          "Made slowly, sent quickly") } },
  ai: {
    en: { features: "Built for support teams", steps: "Live in an afternoon",
      pricing: "Simple plans", quotes: "Teams using it",
      faq: "Common questions", stats: "Measured results",
      bento: "What it handles" },
    ar: { features:
      marketingArabicOr("page-templates-copy-heads.k022",
        "Built for support teams"),
      steps:
      marketingArabicOr("page-templates-copy-heads.k023",
        "Live in an afternoon"),
      pricing:
        marketingArabicOr("page-templates-copy-heads.k024", "Simple plans"),
        quotes:
        marketingArabicOr("page-templates-copy-heads.k025", "Teams using it"),
      faq:
        marketingArabicOr("page-templates-copy-heads.k026", "Common questions"),
        stats:
        marketingArabicOr("page-templates-copy-heads.k027", "Measured results"),
      bento:
        marketingArabicOr("page-templates-copy-heads.k028",
          "What it handles") } },
};
