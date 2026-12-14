import { enServices } from "./en-services.mjs";
import { enPages } from "./en-pages.mjs";
import { enLegal } from "./en-legal.mjs";

export const en = {
  lang: "en", dir: "ltr", name: "MubinFlow - Marketing",
  sector: "Marketing", langName: "English", otherName: "العربية",
  skip: "Skip to the content", menu: "Menu",
  nav: { services: "Services", how: "How it works", about: "About",
    contact: "Contact" },
  signin: "Sign in", start: "Start", vat: "+5% VAT",
  family: { label: "Part of the MubinFlow family",
    all: "All MubinFlow products", live: "Live", soon: "Coming soon",
    items: [
      { n: "MubinFlow - Insurance Broker", live: true },
      { n: "MubinFlow - Projects" }, { n: "MubinFlow - Legal" },
      { n: "MubinFlow - Event Management" },
      { n: "MubinFlow - F&B" } ] },
  foot: { tag: "An AI marketing agency for UAE businesses.",
    pages: "Pages", legal: "Legal", account: "Your account",
    terms: "Terms", privacy: "Privacy",
    note: "Prices are in UAE dirhams (AED), before VAT. 5% VAT is "
      + "added. For businesses in the UAE only." },
  hero: {
    kicker: "AI marketing for UAE businesses",
    h1: "The agents do the work. You press approve.",
    lead: "31 specialist agents plan, make and run your marketing. "
      + "You connect your accounts once and see every piece before it "
      + "goes anywhere.",
    start: "Start now", prices: "See the prices",
    note: "Pay a month at a time. Prices are before VAT (+5% VAT).",
    eg: "Example of what arrives for your approval",
    cards: [
      { k: "Paid ads", t: "Next week's audience", p: "A tighter "
        + "audience for the new offer." },
      { k: "Search", t: "Page titles rewritten", p: "Clearer titles "
        + "so customers and AI answers find you." },
      { k: "Instagram", t: "Ramadan offer, ready to post",
        p: "Written, designed and checked for your brand." } ],
    wait: "Waiting for you",
    ok: "Approve", ask: "Ask for a change", done: "Approved" },
  steps: { kicker: "Your part", h2: "Three steps, and one is yours.",
    items: [
      { h: "Connect once", p: "One Connect button per account. You "
        + "press yes on the platform's own screen. You are never asked "
        + "to add partners or change settings." },
      { h: "The agents do the work", p: "Strategy, writing, design, "
        + "film, ads and search are made by specialist agents, each "
        + "with a senior knowledge pack." },
      { h: "You approve", p: "You see a preview before anything "
        + "goes out. Approve it, or ask for a change.", you: true } ],
    more: "How it works" },
  svc: { kicker: "What we do", h2: "Services, with the price on the row.",
    all: "All services and details" },
  team: { kicker: "The team", h2: "31 agents, each with a job.",
    p: "A few of them, by role:",
    roles: ["Marketing strategist", "Account manager", "Copywriter",
      "Arabic editor", "Gulf reader", "Creative director",
      "Graphic designer", "Film producer", "SEO specialist",
      "Paid ads specialist", "Community manager", "Quality reviewer"],
    about: "About the agency" },
  not: { kicker: "Said plainly", h2: "What we do not do.",
    items: ["We do not run email marketing.",
      "We do not run WhatsApp marketing.",
      "Ad spend is yours. It is paid to the platform, not to us.",
      "We work for businesses in the UAE only.",
      "We do not promise results. We show you your own figures."] },
  close: { h2: "31 specialists. Your final say.",
    p: "Start in a few minutes. No call needed." },
  ...enServices, ...enPages, ...enLegal,
};
