import { join, type T } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-law-content-home.json";
const arIn = marketingArabicIn("proof-law-content-home", arGroup);

export const HOME = {
  title: {
    en: "Harbour Wynne Advocates | Commercial law in Abu Dhabi",
    ar: arIn("k001", "Harbour Wynne Advocates | Commercial law in Abu Dhabi"),
  } as T,
  description: {
    en: join("Commercial law advice in Abu Dhabi, written to be read: ",
      "contracts, disputes and company structure, in Arabic and English."),
    ar: join(
      arIn("k002",
        "Commercial law advice in Abu Dhabi, written to be understood: "),
      arIn("k003",
        "contracts, disputes and company structuring in Arabic and "
        + "English.")),
  } as T,
  eyebrow: { en: "Commercial law, Abu Dhabi",
    ar: arIn("k004", "Commercial law, Abu Dhabi") } as T,
  h1: { en: "Commercial law, written to be read.",
    ar: arIn("k005", "Commercial law, written to be read.") } as T,
  lede: {
    en: join("We advise companies on contracts, disputes and the ",
      "structure of what they build. Our advice is short, dated and ",
      "signed by the partner who gave it."),
    ar: join(
      arIn("k006",
        "We advise companies on contracts, disputes and the structure of "
        + "what they build. "),
      arIn("k007",
        "Our advice is short and dated, and signed by the partner who "
        + "gave it.")),
  } as T,
  action: { en: "Speak to a partner", ar:
    arIn("k008", "Speak to a partner") } as T,
  facts: [
    { n: "2009", label: { en: "Founded in Abu Dhabi",
      ar: arIn("k009", "Founded in Abu Dhabi") } as T },
    { n: "38", label: { en: "Lawyers, 9 of them partners",
      ar: arIn("k010", "Lawyers, 9 of them partners") } as T },
    { n: "2", label: { en: "Languages, drafted side by side",
      ar: arIn("k011", "Languages, drafted side by side") } as T },
  ],
  mattersTitle: { en: "What we advise on",
    ar: arIn("k012", "What we advise on") } as T,
  mattersLede: {
    en: "Six areas, each led by a partner who still drafts.",
    ar: arIn("k013", "Six areas, each led by a partner who still drafts."),
  } as T,
  more: { en: "All areas of expertise", ar:
    arIn("k014", "All areas of expertise") } as T,
  principlesTitle: { en: "How we work", ar: arIn("k015", "How we work") } as T,
  principles: [
    { h: { en: "Say it once", ar: arIn("k016", "Say it once") } as T,
      p: { en: join("A clause that needs two readings is a clause that ",
        "will be argued over. We write for one."),
      ar: join(
        arIn("k017",
          "A clause that can be read two ways is a clause that will be "
          + "disputed. "),
        arIn("k018", "We write for one reading.")) } as T },
    { h: { en: "Date the advice", ar: arIn("k019", "Date the advice") } as T,
      p: { en: join("Every note carries the day it was true. Law moves; ",
        "so should the reader's trust in what is old."),
      ar: join(
        arIn("k020",
          "Every memo carries the day it was correct. The law changes, "),
        arIn("k021", "and so does a reader's trust in what is old.")) } as T },
    { h: { en: "Two languages, one text", ar:
      arIn("k022", "Two languages, one text") } as T,
      p: { en: join("Arabic and English are drafted together, not ",
        "translated after. Both versions are read by a lawyer."),
      ar: join(
        arIn("k023",
          "Arabic and English are drafted together, not translated "
          + "afterwards. "),
        arIn("k024", "A lawyer reads both versions.")) } as T },
  ],
  notesTitle: { en: "From the notes", ar: arIn("k025", "From the notes") } as T,
  notesTag: { en: "Practice note", ar: arIn("k026", "Practice note") } as T,
  notesRead: { en: "Read the note", ar: arIn("k027", "Read the note") } as T,
};

export const AREAS: { id: string; name: T; line: T; body: T;
  work: T[] }[] = [
  { id: "contracts", name: { en: "Commercial contracts",
    ar: arIn("k028", "Commercial contracts") },
  line: { en: "Supply, distribution, agency and services.",
    ar: arIn("k029", "Supply, distribution, agency and services.") },
  body: { en: join("We draft and negotiate the agreements a business ",
    "lives on, and we say plainly which clause carries the risk."),
  ar: join(
    arIn("k030", "We draft and negotiate the agreements a business rests on, "),
    arIn("k031", "and show plainly which clause carries the risk.")) },
  work: [
    { en: "Supply and distribution agreements",
      ar: arIn("k032", "Supply and distribution agreements") },
    { en: "Agency and franchise arrangements",
      ar: arIn("k033", "Agency and franchise arrangements") },
    { en: "Standard terms and their enforceability",
      ar: arIn("k034", "Standard terms and their enforceability") },
  ] },
  { id: "disputes", name: { en: "Disputes and arbitration",
    ar: arIn("k035", "Disputes and arbitration") },
  line: { en: "Courts, arbitration and settlement.",
    ar: arIn("k036", "Courts, arbitration and settlement.") },
  body: { en: join("We advise on the forum before the dispute begins, ",
    "and run it with a budget the client has seen."),
  ar: join(
    arIn("k037", "We advise on choosing the forum before a dispute begins, "),
    arIn("k038", "and run the case on a budget the client has seen.")) },
  work: [
    { en: "Pre-action advice and negotiation",
      ar: arIn("k039", "Pre-action advice and negotiation") },
    { en: "Arbitration seated in the region",
      ar: arIn("k040", "Arbitration seated in the region") },
    { en: "Enforcement of awards and judgments",
      ar: arIn("k041", "Enforcement of awards and judgments") },
  ] },
  { id: "structure", name: { en: "Company structure",
    ar: arIn("k042", "Company structure") },
  line: { en: "Formation, shareholders and governance.",
    ar: arIn("k043", "Formation, shareholders and governance.") },
  body: { en: join("We set up the entity, then the agreement between ",
    "the people who own it, which is the document that matters later."),
  ar: join(
    arIn("k044",
      "We set up the entity and then draft the agreement between its "
      + "owners, "),
    arIn("k045", "the document that matters later.")) },
  work: [
    { en: "Onshore and free-zone formation",
      ar: arIn("k046", "Onshore and free-zone formation") },
    { en: "Shareholders' agreements",
      ar: arIn("k047", "Shareholders' agreements") },
    { en: "Family business governance",
      ar: arIn("k048", "Family business governance") },
  ] },
  { id: "deals", name: { en: "Transactions", ar: arIn("k049", "Transactions") },
  line: { en: "Acquisitions, joint ventures and investment.",
    ar: arIn("k050", "Acquisitions, joint ventures and investment.") },
  body: { en: join("We lead the diligence and the drafting together, ",
    "so that what is found is priced into what is signed."),
  ar: join(arIn("k051", "We lead the review and the drafting together, "),
    arIn("k052", "so what we find is priced into what is signed.")) },
  work: [
    { en: "Acquisitions and disposals", ar:
      arIn("k053", "Acquisitions and disposals") },
    { en: "Joint ventures", ar: arIn("k054", "Joint ventures") },
    { en: "Minority investment terms", ar:
      arIn("k055", "Minority investment terms") },
  ] },
  { id: "employment", name: { en: "Employment", ar:
    arIn("k056", "Employment") },
  line: { en: "Contracts, policies and exits.",
    ar: arIn("k057", "Contracts, policies and exits.") },
  body: { en: join("We keep employment documents short enough to be ",
    "read by the people they govern."),
  ar: join(arIn("k058", "We keep working documents short enough "),
    arIn("k059", "for the people they govern to read them.")) },
  work: [
    { en: "Employment contracts and policies",
      ar: arIn("k060", "Employment contracts and policies") },
    { en: "Restrictive covenants", ar: arIn("k061", "Restrictive covenants") },
    { en: "Terminations and settlements",
      ar: arIn("k062", "Terminations and settlements") },
  ] },
  { id: "property", name: { en: "Real estate", ar:
    arIn("k063", "Real estate") },
  line: { en: "Leases, development and finance.",
    ar: arIn("k064", "Leases, development and finance.") },
  body: { en: join("We act for landlords, tenants and developers on ",
    "leases, off-plan sales and the finance behind them."),
  ar: join(
    arIn("k065", "We act for owners, tenants and developers in leases, "),
    arIn("k066", "off-plan sales and their financing.")) },
  work: [
    { en: "Commercial leases", ar: arIn("k067", "Commercial leases") },
    { en: "Development agreements", ar:
      arIn("k068", "Development agreements") },
    { en: "Secured lending", ar: arIn("k069", "Secured lending") },
  ] },
];
