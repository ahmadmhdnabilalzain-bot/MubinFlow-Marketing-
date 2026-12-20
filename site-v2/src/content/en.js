import { SOURCE } from "./source.js";

const S = SOURCE.en;
// LEDGER 4kl: no "AI" in site copy; "smart" where a word is needed.
// This line replaces the source line, which still says "AI".
const MARKETING_LINE = [
  "Smart agents make your social posts, ads, logos and websites, and run ",
  "your search work. SEO: ranking in Google search results. GEO: being ",
  "named in the answers that chat assistants give. AEO: your answer shown ",
  "directly when people ask a question. AIO: appearing in the summary ",
  "Google shows above its results. SXO: the page people land on answers ",
  "them and leads them to get in touch. You approve every piece before it ",
  "is used.",
].join("");
export const en = {
  lang: "en", dir: "ltr", prefix: "",
  other: { href: "/ar/", label: "العربية" },
  meta: {
    title: "MubinFlow: one name, every UAE sector",
    description: [
      "MubinFlow is a family of systems, one for each UAE sector, ",
      "made in Dubai. Marketing and insurance brokers are live.",
    ].join(""),
  },
  skip: "Skip to the tour",
  ui: {
    menu: "Menu", close: "Close menu", loading: "Loading",
    skipIntro: "Skip intro", home: "MubinFlow home", live: "Live",
    soon: "Coming soon", progress: "Tour progress",
    pause: "Pause", play: "Play",
  },
  nav: [
    ["#marketing", "Marketing"], ["#insurance", "Insurance Brokers"],
    ["#family", "The family"], ["#questions", "Questions"],
  ],
  cta: "Book a demo",
  hero: {
    h1: "One name. Every sector.",
    lede: [
      "A family of systems, one for each UAE sector, ",
      "made in Dubai. Two are live today.",
    ].join(""),
    cue: "Scroll to tour the family",
    still: "Two lit screens in a dark hall, with six dim panels behind",
  },
  tour: [
    { id: "marketing", count: "Marketing", h: "Marketing, approved by you",
      line: MARKETING_LINE, action: S.sectors.marketing.action,
      alt: "The MubinFlow - Marketing work page" },
    { id: "insurance", count: "Insurance Brokers",
      h: "Brokers, in one system", line: S.sectors.insurance.line,
      action: "Book a demo",
      alt: "The renewals desk of MubinFlow - Insurance Brokers" },
    { id: "soon", count: "Coming soon", h: "Six more are coming",
      line: "Each one is built for a single sector. No dates yet.",
      action: null, alt: "" },
  ],
  family: {
    h: "The family", lede: "Two are live. Six are coming.",
  },
  company: {
    h: "Who stands behind it",
    plate: SOURCE.en.plate,
    rows: [
      ["One company", [
        "MubinFlow is made by QuotesDone Technologies in Dubai. ",
        "Its trade licence is printed at the foot of this page.",
      ].join("")],
      ["One name", [
        "Each product is called MubinFlow and its sector, as in ",
        "MubinFlow - Marketing, so two products never get mixed up.",
      ].join("")],
      ["Built for the UAE", [
        "The products are made for UAE businesses, one sector at a ",
        "time, starting with insurance brokers and marketing.",
      ].join("")],
    ],
  },
  faq: {
    h: "Questions",
    items: [
      ["What is MubinFlow?", [
        "A family of systems, one for each UAE sector, made by ",
        "QuotesDone Technologies in Dubai. Each product is named ",
        "MubinFlow and its sector.",
      ].join("")],
      ["Which products can I use today?", [
        "MubinFlow - Marketing and MubinFlow - Insurance Brokers. ",
        "Six more are coming soon, with no dates yet.",
      ].join("")],
      ["How does a demo work?", [
        "Send the contact form with Insurance Brokers chosen. We ",
        "reply by e-mail to arrange it.",
      ].join("")],
      ["Do the smart agents publish my marketing without me?",
        "No. You approve every piece before it is used."],
    ],
  },
  close: {
    h: "See it running",
    line: "Tell us your sector. We reply by e-mail to arrange a demo.",
    second: "Start Marketing",
  },
  footer: S.footer,
  social: SOURCE.social,
  sectors: {
    ...S.sectors,
    marketing: { ...S.sectors.marketing, line: MARKETING_LINE },
  },
  // No terms or privacy page is built yet (4kl), so no link.
  legalLinks: [],
};
