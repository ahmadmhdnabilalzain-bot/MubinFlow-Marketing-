// Section headings by industry and language, so a section never
// repeats the hero's eyebrow or title.
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/page-templates-copy-heads.json";
const arIn = marketingArabicIn("page-templates-copy-heads", arGroup);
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
    ar: { features: arIn("k001", "Care that fits your week"),
      steps: arIn("k002", "Three steps"),
      pricing: arIn("k003", "Prices, before you sit down"), quotes: arIn("k004",
        "Patients say"),
      faq: arIn("k005", "Before you book"), stats: arIn("k006", "In numbers"),
      bento: arIn("k007", "Everything in one clinic") } },
  trade: {
    en: { features: "What we run for you", steps: "How a load moves",
      pricing: "Rates per pallet", quotes: "Teams that ship with us",
      faq: "Good to know", stats: "The network in numbers",
      bento: "One partner, every leg" },
    ar: { features: arIn("k008", "What we run for you"), steps: arIn("k009",
      "How a load moves"),
      pricing: arIn("k010", "Rates per pallet"), quotes:
        arIn("k011", "Teams that ship with us"),
      faq: arIn("k012", "Good to know"), stats: arIn("k013",
        "The network in numbers"),
      bento: arIn("k014", "One partner, every leg") } },
  shop: {
    en: { features: "Why people order again", steps: "From click to door",
      pricing: "The collection", quotes: "Kind words",
      faq: "Delivery and gifts", stats: "At a glance",
      bento: "Made slowly, sent quickly" },
    ar: { features: arIn("k015", "Why people order again"), steps:
      arIn("k016", "From click to door"),
      pricing: arIn("k017", "The collection"), quotes: arIn("k018",
        "Kind words"),
      faq: arIn("k019", "Delivery and gifts"), stats: arIn("k020",
        "At a glance"),
      bento: arIn("k021", "Made slowly, sent quickly") } },
  ai: {
    en: { features: "Built for support teams", steps: "Live in an afternoon",
      pricing: "Simple plans", quotes: "Teams using it",
      faq: "Common questions", stats: "Measured results",
      bento: "What it handles" },
    ar: { features: arIn("k022", "Built for support teams"), steps:
      arIn("k023", "Live in an afternoon"),
      pricing: arIn("k024", "Simple plans"), quotes: arIn("k025",
        "Teams using it"),
      faq: arIn("k026", "Common questions"), stats: arIn("k027",
        "Measured results"),
      bento: arIn("k028", "What it handles") } },
};
