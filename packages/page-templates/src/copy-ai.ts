import type { MarketingCopy } from "./types";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/page-templates-copy-ai.json";
const arIn = marketingArabicIn("page-templates-copy-ai", arGroup);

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
  brand: arIn("k001", "Rafeeq"), city: arIn("k002", "Dubai"),
  nav: [arIn("k003", "Product"), arIn("k004", "Agents"), arIn("k005",
    "Pricing"), arIn("k006", "Docs")],
  eyebrow: arIn("k007", "AI assistant for UAE teams"),
  title: "مساعد يجيب عملاءك بالعربية والإنجليزية",
  lead:
    arIn("k008",
      "Rafeeq reads your policies, answers on WhatsApp and web chat, and "
      + "hands over to a person when it should."),
  cta: arIn("k009", "Start free"), cta2: arIn("k010", "Watch a demo"),
  proof: arIn("k011", "Answers in under four seconds"),
  features: [
    { title: arIn("k012", "Grounded answers"), text:
      arIn("k013",
        "Replies cite your own documents, never guesses.") },
    { title: "العربية أولاً", text: "الفصحى والإنجليزية في "
      + "محادثة واحدة." },
    { title: arIn("k014", "Human handover"), text:
      arIn("k015",
        "Hard cases go to your team with the full thread.") },
    { title: arIn("k016", "Private by default"), text:
      arIn("k017",
        "Your data stays in the UAE region.") }],
  stats: [{ value: arIn("k018", "<4 s"), label: arIn("k019",
    "to first answer") },
    { value: "٨٢٪", label: arIn("k020", "resolved without a person") },
    { value: "٢", label: arIn("k021", "languages, one thread") },
    { value: arIn("k022", "UAE"), label: arIn("k023", "data region") }],
  quotes: [
    { text:
      arIn("k024", "Half our tickets now close before an agent opens them."),
      name: arIn("k025", "Sara L."), role: arIn("k026", "Head of support") },
    { text: arIn("k027", "It cites the policy page, so we trust the answer."),
      name: arIn("k028", "Khalid R."), role: arIn("k029", "Compliance") }],
  faq: [
    { q: arIn("k030", "Which channels work?"), a:
      arIn("k031",
        "WhatsApp Business, web chat and email.") },
    { q: arIn("k032", "Where is data stored?"), a:
      arIn("k033", "In a UAE region by default.") }],
  plans: [
    { name: arIn("k034", "Starter"), price: arIn("k035", "AED 0"),
      note: arIn("k036", "to begin"),
      points: [arIn("k037", "500 answers"), arIn("k038", "One channel"),
        arIn("k039", "Email support")] },
    { name: arIn("k040", "Team"), price: arIn("k041", "AED 1,400"),
      note: arIn("k042", "per month"),
      points: [arIn("k043", "10,000 answers"), arIn("k044", "All channels"),
        arIn("k045", "Handover inbox")] },
    { name: arIn("k046", "Scale"), price: arIn("k047", "Talk to us"),
      note: arIn("k048", "custom"),
      points: [arIn("k049", "Volume pricing"), arIn("k050", "Named manager"),
        arIn("k051", "Review sessions")] }],
  steps: [
    { title: arIn("k052", "Add your documents"), text: arIn("k053",
      "Upload or link policies.") },
    { title: arIn("k054", "Connect a channel"), text: arIn("k055",
      "WhatsApp or web chat.") },
    { title: arIn("k056", "Review and go live"), text: arIn("k057",
      "Test, then switch on.") }],
  rows: [{ name: arIn("k058", "Resolved"), value: "٨٬٢١٤", delta: "+١١٪" },
    { name: arIn("k059", "Handed over"), value: "١٬٦٩٠", delta: "-٤٪" },
    { name: "محادثات عربية", value: "٥٬١٠٢", delta: "+١٧٪" },
    { name: "محادثات إنجليزية", value: "٤٬٨٠٢", delta: "+٦٪" }],
  footer: [{ head: arIn("k060", "Product"), links: [arIn("k061", "Agents"),
    arIn("k062", "Channels"),
    arIn("k063", "Pricing")] },
    { head: arIn("k064", "Company"), links: [arIn("k065", "About"), arIn("k066",
      "Security"), arIn("k067", "Contact")] },
    { head: arIn("k068", "Legal"), links: [arIn("k069", "Privacy"), arIn("k070",
      "Terms")] }],
  form: { name: arIn("k071", "Your name"), email: arIn("k072", "Work email"),
    message: arIn("k073", "What would you like it to answer?"), send:
      arIn("k074", "Request a demo") },
};
