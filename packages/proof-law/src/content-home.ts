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
    ar: join("استشارات القانون التجاري في أبوظبي تُكتب ليُفهم مضمونها: ",
      "العقود والنزاعات وهيكلة الشركات بالعربية والإنجليزية."),
  } as T,
  eyebrow: { en: "Commercial law, Abu Dhabi",
    ar: arIn("k002", "Commercial law, Abu Dhabi") } as T,
  h1: { en: "Commercial law, written to be read.",
    ar: arIn("k003", "Commercial law, written to be read.") } as T,
  lede: {
    en: join("We advise companies on contracts, disputes and the ",
      "structure of what they build. Our advice is short, dated and ",
      "signed by the partner who gave it."),
    ar: join("نقدّم المشورة للشركات في العقود والنزاعات وهيكلة ما تبنيه. ",
      "مشورتنا موجزة ومؤرخة، ويوقّعها الشريك الذي قدّمها."),
  } as T,
  action: { en: "Speak to a partner", ar:
    arIn("k004", "Speak to a partner") } as T,
  facts: [
    { n: "2009", label: { en: "Founded in Abu Dhabi",
      ar: arIn("k005", "Founded in Abu Dhabi") } as T },
    { n: "38", label: { en: "Lawyers, 9 of them partners",
      ar: arIn("k006", "Lawyers, 9 of them partners") } as T },
    { n: "2", label: { en: "Languages, drafted side by side",
      ar: arIn("k007", "Languages, drafted side by side") } as T },
  ],
  mattersTitle: { en: "What we advise on",
    ar: arIn("k008", "What we advise on") } as T,
  mattersLede: {
    en: "Six areas, each led by a partner who still drafts.",
    ar: arIn("k009", "Six areas, each led by a partner who still drafts."),
  } as T,
  more: { en: "All areas of expertise", ar:
    arIn("k010", "All areas of expertise") } as T,
  principlesTitle: { en: "How we work", ar: arIn("k011", "How we work") } as T,
  principles: [
    { h: { en: "Say it once", ar: arIn("k012", "Say it once") } as T,
      p: { en: join("A clause that needs two readings is a clause that ",
        "will be argued over. We write for one."),
      ar: join("البند الذي يحتمل قراءتين بندٌ سيُتنازع عليه. ",
        "نكتب لقراءة واحدة.") } as T },
    { h: { en: "Date the advice", ar: arIn("k013", "Date the advice") } as T,
      p: { en: join("Every note carries the day it was true. Law moves; ",
        "so should the reader's trust in what is old."),
      ar: join("تحمل كل مذكرة يوم صحّتها. القانون يتغير، ",
        "وكذلك ثقة القارئ فيما قدُم.") } as T },
    { h: { en: "Two languages, one text", ar:
      arIn("k014", "Two languages, one text") } as T,
      p: { en: join("Arabic and English are drafted together, not ",
        "translated after. Both versions are read by a lawyer."),
      ar: join("تُصاغ العربية والإنجليزية معاً لا ترجمةً لاحقة. ",
        "ويقرأ محامٍ كلتا النسختين.") } as T },
  ],
  notesTitle: { en: "From the notes", ar: arIn("k015", "From the notes") } as T,
  notesTag: { en: "Practice note", ar: arIn("k016", "Practice note") } as T,
  notesRead: { en: "Read the note", ar: arIn("k017", "Read the note") } as T,
};

export const AREAS: { id: string; name: T; line: T; body: T;
  work: T[] }[] = [
  { id: "contracts", name: { en: "Commercial contracts",
    ar: arIn("k018", "Commercial contracts") },
  line: { en: "Supply, distribution, agency and services.",
    ar: arIn("k019", "Supply, distribution, agency and services.") },
  body: { en: join("We draft and negotiate the agreements a business ",
    "lives on, and we say plainly which clause carries the risk."),
  ar: join("نصوغ ونفاوض الاتفاقيات التي تقوم عليها الأعمال، ",
    "ونبيّن بوضوح أي بند يحمل المخاطر.") },
  work: [
    { en: "Supply and distribution agreements",
      ar: arIn("k020", "Supply and distribution agreements") },
    { en: "Agency and franchise arrangements",
      ar: arIn("k021", "Agency and franchise arrangements") },
    { en: "Standard terms and their enforceability",
      ar: arIn("k022", "Standard terms and their enforceability") },
  ] },
  { id: "disputes", name: { en: "Disputes and arbitration",
    ar: arIn("k023", "Disputes and arbitration") },
  line: { en: "Courts, arbitration and settlement.",
    ar: arIn("k024", "Courts, arbitration and settlement.") },
  body: { en: join("We advise on the forum before the dispute begins, ",
    "and run it with a budget the client has seen."),
  ar: join("نشير في اختيار جهة الفصل قبل أن يبدأ النزاع، ",
    "وندير القضية بميزانية اطّلع عليها العميل.") },
  work: [
    { en: "Pre-action advice and negotiation",
      ar: arIn("k025", "Pre-action advice and negotiation") },
    { en: "Arbitration seated in the region",
      ar: arIn("k026", "Arbitration seated in the region") },
    { en: "Enforcement of awards and judgments",
      ar: arIn("k027", "Enforcement of awards and judgments") },
  ] },
  { id: "structure", name: { en: "Company structure",
    ar: arIn("k028", "Company structure") },
  line: { en: "Formation, shareholders and governance.",
    ar: arIn("k029", "Formation, shareholders and governance.") },
  body: { en: join("We set up the entity, then the agreement between ",
    "the people who own it, which is the document that matters later."),
  ar: join("نؤسس الكيان ثم نصوغ الاتفاق بين مالكيه، ",
    "وهو الوثيقة التي تهمّ لاحقاً.") },
  work: [
    { en: "Onshore and free-zone formation",
      ar: arIn("k030", "Onshore and free-zone formation") },
    { en: "Shareholders' agreements",
      ar: arIn("k031", "Shareholders' agreements") },
    { en: "Family business governance",
      ar: arIn("k032", "Family business governance") },
  ] },
  { id: "deals", name: { en: "Transactions", ar: arIn("k033", "Transactions") },
  line: { en: "Acquisitions, joint ventures and investment.",
    ar: arIn("k034", "Acquisitions, joint ventures and investment.") },
  body: { en: join("We lead the diligence and the drafting together, ",
    "so that what is found is priced into what is signed."),
  ar: join("نقود التدقيق والصياغة معاً، ",
    "فيُسعَّر ما نكتشفه ضمن ما يُوقَّع.") },
  work: [
    { en: "Acquisitions and disposals", ar:
      arIn("k035", "Acquisitions and disposals") },
    { en: "Joint ventures", ar: arIn("k036", "Joint ventures") },
    { en: "Minority investment terms", ar:
      arIn("k037", "Minority investment terms") },
  ] },
  { id: "employment", name: { en: "Employment", ar:
    arIn("k038", "Employment") },
  line: { en: "Contracts, policies and exits.",
    ar: arIn("k039", "Contracts, policies and exits.") },
  body: { en: join("We keep employment documents short enough to be ",
    "read by the people they govern."),
  ar: join("نُبقي وثائق العمل موجزة بما يكفي ",
    "ليقرأها من تحكمهم.") },
  work: [
    { en: "Employment contracts and policies",
      ar: arIn("k040", "Employment contracts and policies") },
    { en: "Restrictive covenants", ar: arIn("k041", "Restrictive covenants") },
    { en: "Terminations and settlements",
      ar: arIn("k042", "Terminations and settlements") },
  ] },
  { id: "property", name: { en: "Real estate", ar:
    arIn("k043", "Real estate") },
  line: { en: "Leases, development and finance.",
    ar: arIn("k044", "Leases, development and finance.") },
  body: { en: join("We act for landlords, tenants and developers on ",
    "leases, off-plan sales and the finance behind them."),
  ar: join("نمثّل الملّاك والمستأجرين والمطوّرين في عقود الإيجار ",
    "والبيع على الخارطة وتمويلها.") },
  work: [
    { en: "Commercial leases", ar: arIn("k045", "Commercial leases") },
    { en: "Development agreements", ar:
      arIn("k046", "Development agreements") },
    { en: "Secured lending", ar: arIn("k047", "Secured lending") },
  ] },
];
