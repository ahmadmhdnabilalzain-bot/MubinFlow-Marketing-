import type { MarketingCopy } from "./types";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/page-templates-copy-trade.json";
const arIn = marketingArabicIn("page-templates-copy-trade", arGroup);

const FORM_EN = { name: "Your name", email: "Work email",
  message: "What do you need moved?", send: "Request a quote" };
const FORM_AR = { name: arIn("k001", "Your name"), email: arIn("k002",
  "Work email"),
  message: arIn("k003", "What do you need moved?"), send: arIn("k004",
    "Request a quote") };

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
  brand: arIn("k005", "Safar Freight"), city: arIn("k006", "Abu Dhabi"),
  nav: [arIn("k007", "Services"), arIn("k008", "Network"), arIn("k009",
    "Tracking"), arIn("k010", "Contact")],
  eyebrow: arIn("k011", "Freight across the Emirates"),
  title: arIn("k012", "Every pallet tracked from Jebel Ali to the door"),
  lead:
    arIn("k013",
      "Road, air and sea freight with one booking, live tracking and "
      + "customs paperwork handled for you."),
  cta: arIn("k014", "Get a quote"), cta2: arIn("k015", "Track a shipment"),
  proof: arIn("k016", "4,800 shipments moved last quarter"),
  features: [
    { title: arIn("k017", "Live tracking"), text:
      arIn("k018",
        "See every leg on one screen, with alerts before a delay happens.") },
    { title: arIn("k019", "Customs handled"), text:
      arIn("k020",
        "Documents checked and filed before the truck arrives.") },
    { title: arIn("k021", "Cold chain"), text:
      arIn("k022",
        "Temperature logged every five minutes, from dock to dock.") },
    { title: arIn("k023", "One invoice"), text:
      arIn("k024",
        "Freight, duties and storage billed together in dirhams.") }],
  stats: [{ value: "٤٬٨٠٠", label: arIn("k025", "shipments a quarter") },
    { value: "٩٨٫٢٪", label: arIn("k026", "on time") },
    { value: "٧", label: arIn("k027", "emirates covered") },
    { value: "٢٤/٧", label: arIn("k028", "control room") }],
  quotes: [
    { text:
      arIn("k029", "We stopped chasing updates. The tracking page does it."),
      name: arIn("k030", "Hessa M."), role: arIn("k031", "Operations lead") },
    { text: arIn("k032", "Customs used to cost us two days. Now it is hours."),
      name: arIn("k033", "Rashid T."), role: arIn("k034", "Procurement") }],
  faq: [
    { q: arIn("k035", "Which emirates do you serve?"), a:
      arIn("k036",
        "All seven, with daily routes between Dubai, Abu Dhabi and "
        + "Sharjah.") },
    { q: arIn("k037", "Can you store goods?"), a:
      arIn("k038",
        "Yes, in bonded and cold storage near Jebel Ali.") }],
  plans: [
    { name: arIn("k039", "Pay as you go"), price: arIn("k040", "AED 450"),
      note: arIn("k041", "per pallet"),
      points: [arIn("k042", "Door to door"), arIn("k043", "Tracking"),
        arIn("k044", "Proof of delivery")] },
    { name: arIn("k045", "Contract"), price: arIn("k046", "AED 380"),
      note: arIn("k047", "per pallet"),
      points: [arIn("k048", "Monthly volume"), arIn("k049", "Named manager"),
        arIn("k050", "Priority slots")] }],
  steps: [
    { title: arIn("k051", "Share the load"), text:
      arIn("k052", "Tell us what, where and when.") },
    { title: arIn("k053", "We book and clear"), text: arIn("k054",
      "Carrier, customs, slot.") },
    { title: arIn("k055", "Track to the door"), text: arIn("k056",
      "Live, until signed for.") }],
  rows: [{ name: arIn("k057", "Jebel Ali"), value: "١٬٢٤٠", delta: "+٦٪" },
    { name: arIn("k058", "Abu Dhabi"), value: "٩٨٠", delta: "+٤٪" },
    { name: arIn("k059", "Sharjah"), value: "٧٦٠", delta: "-٢٪" },
    { name: arIn("k060", "Al Ain"), value: "٣١٠", delta: "+٩٪" },
    { name: arIn("k061", "Fujairah"), value: "٢٠٥", delta: "+١٪" }],
  footer: [{ head: arIn("k062", "Services"), links: [arIn("k063", "Road"),
    arIn("k064", "Air"), arIn("k065", "Sea")] },
    { head: arIn("k066", "Company"), links: [arIn("k067", "About"), arIn("k068",
      "Careers"), arIn("k069", "Press")] },
    { head: arIn("k070", "Legal"), links: [arIn("k071", "Privacy"), arIn("k072",
      "Terms")] }],
  form: FORM_AR,
};
