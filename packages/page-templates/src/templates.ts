import type { MarketingTemplateDef, MarketingTemplateFamily,
  MarketingControl } from "./types";

type P = [string, string, MarketingTemplateFamily, string, string,
  string[]];

const page = (p: P, controls: MarketingControl[] = []):
  MarketingTemplateDef => ({ id: p[0], name: p[1], family: p[2],
  about: p[3], sample: p[4], blocks: p[5], controls, shape: "page" });

const PAGES: P[] = [
  ["clinic-calm", "Calm clinic", "landing",
    "Booking-led landing page for a clinic: prices up front.", "clinic",
    ["nav", "hero-split", "stats", "features", "steps", "pricing",
      "quotes-wall", "faq", "contact", "footer"]],
  ["freight-line", "Freight line", "landing",
    "Logistics landing page with tracking, numbers and a quote form.",
    "trade", ["nav", "hero-stats", "features", "steps", "quote-single",
      "contact", "footer"]],
  ["freight-quote", "Freight quote", "landing",
    "Short quote-first page: hero, proof, form.", "trade",
    ["nav", "hero-card", "logos", "bento-4", "contact", "footer-min"]],
  ["clinic-families", "Family clinic", "landing",
    "Warm centred landing page with a single testimonial.", "clinic",
    ["nav", "hero-centre", "bento-6", "quote-single", "faq", "cta",
      "footer"]],
  ["saas-ops", "Operations SaaS", "saas",
    "Product page for an operations tool: numbers, bento, pricing.",
    "trade", ["nav", "hero-split", "logos", "bento-6", "stats",
      "pricing", "faq", "cta", "footer"]],
  ["saas-pricing-led", "Pricing-led SaaS", "saas",
    "Pricing before features, for buyers who compare first.", "ai",
    ["nav", "hero-centre", "pricing", "features", "quotes-wall",
      "footer-min"]],
  ["store-front", "Store front", "commerce",
    "Boutique store home: collection, gifts, delivery promise.", "shop",
    ["nav", "hero-split", "features", "pricing", "quotes-wall", "faq",
      "footer"]],
  ["store-gift", "Gift shop", "commerce",
    "Occasion-led shop page with three gift sets.", "shop",
    ["nav", "hero-centre", "pricing", "steps", "cta", "footer-min"]],
  ["ai-assistant", "AI assistant", "ai",
    "Landing page for an Arabic and English support assistant.", "ai",
    ["nav", "hero-split", "stats", "bento-4", "steps", "quote-single",
      "pricing", "faq", "footer"]],
  ["ai-agents", "AI agents", "ai",
    "Agent product page led by numbers and a demo request.", "ai",
    ["nav", "hero-stats", "features", "quotes-wall", "contact",
      "footer"]],
];

const DASH: P[] = [
  ["dashboard-analytics", "Analytics dashboard", "dashboard",
    "Traffic and conversion: key numbers, trend, ring, table.", "ai",
    ["dash-analytics"]],
  ["dashboard-sales", "Sales dashboard", "dashboard",
    "Orders and revenue in dirhams: bars and a ranked table.", "shop",
    ["dash-sales"]],
  ["dashboard-ops", "Operations dashboard", "dashboard",
    "On-time rate, throughput and lanes across the emirates.", "trade",
    ["dash-ops"]],
  ["dashboard-finance", "Finance dashboard", "dashboard",
    "Cash trend with a quarter table and category bars.", "clinic",
    ["dash-finance"]],
];

const SCREENS: P[] = [
  ["app-home", "App home screen", "app-screen",
    "Phone home screen with three cards and a tab bar.", "clinic",
    ["screen-home"]],
  ["app-booking", "App booking screen", "app-screen",
    "Pick a day, follow three steps, confirm.", "clinic",
    ["screen-book"]],
  ["app-wallet", "App wallet screen", "app-screen",
    "Balance in dirhams and recent activity.", "shop",
    ["screen-wallet"]],
  ["app-chat", "App chat screen", "app-screen",
    "Conversation with an assistant, right to left ready.", "ai",
    ["screen-chat"]],
  ["app-profile", "App profile screen", "app-screen",
    "Profile with four figures.", "trade", ["screen-profile"]],
];

const SECTIONS: [string, string, string][] = [
  ["hero-split", "Hero, text and art", "clinic"],
  ["hero-centre", "Hero, centred", "ai"],
  ["hero-stats", "Hero with numbers", "trade"],
  ["hero-card", "Hero with summary card", "trade"],
  ["logos", "Logo strip", "shop"], ["stats", "Numbers row", "trade"],
  ["features", "Feature grid", "ai"], ["bento-4", "Bento, four", "shop"],
  ["bento-6", "Bento, six", "clinic"],
  ["quotes-wall", "Testimonial wall", "clinic"],
  ["quote-single", "Single testimonial", "trade"],
  ["pricing", "Pricing cards", "shop"], ["steps", "Numbered steps", "ai"],
  ["faq", "Questions", "clinic"], ["contact", "Contact form", "trade"],
  ["cta", "Call to action band", "shop"],
  ["footer", "Footer, columns", "trade"],
  ["footer-min", "Footer, minimal", "ai"],
];

const sectionOf = ([b, name, sample]: [string, string, string]):
  MarketingTemplateDef => ({ id: `section-${b}`, name, family: "section",
  about: `${name}, as a section to drop into a page.`, sample,
  blocks: [b], controls: [], shape: "page" });

export const MARKETING_TEMPLATES: MarketingTemplateDef[] = [
  ...PAGES.map((p) => page(p)),
  ...DASH.map((p) => page(p)).map((d) => ({ ...d, shape: "page" as const })),
  ...SCREENS.map((p) => ({ ...page(p), shape: "screen" as const })),
  { ...page(["design-sheet", "Design-system sheet", "design-system",
    "Colours, type, buttons, cards and a form on one sheet.", "clinic",
    ["system-sheet"]]) },
  ...SECTIONS.map(sectionOf),
];
