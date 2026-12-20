import type { MarketingCopy } from "./types";
import { marketingArabicOr } from "@payroll/contract";

const FORM_EN = { name: "Your name", email: "Work email",
  message: "What do you need moved?", send: "Request a quote" };
const FORM_AR = { name:
  marketingArabicOr("page-templates-copy-trade.k001", "Your name"),
  email:
  marketingArabicOr("page-templates-copy-trade.k002", "Work email"),
  message:
    marketingArabicOr("page-templates-copy-trade.k003",
      "What do you need moved?"),
    send:
    marketingArabicOr("page-templates-copy-trade.k004", "Request a quote") };

export const TRADE_EN: MarketingCopy = {
  brand: "Safar Freight", city: "Abu Dhabi",
  nav: ["Services", "Network", "Tracking", "Contact"],
  eyebrow: "Freight across the Emirates",
  title: "Every pallet tracked from Jebel Ali to the door",
  lead: "Road, air and sea freight with one booking, live tracking "
    + "and customs paperwork handled for you.",
  cta: "Get a quote", cta2: "Track a shipment",
  proof: "4,800 shipments moved last quarter",
  features: [
    { title: "Live tracking", text: "See every leg on one screen, "
      + "with alerts before a delay happens." },
    { title: "Customs handled", text: "Documents checked and filed "
      + "before the truck arrives." },
    { title: "Cold chain", text: "Temperature logged every five "
      + "minutes, from dock to dock." },
    { title: "One invoice", text: "Freight, duties and storage "
      + "billed together in dirhams." }],
  stats: [{ value: "4,800", label: "shipments a quarter" },
    { value: "98.2%", label: "on time" },
    { value: "7", label: "emirates covered" },
    { value: "24/7", label: "control room" }],
  quotes: [
    { text: "We stopped chasing updates. The tracking page does it.",
      name: "Hessa M.", role: "Operations lead" },
    { text: "Customs used to cost us two days. Now it is hours.",
      name: "Rashid T.", role: "Procurement" }],
  faq: [
    { q: "Which emirates do you serve?", a: "All seven, with daily "
      + "routes between Dubai, Abu Dhabi and Sharjah." },
    { q: "Can you store goods?", a: "Yes, in bonded and cold "
      + "storage near Jebel Ali." }],
  plans: [
    { name: "Pay as you go", price: "AED 450", note: "per pallet",
      points: ["Door to door", "Tracking", "Proof of delivery"] },
    { name: "Contract", price: "AED 380", note: "per pallet",
      points: ["Monthly volume", "Named manager", "Priority slots"] }],
  steps: [
    { title: "Share the load", text: "Tell us what, where and when." },
    { title: "We book and clear", text: "Carrier, customs, slot." },
    { title: "Track to the door", text: "Live, until signed for." }],
  rows: [{ name: "Jebel Ali", value: "1,240", delta: "+6%" },
    { name: "Abu Dhabi", value: "980", delta: "+4%" },
    { name: "Sharjah", value: "760", delta: "-2%" },
    { name: "Al Ain", value: "310", delta: "+9%" },
    { name: "Fujairah", value: "205", delta: "+1%" }],
  footer: [{ head: "Services", links: ["Road", "Air", "Sea"] },
    { head: "Company", links: ["About", "Careers", "Press"] },
    { head: "Legal", links: ["Privacy", "Terms"] }],
  form: FORM_EN,
};

export const TRADE_AR: MarketingCopy = {
  brand: marketingArabicOr("page-templates-copy-trade.k005", "Safar Freight"),
    city:
    marketingArabicOr("page-templates-copy-trade.k006", "Abu Dhabi"),
  nav: [marketingArabicOr("page-templates-copy-trade.k007", "Services"),
    marketingArabicOr("page-templates-copy-trade.k008", "Network"),
        marketingArabicOr("page-templates-copy-trade.k009", "Tracking"),
        marketingArabicOr("page-templates-copy-trade.k010", "Contact")],
  eyebrow:
    marketingArabicOr("page-templates-copy-trade.k011",
      "Freight across the Emirates"),
  title:
    marketingArabicOr("page-templates-copy-trade.k012",
      "Every pallet tracked from Jebel Ali to the door"),
  lead:
    marketingArabicOr("page-templates-copy-trade.k013",
      "Road, air and sea freight with one booking, live tracking and "
      + "customs paperwork handled for you."),
  cta: marketingArabicOr("page-templates-copy-trade.k014", "Get a quote"), cta2:
    marketingArabicOr("page-templates-copy-trade.k015", "Track a shipment"),
  proof:
    marketingArabicOr("page-templates-copy-trade.k016",
      "4,800 shipments moved last quarter"),
  features: [
    { title:
      marketingArabicOr("page-templates-copy-trade.k017", "Live tracking"),
      text:
      marketingArabicOr("page-templates-copy-trade.k018",
        "See every leg on one screen, with alerts before a delay happens.") },
    { title:
      marketingArabicOr("page-templates-copy-trade.k019", "Customs handled"),
      text:
      marketingArabicOr("page-templates-copy-trade.k020",
        "Documents checked and filed before the truck arrives.") },
    { title: marketingArabicOr("page-templates-copy-trade.k021", "Cold chain"),
      text:
      marketingArabicOr("page-templates-copy-trade.k022",
        "Temperature logged every five minutes, from dock to dock.") },
    { title: marketingArabicOr("page-templates-copy-trade.k023", "One invoice"),
      text:
      marketingArabicOr("page-templates-copy-trade.k024",
        "Freight, duties and storage billed together in dirhams.") }],
  stats: [{ value: "٤٬٨٠٠", label:
    marketingArabicOr("page-templates-copy-trade.k025",
      "shipments a quarter") },
    { value: "٩٨٫٢٪", label:
      marketingArabicOr("page-templates-copy-trade.k026", "on time") },
    { value: "٧", label:
      marketingArabicOr("page-templates-copy-trade.k027", "emirates covered") },
    { value: "٢٤/٧", label:
      marketingArabicOr("page-templates-copy-trade.k028", "control room") }],
  quotes: [
    { text:
      marketingArabicOr("page-templates-copy-trade.k029",
        "We stopped chasing updates. The tracking page does it."),
      name: marketingArabicOr("page-templates-copy-trade.k030", "Hessa M."),
        role:
        marketingArabicOr("page-templates-copy-trade.k031",
          "Operations lead") },
    { text:
      marketingArabicOr("page-templates-copy-trade.k032",
        "Customs used to cost us two days. Now it is hours."),
      name: marketingArabicOr("page-templates-copy-trade.k033", "Rashid T."),
        role:
        marketingArabicOr("page-templates-copy-trade.k034", "Procurement") }],
  faq: [
    { q:
      marketingArabicOr("page-templates-copy-trade.k035",
        "Which emirates do you serve?"),
      a:
      marketingArabicOr("page-templates-copy-trade.k036",
        "All seven, with daily routes between Dubai, Abu Dhabi and "
        + "Sharjah.") },
    { q:
      marketingArabicOr("page-templates-copy-trade.k037",
        "Can you store goods?"),
      a:
      marketingArabicOr("page-templates-copy-trade.k038",
        "Yes, in bonded and cold storage near Jebel Ali.") }],
  plans: [
    { name:
      marketingArabicOr("page-templates-copy-trade.k039", "Pay as you go"),
      price:
      marketingArabicOr("page-templates-copy-trade.k040", "AED 450"),
      note:
      marketingArabicOr("page-templates-copy-trade.k041", "per pallet"),
      points: [
        marketingArabicOr("page-templates-copy-trade.k042", "Door to door"),
                marketingArabicOr("page-templates-copy-trade.k043", "Tracking"),
                marketingArabicOr("page-templates-copy-trade.k044",
          "Proof of delivery")] },
    { name: marketingArabicOr("page-templates-copy-trade.k045", "Contract"),
      price:
      marketingArabicOr("page-templates-copy-trade.k046", "AED 380"),
      note:
      marketingArabicOr("page-templates-copy-trade.k047", "per pallet"),
      points: [
        marketingArabicOr("page-templates-copy-trade.k048", "Monthly volume"),
                marketingArabicOr("page-templates-copy-trade.k049",
                  "Named manager"),
                marketingArabicOr("page-templates-copy-trade.k050",
          "Priority slots")] }],
  steps: [
    { title:
      marketingArabicOr("page-templates-copy-trade.k051", "Share the load"),
      text:
      marketingArabicOr("page-templates-copy-trade.k052",
        "Tell us what, where and when.") },
    { title:
      marketingArabicOr("page-templates-copy-trade.k053", "We book and clear"),
      text:
      marketingArabicOr("page-templates-copy-trade.k054",
        "Carrier, customs, slot.") },
    { title:
      marketingArabicOr("page-templates-copy-trade.k055", "Track to the door"),
      text:
      marketingArabicOr("page-templates-copy-trade.k056",
        "Live, until signed for.") }],
  rows: [{ name:
    marketingArabicOr("page-templates-copy-trade.k057", "Jebel Ali"),
    value: "١٬٢٤٠", delta: "+٦٪" },
    { name: marketingArabicOr("page-templates-copy-trade.k058", "Abu Dhabi"),
      value: "٩٨٠", delta: "+٤٪" },
    { name: marketingArabicOr("page-templates-copy-trade.k059", "Sharjah"),
      value: "٧٦٠", delta: "-٢٪" },
    { name: marketingArabicOr("page-templates-copy-trade.k060", "Al Ain"),
      value: "٣١٠", delta: "+٩٪" },
    { name: marketingArabicOr("page-templates-copy-trade.k061", "Fujairah"),
      value: "٢٠٥", delta: "+١٪" }],
  footer: [{ head:
    marketingArabicOr("page-templates-copy-trade.k062", "Services"),
    links: [
    marketingArabicOr("page-templates-copy-trade.k063", "Road"),
        marketingArabicOr("page-templates-copy-trade.k064", "Air"),
        marketingArabicOr("page-templates-copy-trade.k065", "Sea")] },
    { head: marketingArabicOr("page-templates-copy-trade.k066", "Company"),
      links: [
      marketingArabicOr("page-templates-copy-trade.k067", "About"),
            marketingArabicOr("page-templates-copy-trade.k068", "Careers"),
            marketingArabicOr("page-templates-copy-trade.k069", "Press")] },
    { head: marketingArabicOr("page-templates-copy-trade.k070", "Legal"),
      links: [
      marketingArabicOr("page-templates-copy-trade.k071", "Privacy"),
            marketingArabicOr("page-templates-copy-trade.k072", "Terms")] }],
  form: FORM_AR,
};
