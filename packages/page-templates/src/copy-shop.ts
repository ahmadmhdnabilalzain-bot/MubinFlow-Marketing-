import type { MarketingCopy } from "./types";
import { marketingArabicOr } from "@payroll/contract";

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
  brand: marketingArabicOr("page-templates-copy-shop.k001", "Dar Oud"), city:
    marketingArabicOr("page-templates-copy-shop.k002", "Sharjah"),
  nav: [marketingArabicOr("page-templates-copy-shop.k003", "Oud"),
    marketingArabicOr("page-templates-copy-shop.k004", "Bakhoor"),
    marketingArabicOr("page-templates-copy-shop.k005", "Gifts"),
        marketingArabicOr("page-templates-copy-shop.k006", "Stores")],
  eyebrow:
    marketingArabicOr("page-templates-copy-shop.k007",
      "Fragrance house, Sharjah"),
  title:
    marketingArabicOr("page-templates-copy-shop.k008",
      "Oud blended slowly, delivered the same day"),
  lead:
    marketingArabicOr("page-templates-copy-shop.k009",
      "Small-batch oud and bakhoor, gift wrapped and delivered across "
      + "the UAE by tomorrow evening."),
  cta:
    marketingArabicOr("page-templates-copy-shop.k010", "Shop the collection"),
    cta2:
    marketingArabicOr("page-templates-copy-shop.k011", "Gift finder"),
  proof:
    marketingArabicOr("page-templates-copy-shop.k012",
      "Free delivery over AED 250"),
  features: [
    { title:
      marketingArabicOr("page-templates-copy-shop.k013", "Same-day Dubai"),
      text:
      marketingArabicOr("page-templates-copy-shop.k014",
        "Order before noon, at your door by evening.") },
    { title: marketingArabicOr("page-templates-copy-shop.k015", "Gift wrapped"),
      text: "علب مربوطة يدوياً مع بطاقة "
      + "بالعربية أو الإنجليزية." },
    { title: marketingArabicOr("page-templates-copy-shop.k016", "Pay your way"),
      text:
      marketingArabicOr("page-templates-copy-shop.k017",
        "Cards, Apple Pay or cash on delivery.") },
    { title: marketingArabicOr("page-templates-copy-shop.k018", "Easy returns"),
      text:
      marketingArabicOr("page-templates-copy-shop.k019",
        "Seven days, unopened, no questions.") }],
  stats: [{ value: "٣٦", label:
    marketingArabicOr("page-templates-copy-shop.k020", "blends") },
    { value: marketingArabicOr("page-templates-copy-shop.k021", "AED 250"),
      label:
      marketingArabicOr("page-templates-copy-shop.k022",
        "free delivery from") },
    { value: marketingArabicOr("page-templates-copy-shop.k023", "7 days"),
      label:
      marketingArabicOr("page-templates-copy-shop.k024", "returns") },
    { value: "٤٫٨", label:
      marketingArabicOr("page-templates-copy-shop.k025", "average rating") }],
  quotes: [
    { text:
      marketingArabicOr("page-templates-copy-shop.k026",
        "The wrapping alone made it a proper gift."),
      name: marketingArabicOr("page-templates-copy-shop.k027", "Noura H."),
        role:
        marketingArabicOr("page-templates-copy-shop.k028", "Verified buyer") },
    { text:
      marketingArabicOr("page-templates-copy-shop.k029",
        "Arrived the same evening. The scent lasts for days."),
      name: marketingArabicOr("page-templates-copy-shop.k030", "Yousef B."),
        role:
        marketingArabicOr("page-templates-copy-shop.k031", "Verified buyer") }],
  faq: [
    { q:
      marketingArabicOr("page-templates-copy-shop.k032",
        "Do you ship outside the UAE?"),
      a:
      marketingArabicOr("page-templates-copy-shop.k033",
        "Not yet. We deliver across the seven emirates.") },
    { q:
      marketingArabicOr("page-templates-copy-shop.k034",
        "Can I send a gift directly?"),
      a:
      marketingArabicOr("page-templates-copy-shop.k035",
        "Yes. Add a name, an address and a card message at checkout.") }],
  plans: [
    { name: marketingArabicOr("page-templates-copy-shop.k036", "Oud chips"),
      price:
      marketingArabicOr("page-templates-copy-shop.k037", "AED 180"),
      note:
      marketingArabicOr("page-templates-copy-shop.k038", "50 g"),
      points: [
        marketingArabicOr("page-templates-copy-shop.k039", "Cambodian oud"),
                marketingArabicOr("page-templates-copy-shop.k040", "Gift box"),
                marketingArabicOr("page-templates-copy-shop.k041",
                  "Free delivery")] },
    { name: marketingArabicOr("page-templates-copy-shop.k042", "Bakhoor set"),
      price:
      marketingArabicOr("page-templates-copy-shop.k043", "AED 240"),
      note:
      marketingArabicOr("page-templates-copy-shop.k044", "three blends"),
      points: [
        marketingArabicOr("page-templates-copy-shop.k045", "Burner included"),
                marketingArabicOr("page-templates-copy-shop.k046",
                  "Gift wrapped"),
                marketingArabicOr("page-templates-copy-shop.k047",
                  "Free delivery")] },
    { name: marketingArabicOr("page-templates-copy-shop.k048", "Majlis box"),
      price:
      marketingArabicOr("page-templates-copy-shop.k049", "AED 520"),
      note:
      marketingArabicOr("page-templates-copy-shop.k050", "the full set"),
      points: [
        marketingArabicOr("page-templates-copy-shop.k051",
          "Oud, bakhoor, burner"),
                marketingArabicOr("page-templates-copy-shop.k052",
                  "Brass tray"),
                marketingArabicOr("page-templates-copy-shop.k053",
                  "Free delivery")] }],
  steps: [
    { title:
      marketingArabicOr("page-templates-copy-shop.k054", "Choose a blend"),
      text:
      marketingArabicOr("page-templates-copy-shop.k055",
        "Browse by mood or occasion.") },
    { title: marketingArabicOr("page-templates-copy-shop.k056", "Pay securely"),
      text:
      marketingArabicOr("page-templates-copy-shop.k057",
        "Card, wallet or on delivery.") },
    { title:
      marketingArabicOr("page-templates-copy-shop.k058", "Receive by evening"),
      text:
      marketingArabicOr("page-templates-copy-shop.k059",
        "Tracked to your door.") }],
  rows: [{ name:
    marketingArabicOr("page-templates-copy-shop.k060", "Oud chips"),
    value: "٤١٢", delta: "+١٤٪" },
    { name: marketingArabicOr("page-templates-copy-shop.k061", "Bakhoor"),
      value: "٣٦٨", delta: "+٩٪" },
    { name: marketingArabicOr("page-templates-copy-shop.k062", "Gift boxes"),
      value: "٢٥٥", delta: "+٢١٪" },
    { name: marketingArabicOr("page-templates-copy-shop.k063", "Burners"),
      value: "١٤٠", delta: "-٣٪" },
    { name: marketingArabicOr("page-templates-copy-shop.k064", "Perfume oils"),
      value: "٩٨", delta: "+٦٪" }],
  footer: [{ head: marketingArabicOr("page-templates-copy-shop.k065", "Shop"),
    links: [
    marketingArabicOr("page-templates-copy-shop.k066", "Oud"),
        marketingArabicOr("page-templates-copy-shop.k067", "Bakhoor"),
        marketingArabicOr("page-templates-copy-shop.k068", "Gifts")] },
    { head: marketingArabicOr("page-templates-copy-shop.k069", "Help"), links: [
      marketingArabicOr("page-templates-copy-shop.k070", "Delivery"),
            marketingArabicOr("page-templates-copy-shop.k071", "Returns"),
            marketingArabicOr("page-templates-copy-shop.k072", "Contact")] },
    { head: marketingArabicOr("page-templates-copy-shop.k073", "Legal"),
      links: [
      marketingArabicOr("page-templates-copy-shop.k074", "Privacy"),
            marketingArabicOr("page-templates-copy-shop.k075", "Terms")] }],
  form: { name: marketingArabicOr("page-templates-copy-shop.k076", "Your name"),
    email:
    marketingArabicOr("page-templates-copy-shop.k077", "Email"),
    message: marketingArabicOr("page-templates-copy-shop.k078", "Your message"),
      send:
      marketingArabicOr("page-templates-copy-shop.k079", "Send") },
};
