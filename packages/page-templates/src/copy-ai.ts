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
  title:
    arIn("k008", "An assistant that answers customers in Arabic and English"),
  lead:
    arIn("k009",
      "Rafeeq reads your policies, answers on WhatsApp and web chat, and "
      + "hands over to a person when it should."),
  cta: arIn("k010", "Start free"), cta2: arIn("k011", "Watch a demo"),
  proof: arIn("k012", "Answers in under four seconds"),
  features: [
    { title: arIn("k013", "Grounded answers"), text:
      arIn("k014",
        "Replies cite your own documents, never guesses.") },
    { title: arIn("k015", "Arabic first"), text:
      arIn("k016",
        "Modern Standard Arabic and English in one conversation.") },
    { title: arIn("k017", "Human handover"), text:
      arIn("k018",
        "Hard cases go to your team with the full thread.") },
    { title: arIn("k019", "Private by default"), text:
      arIn("k020",
        "Your data stays in the UAE region.") }],
  stats: [{ value: arIn("k021", "<4 s"), label: arIn("k022",
    "to first answer") },
    { value: "٨٢٪", label: arIn("k023", "resolved without a person") },
    { value: "٢", label: arIn("k024", "languages, one thread") },
    { value: arIn("k025", "UAE"), label: arIn("k026", "data region") }],
  quotes: [
    { text:
      arIn("k027", "Half our tickets now close before an agent opens them."),
      name: arIn("k028", "Sara L."), role: arIn("k029", "Head of support") },
    { text: arIn("k030", "It cites the policy page, so we trust the answer."),
      name: arIn("k031", "Khalid R."), role: arIn("k032", "Compliance") }],
  faq: [
    { q: arIn("k033", "Which channels work?"), a:
      arIn("k034",
        "WhatsApp Business, web chat and email.") },
    { q: arIn("k035", "Where is data stored?"), a:
      arIn("k036", "In a UAE region by default.") }],
  plans: [
    { name: arIn("k037", "Starter"), price: arIn("k038", "AED 0"),
      note: arIn("k039", "to begin"),
      points: [arIn("k040", "500 answers"), arIn("k041", "One channel"),
        arIn("k042", "Email support")] },
    { name: arIn("k043", "Team"), price: arIn("k044", "AED 1,400"),
      note: arIn("k045", "per month"),
      points: [arIn("k046", "10,000 answers"), arIn("k047", "All channels"),
        arIn("k048", "Handover inbox")] },
    { name: arIn("k049", "Scale"), price: arIn("k050", "Talk to us"),
      note: arIn("k051", "custom"),
      points: [arIn("k052", "Volume pricing"), arIn("k053", "Named manager"),
        arIn("k054", "Review sessions")] }],
  steps: [
    { title: arIn("k055", "Add your documents"), text: arIn("k056",
      "Upload or link policies.") },
    { title: arIn("k057", "Connect a channel"), text: arIn("k058",
      "WhatsApp or web chat.") },
    { title: arIn("k059", "Review and go live"), text: arIn("k060",
      "Test, then switch on.") }],
  rows: [{ name: arIn("k061", "Resolved"), value: "٨٬٢١٤", delta: "+١١٪" },
    { name: arIn("k062", "Handed over"), value: "١٬٦٩٠", delta: "-٤٪" },
    { name: arIn("k063", "Arabic chats"), value: "٥٬١٠٢", delta: "+١٧٪" },
    { name: arIn("k064", "English chats"), value: "٤٬٨٠٢", delta: "+٦٪" }],
  footer: [{ head: arIn("k065", "Product"), links: [arIn("k066", "Agents"),
    arIn("k067", "Channels"),
    arIn("k068", "Pricing")] },
    { head: arIn("k069", "Company"), links: [arIn("k070", "About"), arIn("k071",
      "Security"), arIn("k072", "Contact")] },
    { head: arIn("k073", "Legal"), links: [arIn("k074", "Privacy"), arIn("k075",
      "Terms")] }],
  form: { name: arIn("k076", "Your name"), email: arIn("k077", "Work email"),
    message: arIn("k078", "What would you like it to answer?"), send:
      arIn("k079", "Request a demo") },
};
