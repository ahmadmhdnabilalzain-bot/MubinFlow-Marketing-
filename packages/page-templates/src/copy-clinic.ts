import type { MarketingCopy } from "./types";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/page-templates-copy-clinic.json";
const arIn = marketingArabicIn("page-templates-copy-clinic", arGroup);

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
  brand: arIn("k001", "Noor Dental"), city: arIn("k002", "Dubai"),
  nav: [arIn("k003", "Care"), arIn("k004", "Team"), arIn("k005", "Prices"),
    arIn("k006", "Visit")],
  eyebrow: arIn("k007", "Dental care in Dubai"),
  title: arIn("k008", "A calm visit, a clear price, a smile you keep"),
  lead:
    arIn("k009",
      "Check-ups, whitening and braces in Jumeirah, with the price "
      + "agreed before we start."),
  cta: arIn("k010", "Book a visit"), cta2: arIn("k011", "See prices"),
  proof: arIn("k012", "Rated 4.9 by 1,200 patients"),
  features: [
    { title: arIn("k013", "Same-week slots"), text:
      arIn("k014",
        "Most patients are seen within five working days.") },
    { title: arIn("k015", "Price agreed first"), text:
      arIn("k016",
        "A written plan in dirhams before any treatment.") },
    { title: arIn("k017", "Gentle by design"), text:
      arIn("k018",
        "Quiet rooms, short waits and a dentist who explains.") },
    { title: arIn("k019", "Family friendly"), text:
      arIn("k020",
        "One booking for parents and children, Saturday to Thursday.") },
    { title: arIn("k021", "Clear aligners"), text:
      arIn("k022",
        "Scans in the chair, a preview of your result the same day.") },
    { title: arIn("k023", "Open late"), text:
      arIn("k024",
        "Evening clinics until nine on weekdays.") },
  ],
  stats: [{ value: arIn("k025", "12 yrs"), label: arIn("k026", "in Jumeirah") },
    { value: "١٬٢٠٠", label: arIn("k027", "five-star reviews") },
    { value: arIn("k028", "5 days"), label: arIn("k029",
      "to your first slot") },
    { value: "٠", label: arIn("k030", "surprise bills") }],
  quotes: [
    { text:
      arIn("k031",
        "I walked in nervous and walked out booked for the whole family."),
      name: arIn("k032", "Mariam A."), role: arIn("k033", "Parent") },
    { text:
      arIn("k034",
        "The plan came with the price on one page. No pressure at all."),
      name: arIn("k035", "Omar K."), role: arIn("k036", "Engineer") },
    { text:
      arIn("k037", "Whitening done in an hour, and it still looks natural."),
      name: arIn("k038", "Layla S."), role: arIn("k039", "Teacher") }],
  faq: [
    { q: arIn("k040", "Do you accept insurance?"), a:
      arIn("k041",
        "Yes. We bill the main UAE insurers directly and give you a "
        + "receipt.") },
    { q: arIn("k042", "How long is a first visit?"), a:
      arIn("k043",
        "About 40 minutes, with a scan and a written plan.") },
    { q: arIn("k044", "Do you treat children?"), a:
      arIn("k045",
        "Yes, from age three, with a gentle first-visit routine.") }],
  plans: [
    { name: arIn("k046", "Check-up"), price: arIn("k047", "AED 250"),
      note: arIn("k048", "per visit"),
      points: [arIn("k049", "Exam and scan"), arIn("k050", "Written plan"),
        arIn("k051", "Polish")] },
    { name: arIn("k052", "Whitening"), price: arIn("k053", "AED 1,100"),
      note: arIn("k054", "one session"),
      points: [arIn("k055", "In-chair, 60 minutes"), arIn("k056",
        "Shade guide"),
        arIn("k057", "Aftercare kit")] },
    { name: arIn("k058", "Aligners"), price: arIn("k059", "AED 9,500"),
      note: arIn("k060", "full course"),
      points: [arIn("k061", "Digital scan"), arIn("k062", "Monthly review"),
        arIn("k063", "Retainers")] }],
  steps: [
    { title: arIn("k064", "Book online"), text:
      arIn("k065", "Pick a slot in under a minute.") },
    { title: arIn("k066", "Meet your dentist"), text: arIn("k067",
      "Scan, talk and a plan.") },
    { title: arIn("k068", "Start when ready"), text:
      arIn("k069", "Treatment only after you agree.") }],
  rows: [{ name: arIn("k070", "Check-ups"), value: "١٨٢", delta: "+٨٪" },
    { name: arIn("k071", "Whitening"), value: "٦٤", delta: "+١٢٪" },
    { name: arIn("k072", "Aligners"), value: "٢١", delta: "+٥٪" },
    { name: arIn("k073", "Children"), value: "٩٧", delta: "+٣٪" }],
  footer: [{ head: arIn("k074", "Clinic"), links: [arIn("k075", "Care"),
    arIn("k076", "Team"),
    arIn("k077", "Prices")] },
    { head: arIn("k078", "Visit"), links: [arIn("k079", "Jumeirah 1"),
      arIn("k080", "Opening hours"),
      arIn("k081", "Parking")] },
    { head: arIn("k082", "Legal"), links: [arIn("k083", "Privacy"), arIn("k084",
      "Terms")] }],
  form: { name: arIn("k085", "Your name"), email: arIn("k086", "Email"),
    message: arIn("k087", "How can we help?"), send: arIn("k088",
      "Send message") },
};
