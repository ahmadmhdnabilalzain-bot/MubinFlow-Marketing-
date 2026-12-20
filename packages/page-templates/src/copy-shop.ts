import type { MarketingCopy } from "./types";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/page-templates-copy-shop.json";
const arIn = marketingArabicIn("page-templates-copy-shop", arGroup);

export const SHOP_EN: MarketingCopy = {
  brand: "Dar Oud", city: "Sharjah",
  nav: ["Oud", "Bakhoor", "Gifts", "Stores"],
  eyebrow: "Fragrance house, Sharjah",
  title: "Oud blended slowly, delivered the same day",
  lead: "Small-batch oud and bakhoor, gift wrapped and delivered "
    + "across the UAE by tomorrow evening.",
  cta: "Shop the collection", cta2: "Gift finder",
  proof: "Free delivery over AED 250",
  features: [
    { title: "Same-day Dubai", text: "Order before noon, at your door "
      + "by evening." },
    { title: "Gift wrapped", text: "Hand-tied boxes with a card in "
      + "Arabic or English." },
    { title: "Pay your way", text: "Cards, Apple Pay or cash on "
      + "delivery." },
    { title: "Easy returns", text: "Seven days, unopened, no "
      + "questions." }],
  stats: [{ value: "36", label: "blends" },
    { value: "AED 250", label: "free delivery from" },
    { value: "7 days", label: "returns" },
    { value: "4.8", label: "average rating" }],
  quotes: [
    { text: "The wrapping alone made it a proper gift.",
      name: "Noura H.", role: "Verified buyer" },
    { text: "Arrived the same evening. The scent lasts for days.",
      name: "Yousef B.", role: "Verified buyer" }],
  faq: [
    { q: "Do you ship outside the UAE?", a: "Not yet. We deliver "
      + "across the seven emirates." },
    { q: "Can I send a gift directly?", a: "Yes. Add a name, an "
      + "address and a card message at checkout." }],
  plans: [
    { name: "Oud chips", price: "AED 180", note: "50 g",
      points: ["Cambodian oud", "Gift box", "Free delivery"] },
    { name: "Bakhoor set", price: "AED 240", note: "three blends",
      points: ["Burner included", "Gift wrapped", "Free delivery"] },
    { name: "Majlis box", price: "AED 520", note: "the full set",
      points: ["Oud, bakhoor, burner", "Brass tray", "Free delivery"] }],
  steps: [
    { title: "Choose a blend", text: "Browse by mood or occasion." },
    { title: "Pay securely", text: "Card, wallet or on delivery." },
    { title: "Receive by evening", text: "Tracked to your door." }],
  rows: [{ name: "Oud chips", value: "412", delta: "+14%" },
    { name: "Bakhoor", value: "368", delta: "+9%" },
    { name: "Gift boxes", value: "255", delta: "+21%" },
    { name: "Burners", value: "140", delta: "-3%" },
    { name: "Perfume oils", value: "98", delta: "+6%" }],
  footer: [{ head: "Shop", links: ["Oud", "Bakhoor", "Gifts"] },
    { head: "Help", links: ["Delivery", "Returns", "Contact"] },
    { head: "Legal", links: ["Privacy", "Terms"] }],
  form: { name: "Your name", email: "Email", message: "Your message",
    send: "Send" },
};

export const SHOP_AR: MarketingCopy = {
  brand: arIn("k001", "Dar Oud"), city: arIn("k002", "Sharjah"),
  nav: [arIn("k003", "Oud"), arIn("k004", "Bakhoor"), arIn("k005", "Gifts"),
    arIn("k006", "Stores")],
  eyebrow: arIn("k007", "Fragrance house, Sharjah"),
  title: arIn("k008", "Oud blended slowly, delivered the same day"),
  lead:
    arIn("k009",
      "Small-batch oud and bakhoor, gift wrapped and delivered across "
      + "the UAE by tomorrow evening."),
  cta: arIn("k010", "Shop the collection"), cta2: arIn("k011", "Gift finder"),
  proof: arIn("k012", "Free delivery over AED 250"),
  features: [
    { title: arIn("k013", "Same-day Dubai"), text:
      arIn("k014",
        "Order before noon, at your door by evening.") },
    { title: arIn("k015", "Gift wrapped"), text: "علب مربوطة يدوياً مع بطاقة "
      + "بالعربية أو الإنجليزية." },
    { title: arIn("k016", "Pay your way"), text:
      arIn("k017",
        "Cards, Apple Pay or cash on delivery.") },
    { title: arIn("k018", "Easy returns"), text:
      arIn("k019",
        "Seven days, unopened, no questions.") }],
  stats: [{ value: "٣٦", label: arIn("k020", "blends") },
    { value: arIn("k021", "AED 250"), label: arIn("k022",
      "free delivery from") },
    { value: arIn("k023", "7 days"), label: arIn("k024", "returns") },
    { value: "٤٫٨", label: arIn("k025", "average rating") }],
  quotes: [
    { text: arIn("k026", "The wrapping alone made it a proper gift."),
      name: arIn("k027", "Noura H."), role: arIn("k028", "Verified buyer") },
    { text: arIn("k029", "Arrived the same evening. The scent lasts for days."),
      name: arIn("k030", "Yousef B."), role: arIn("k031", "Verified buyer") }],
  faq: [
    { q: arIn("k032", "Do you ship outside the UAE?"), a:
      arIn("k033",
        "Not yet. We deliver across the seven emirates.") },
    { q: arIn("k034", "Can I send a gift directly?"), a:
      arIn("k035",
        "Yes. Add a name, an address and a card message at checkout.") }],
  plans: [
    { name: arIn("k036", "Oud chips"), price: arIn("k037", "AED 180"),
      note: arIn("k038", "50 g"),
      points: [arIn("k039", "Cambodian oud"), arIn("k040", "Gift box"),
        arIn("k041", "Free delivery")] },
    { name: arIn("k042", "Bakhoor set"), price: arIn("k043", "AED 240"),
      note: arIn("k044", "three blends"),
      points: [arIn("k045", "Burner included"), arIn("k046", "Gift wrapped"),
        arIn("k047", "Free delivery")] },
    { name: arIn("k048", "Majlis box"), price: arIn("k049", "AED 520"),
      note: arIn("k050", "the full set"),
      points: [arIn("k051", "Oud, bakhoor, burner"), arIn("k052", "Brass tray"),
        arIn("k053", "Free delivery")] }],
  steps: [
    { title: arIn("k054", "Choose a blend"), text: arIn("k055",
      "Browse by mood or occasion.") },
    { title: arIn("k056", "Pay securely"), text: arIn("k057",
      "Card, wallet or on delivery.") },
    { title: arIn("k058", "Receive by evening"), text: arIn("k059",
      "Tracked to your door.") }],
  rows: [{ name: arIn("k060", "Oud chips"), value: "٤١٢", delta: "+١٤٪" },
    { name: arIn("k061", "Bakhoor"), value: "٣٦٨", delta: "+٩٪" },
    { name: arIn("k062", "Gift boxes"), value: "٢٥٥", delta: "+٢١٪" },
    { name: arIn("k063", "Burners"), value: "١٤٠", delta: "-٣٪" },
    { name: arIn("k064", "Perfume oils"), value: "٩٨", delta: "+٦٪" }],
  footer: [{ head: arIn("k065", "Shop"), links: [arIn("k066", "Oud"),
    arIn("k067", "Bakhoor"), arIn("k068", "Gifts")] },
    { head: arIn("k069", "Help"), links: [arIn("k070", "Delivery"), arIn("k071",
      "Returns"), arIn("k072", "Contact")] },
    { head: arIn("k073", "Legal"), links: [arIn("k074", "Privacy"), arIn("k075",
      "Terms")] }],
  form: { name: arIn("k076", "Your name"), email: arIn("k077", "Email"),
    message: arIn("k078", "Your message"), send: arIn("k079", "Send") },
};
