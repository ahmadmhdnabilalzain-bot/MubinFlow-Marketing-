// The recorded answers of the intake chat's agent for the made-up firm.
const SECTOR = { words: "Software for clinics in the UAE.",
  id: "software" };
const floor = [
  { field: "contact", value: "Noor, 0500000001" },
  { field: "language", value: "English and Arabic" },
  { field: "site", value: "none" },
  { field: "offer", value: "Booking and records software for clinics" },
  { field: "action", value: "Book a demo" },
  { field: "whyUs", value: "Built for UAE clinics" },
  { field: "feel", value: "calm, exact and confident" },
  { field: "pages", value: "Home, products, contact" },
  { field: "tools", value: "Email" },
  { field: "domain", value: "Not yet" },
  { field: "launch", value: "Sunday 3 January" },
  { field: "enquiries", value: "Email, answered by Noor" },
  { field: "licence", value: "Trade licence number shown as given" }];
const LIST = ["3 pages: home, products, contact", "English and Arabic",
  "A demo request form"];
const BRIEF = [{ heading: "Business",
  text: "Demo Software builds booking and records software for clinics." },
{ heading: "Audience", text: "Clinic owners in the UAE." },
{ heading: "Conversion goal", text: "A booked demo." }];
const BRAND = { kind: "existing", logo: { file: "logo.svg",
  from: "client-upload" }, colours: [
  { hex: "10151C", from: "client-upload" },
  { hex: "F4F6F8", from: "client-upload" },
  { hex: "C9A227", from: "client-upload" }], fonts: [], tone: [],
confirmedByClient: true };
const GUARD = { benchmarks: [{ url: "https://example.com/clinic",
  like: "calm layout" }], assets: { copy: true, photos: true,
  logo: true }, deliverables: LIST };

export const turns = [{ say: "What do you do, and who is it for?" },
  { say: "Pages, the goal and the language?", sector: SECTOR, floor,
    brief: BRIEF },
  { say: `We deliver: ${LIST.join(", ")}. Shall I send?`, ready: true, brief: BRIEF, brandSource: BRAND,
    ...GUARD, sector: SECTOR }];
