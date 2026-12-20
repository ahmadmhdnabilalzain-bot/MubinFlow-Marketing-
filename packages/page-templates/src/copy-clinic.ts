import type { MarketingCopy } from "./types";
import { marketingArabicOr } from "@payroll/contract";

export const CLINIC_EN: MarketingCopy = {
  brand: "Noor Dental", city: "Dubai",
  nav: ["Care", "Team", "Prices", "Visit"],
  eyebrow: "Dental care in Dubai",
  title: "A calm visit, a clear price, a smile you keep",
  lead: "Check-ups, whitening and braces in Jumeirah, with the price "
    + "agreed before we start.",
  cta: "Book a visit", cta2: "See prices",
  proof: "Rated 4.9 by 1,200 patients",
  features: [
    { title: "Same-week slots", text: "Most patients are seen within "
      + "five working days." },
    { title: "Price agreed first", text: "A written plan in dirhams "
      + "before any treatment." },
    { title: "Gentle by design", text: "Quiet rooms, short waits and "
      + "a dentist who explains." },
    { title: "Family friendly", text: "One booking for parents and "
      + "children, Saturday to Thursday." },
    { title: "Clear aligners", text: "Scans in the chair, a preview "
      + "of your result the same day." },
    { title: "Open late", text: "Evening clinics until nine on "
      + "weekdays." },
  ],
  stats: [{ value: "12 yrs", label: "in Jumeirah" },
    { value: "1,200", label: "five-star reviews" },
    { value: "5 days", label: "to your first slot" },
    { value: "0", label: "surprise bills" }],
  quotes: [
    { text: "I walked in nervous and walked out booked for "
      + "the whole family.", name: "Mariam A.", role: "Parent" },
    { text: "The plan came with the price on one page. "
      + "No pressure at all.", name: "Omar K.", role: "Engineer" },
    { text: "Whitening done in an hour, and it still looks natural.",
      name: "Layla S.", role: "Teacher" }],
  faq: [
    { q: "Do you accept insurance?", a: "Yes. We bill the main "
      + "UAE insurers directly and give you a receipt." },
    { q: "How long is a first visit?", a: "About 40 minutes, with "
      + "a scan and a written plan." },
    { q: "Do you treat children?", a: "Yes, from age three, "
      + "with a gentle first-visit routine." }],
  plans: [
    { name: "Check-up", price: "AED 250", note: "per visit",
      points: ["Exam and scan", "Written plan", "Polish"] },
    { name: "Whitening", price: "AED 1,100", note: "one session",
      points: ["In-chair, 60 minutes", "Shade guide", "Aftercare kit"] },
    { name: "Aligners", price: "AED 9,500", note: "full course",
      points: ["Digital scan", "Monthly review", "Retainers"] }],
  steps: [
    { title: "Book online", text: "Pick a slot in under a minute." },
    { title: "Meet your dentist", text: "Scan, talk and a plan." },
    { title: "Start when ready", text: "Treatment only after you agree." }],
  rows: [{ name: "Check-ups", value: "182", delta: "+8%" },
    { name: "Whitening", value: "64", delta: "+12%" },
    { name: "Aligners", value: "21", delta: "+5%" },
    { name: "Children", value: "97", delta: "+3%" }],
  footer: [{ head: "Clinic", links: ["Care", "Team", "Prices"] },
    { head: "Visit", links: ["Jumeirah 1", "Opening hours", "Parking"] },
    { head: "Legal", links: ["Privacy", "Terms"] }],
  form: { name: "Your name", email: "Email", message: "How can we help?",
    send: "Send message" },
};

export const CLINIC_AR: MarketingCopy = {
  brand: marketingArabicOr("page-templates-copy-clinic.k001", "Noor Dental"),
    city:
    marketingArabicOr("page-templates-copy-clinic.k002", "Dubai"),
  nav: [marketingArabicOr("page-templates-copy-clinic.k003", "Care"),
    marketingArabicOr("page-templates-copy-clinic.k004", "Team"),
    marketingArabicOr("page-templates-copy-clinic.k005", "Prices"),
        marketingArabicOr("page-templates-copy-clinic.k006", "Visit")],
  eyebrow:
    marketingArabicOr("page-templates-copy-clinic.k007",
      "Dental care in Dubai"),
  title:
    marketingArabicOr("page-templates-copy-clinic.k008",
      "A calm visit, a clear price, a smile you keep"),
  lead:
    marketingArabicOr("page-templates-copy-clinic.k009",
      "Check-ups, whitening and braces in Jumeirah, with the price "
      + "agreed before we start."),
  cta: marketingArabicOr("page-templates-copy-clinic.k010", "Book a visit"),
    cta2:
    marketingArabicOr("page-templates-copy-clinic.k011", "See prices"),
  proof:
    marketingArabicOr("page-templates-copy-clinic.k012",
      "Rated 4.9 by 1,200 patients"),
  features: [
    { title:
      marketingArabicOr("page-templates-copy-clinic.k013", "Same-week slots"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k014",
        "Most patients are seen within five working days.") },
    { title:
      marketingArabicOr("page-templates-copy-clinic.k015",
        "Price agreed first"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k016",
        "A written plan in dirhams before any treatment.") },
    { title:
      marketingArabicOr("page-templates-copy-clinic.k017", "Gentle by design"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k018",
        "Quiet rooms, short waits and a dentist who explains.") },
    { title:
      marketingArabicOr("page-templates-copy-clinic.k019", "Family friendly"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k020",
        "One booking for parents and children, Saturday to Thursday.") },
    { title:
      marketingArabicOr("page-templates-copy-clinic.k021", "Clear aligners"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k022",
        "Scans in the chair, a preview of your result the same day.") },
    { title: marketingArabicOr("page-templates-copy-clinic.k023", "Open late"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k024",
        "Evening clinics until nine on weekdays.") },
  ],
  stats: [{ value:
    marketingArabicOr("page-templates-copy-clinic.k025", "12 yrs"),
    label:
    marketingArabicOr("page-templates-copy-clinic.k026", "in Jumeirah") },
    { value: "١٬٢٠٠", label:
      marketingArabicOr("page-templates-copy-clinic.k027",
        "five-star reviews") },
    { value: marketingArabicOr("page-templates-copy-clinic.k028", "5 days"),
      label:
      marketingArabicOr("page-templates-copy-clinic.k029",
        "to your first slot") },
    { value: "٠", label:
      marketingArabicOr("page-templates-copy-clinic.k030", "surprise bills") }],
  quotes: [
    { text:
      marketingArabicOr("page-templates-copy-clinic.k031",
        "I walked in nervous and walked out booked for the whole family."),
      name: marketingArabicOr("page-templates-copy-clinic.k032", "Mariam A."),
        role:
        marketingArabicOr("page-templates-copy-clinic.k033", "Parent") },
    { text:
      marketingArabicOr("page-templates-copy-clinic.k034",
        "The plan came with the price on one page. No pressure at all."),
      name: marketingArabicOr("page-templates-copy-clinic.k035", "Omar K."),
        role:
        marketingArabicOr("page-templates-copy-clinic.k036", "Engineer") },
    { text:
      marketingArabicOr("page-templates-copy-clinic.k037",
        "Whitening done in an hour, and it still looks natural."),
      name: marketingArabicOr("page-templates-copy-clinic.k038", "Layla S."),
        role:
        marketingArabicOr("page-templates-copy-clinic.k039", "Teacher") }],
  faq: [
    { q:
      marketingArabicOr("page-templates-copy-clinic.k040",
        "Do you accept insurance?"),
      a:
      marketingArabicOr("page-templates-copy-clinic.k041",
        "Yes. We bill the main UAE insurers directly and give you a "
        + "receipt.") },
    { q:
      marketingArabicOr("page-templates-copy-clinic.k042",
        "How long is a first visit?"),
      a:
      marketingArabicOr("page-templates-copy-clinic.k043",
        "About 40 minutes, with a scan and a written plan.") },
    { q:
      marketingArabicOr("page-templates-copy-clinic.k044",
        "Do you treat children?"),
      a:
      marketingArabicOr("page-templates-copy-clinic.k045",
        "Yes, from age three, with a gentle first-visit routine.") }],
  plans: [
    { name: marketingArabicOr("page-templates-copy-clinic.k046", "Check-up"),
      price:
      marketingArabicOr("page-templates-copy-clinic.k047", "AED 250"),
      note:
      marketingArabicOr("page-templates-copy-clinic.k048", "per visit"),
      points: [
        marketingArabicOr("page-templates-copy-clinic.k049", "Exam and scan"),
                marketingArabicOr("page-templates-copy-clinic.k050",
                  "Written plan"),
                marketingArabicOr("page-templates-copy-clinic.k051",
                  "Polish")] },
    { name: marketingArabicOr("page-templates-copy-clinic.k052", "Whitening"),
      price:
      marketingArabicOr("page-templates-copy-clinic.k053", "AED 1,100"),
      note:
      marketingArabicOr("page-templates-copy-clinic.k054", "one session"),
      points: [
        marketingArabicOr("page-templates-copy-clinic.k055",
          "In-chair, 60 minutes"),
                marketingArabicOr("page-templates-copy-clinic.k056",
                  "Shade guide"),
                marketingArabicOr("page-templates-copy-clinic.k057",
          "Aftercare kit")] },
    { name: marketingArabicOr("page-templates-copy-clinic.k058", "Aligners"),
      price:
      marketingArabicOr("page-templates-copy-clinic.k059", "AED 9,500"),
      note:
      marketingArabicOr("page-templates-copy-clinic.k060", "full course"),
      points: [
        marketingArabicOr("page-templates-copy-clinic.k061", "Digital scan"),
                marketingArabicOr("page-templates-copy-clinic.k062",
                  "Monthly review"),
                marketingArabicOr("page-templates-copy-clinic.k063",
                  "Retainers")] }],
  steps: [
    { title:
      marketingArabicOr("page-templates-copy-clinic.k064", "Book online"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k065",
        "Pick a slot in under a minute.") },
    { title:
      marketingArabicOr("page-templates-copy-clinic.k066", "Meet your dentist"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k067",
        "Scan, talk and a plan.") },
    { title:
      marketingArabicOr("page-templates-copy-clinic.k068", "Start when ready"),
      text:
      marketingArabicOr("page-templates-copy-clinic.k069",
        "Treatment only after you agree.") }],
  rows: [{ name:
    marketingArabicOr("page-templates-copy-clinic.k070", "Check-ups"),
    value: "١٨٢", delta: "+٨٪" },
    { name: marketingArabicOr("page-templates-copy-clinic.k071", "Whitening"),
      value: "٦٤", delta: "+١٢٪" },
    { name: marketingArabicOr("page-templates-copy-clinic.k072", "Aligners"),
      value: "٢١", delta: "+٥٪" },
    { name: marketingArabicOr("page-templates-copy-clinic.k073", "Children"),
      value: "٩٧", delta: "+٣٪" }],
  footer: [{ head:
    marketingArabicOr("page-templates-copy-clinic.k074", "Clinic"),
    links: [
    marketingArabicOr("page-templates-copy-clinic.k075", "Care"),
        marketingArabicOr("page-templates-copy-clinic.k076", "Team"),
        marketingArabicOr("page-templates-copy-clinic.k077", "Prices")] },
    { head: marketingArabicOr("page-templates-copy-clinic.k078", "Visit"),
      links: [
      marketingArabicOr("page-templates-copy-clinic.k079", "Jumeirah 1"),
            marketingArabicOr("page-templates-copy-clinic.k080",
              "Opening hours"),
            marketingArabicOr("page-templates-copy-clinic.k081", "Parking")] },
    { head: marketingArabicOr("page-templates-copy-clinic.k082", "Legal"),
      links: [
      marketingArabicOr("page-templates-copy-clinic.k083", "Privacy"),
            marketingArabicOr("page-templates-copy-clinic.k084", "Terms")] }],
  form: { name:
    marketingArabicOr("page-templates-copy-clinic.k085", "Your name"),
    email:
    marketingArabicOr("page-templates-copy-clinic.k086", "Email"),
    message:
      marketingArabicOr("page-templates-copy-clinic.k087", "How can we help?"),
      send:
      marketingArabicOr("page-templates-copy-clinic.k088", "Send message") },
};
