import type { MarketingCopy } from "./types";
import { marketingArabicOr } from "@payroll/contract";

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
  brand: marketingArabicOr("page-templates-copy-ai.k001", "Rafeeq"), city:
    marketingArabicOr("page-templates-copy-ai.k002", "Dubai"),
  nav: [marketingArabicOr("page-templates-copy-ai.k003", "Product"),
    marketingArabicOr("page-templates-copy-ai.k004", "Agents"),
    marketingArabicOr("page-templates-copy-ai.k005", "Pricing"),
        marketingArabicOr("page-templates-copy-ai.k006", "Docs")],
  eyebrow:
    marketingArabicOr("page-templates-copy-ai.k007",
      "AI assistant for UAE teams"),
  title: "مساعد يجيب عملاءك بالعربية والإنجليزية",
  lead:
    marketingArabicOr("page-templates-copy-ai.k008",
      "Rafeeq reads your policies, answers on WhatsApp and web chat, and "
      + "hands over to a person when it should."),
  cta: marketingArabicOr("page-templates-copy-ai.k009", "Start free"), cta2:
    marketingArabicOr("page-templates-copy-ai.k010", "Watch a demo"),
  proof:
    marketingArabicOr("page-templates-copy-ai.k011",
      "Answers in under four seconds"),
  features: [
    { title:
      marketingArabicOr("page-templates-copy-ai.k012", "Grounded answers"),
      text:
      marketingArabicOr("page-templates-copy-ai.k013",
        "Replies cite your own documents, never guesses.") },
    { title: "العربية أولاً", text: "الفصحى والإنجليزية في "
      + "محادثة واحدة." },
    { title: marketingArabicOr("page-templates-copy-ai.k014", "Human handover"),
      text:
      marketingArabicOr("page-templates-copy-ai.k015",
        "Hard cases go to your team with the full thread.") },
    { title:
      marketingArabicOr("page-templates-copy-ai.k016", "Private by default"),
      text:
      marketingArabicOr("page-templates-copy-ai.k017",
        "Your data stays in the UAE region.") }],
  stats: [{ value: marketingArabicOr("page-templates-copy-ai.k018", "<4 s"),
    label:
    marketingArabicOr("page-templates-copy-ai.k019", "to first answer") },
    { value: "٨٢٪", label:
      marketingArabicOr("page-templates-copy-ai.k020",
        "resolved without a person") },
    { value: "٢", label:
      marketingArabicOr("page-templates-copy-ai.k021",
        "languages, one thread") },
    { value: marketingArabicOr("page-templates-copy-ai.k022", "UAE"), label:
      marketingArabicOr("page-templates-copy-ai.k023", "data region") }],
  quotes: [
    { text:
      marketingArabicOr("page-templates-copy-ai.k024",
        "Half our tickets now close before an agent opens them."),
      name: marketingArabicOr("page-templates-copy-ai.k025", "Sara L."), role:
        marketingArabicOr("page-templates-copy-ai.k026", "Head of support") },
    { text:
      marketingArabicOr("page-templates-copy-ai.k027",
        "It cites the policy page, so we trust the answer."),
      name: marketingArabicOr("page-templates-copy-ai.k028", "Khalid R."), role:
        marketingArabicOr("page-templates-copy-ai.k029", "Compliance") }],
  faq: [
    { q:
      marketingArabicOr("page-templates-copy-ai.k030", "Which channels work?"),
      a:
      marketingArabicOr("page-templates-copy-ai.k031",
        "WhatsApp Business, web chat and email.") },
    { q:
      marketingArabicOr("page-templates-copy-ai.k032", "Where is data stored?"),
      a:
      marketingArabicOr("page-templates-copy-ai.k033",
        "In a UAE region by default.") }],
  plans: [
    { name: marketingArabicOr("page-templates-copy-ai.k034", "Starter"), price:
      marketingArabicOr("page-templates-copy-ai.k035", "AED 0"),
      note:
      marketingArabicOr("page-templates-copy-ai.k036", "to begin"),
      points: [marketingArabicOr("page-templates-copy-ai.k037", "500 answers"),
        marketingArabicOr("page-templates-copy-ai.k038", "One channel"),
                marketingArabicOr("page-templates-copy-ai.k039",
                  "Email support")] },
    { name: marketingArabicOr("page-templates-copy-ai.k040", "Team"), price:
      marketingArabicOr("page-templates-copy-ai.k041", "AED 1,400"),
      note:
      marketingArabicOr("page-templates-copy-ai.k042", "per month"),
      points: [
        marketingArabicOr("page-templates-copy-ai.k043", "10,000 answers"),
                marketingArabicOr("page-templates-copy-ai.k044",
                  "All channels"),
                marketingArabicOr("page-templates-copy-ai.k045",
                  "Handover inbox")] },
    { name: marketingArabicOr("page-templates-copy-ai.k046", "Scale"), price:
      marketingArabicOr("page-templates-copy-ai.k047", "Talk to us"),
      note:
      marketingArabicOr("page-templates-copy-ai.k048", "custom"),
      points: [
        marketingArabicOr("page-templates-copy-ai.k049", "Volume pricing"),
                marketingArabicOr("page-templates-copy-ai.k050",
                  "Named manager"),
                marketingArabicOr("page-templates-copy-ai.k051",
                  "Review sessions")] }],
  steps: [
    { title:
      marketingArabicOr("page-templates-copy-ai.k052", "Add your documents"),
      text:
      marketingArabicOr("page-templates-copy-ai.k053",
        "Upload or link policies.") },
    { title:
      marketingArabicOr("page-templates-copy-ai.k054", "Connect a channel"),
      text:
      marketingArabicOr("page-templates-copy-ai.k055",
        "WhatsApp or web chat.") },
    { title:
      marketingArabicOr("page-templates-copy-ai.k056", "Review and go live"),
      text:
      marketingArabicOr("page-templates-copy-ai.k057",
        "Test, then switch on.") }],
  rows: [{ name: marketingArabicOr("page-templates-copy-ai.k058", "Resolved"),
    value: "٨٬٢١٤", delta: "+١١٪" },
    { name: marketingArabicOr("page-templates-copy-ai.k059", "Handed over"),
      value: "١٬٦٩٠", delta: "-٤٪" },
    { name: "محادثات عربية", value: "٥٬١٠٢", delta: "+١٧٪" },
    { name: "محادثات إنجليزية", value: "٤٬٨٠٢", delta: "+٦٪" }],
  footer: [{ head: marketingArabicOr("page-templates-copy-ai.k060", "Product"),
    links: [
    marketingArabicOr("page-templates-copy-ai.k061", "Agents"),
        marketingArabicOr("page-templates-copy-ai.k062", "Channels"),
        marketingArabicOr("page-templates-copy-ai.k063", "Pricing")] },
    { head: marketingArabicOr("page-templates-copy-ai.k064", "Company"),
      links: [
      marketingArabicOr("page-templates-copy-ai.k065", "About"),
            marketingArabicOr("page-templates-copy-ai.k066", "Security"),
            marketingArabicOr("page-templates-copy-ai.k067", "Contact")] },
    { head: marketingArabicOr("page-templates-copy-ai.k068", "Legal"), links: [
      marketingArabicOr("page-templates-copy-ai.k069", "Privacy"),
            marketingArabicOr("page-templates-copy-ai.k070", "Terms")] }],
  form: { name: marketingArabicOr("page-templates-copy-ai.k071", "Your name"),
    email:
    marketingArabicOr("page-templates-copy-ai.k072", "Work email"),
    message:
      marketingArabicOr("page-templates-copy-ai.k073",
        "What would you like it to answer?"),
      send:
      marketingArabicOr("page-templates-copy-ai.k074", "Request a demo") },
};
