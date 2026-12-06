import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingPerson,
  MarketingQuantity,
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  MarketingLooseMeasure,
  MarketingRange,
  marketingTextList,
} from "./marketing-fields-b2";
import { marketingArtifact } from "./marketing-envelope";

/** How firm a number is: the dossier's four grades. */
export const MarketingGrade = z.enum([
  "measured", "benchmarked", "inferred", "assumed",
]);
export type MarketingGrade = z.infer<typeof MarketingGrade>;

const Finding = z.strictObject({
  finding: text(1, 300),
  evidence: text(1, 400),
});

const Summary = marketingSection({
  goalArithmetic: z.strictObject({
    goal: marketingProse(500),
    date: IsoDate,
    monthlyBudget: Money,
    runRate: marketingKnown(MarketingMeasure),
    gap: marketingKnown(MarketingMeasure),
  }),
  bindingLimit: z.strictObject({
    kind: z.enum(["capacity", "budget", "demand", "conversion"]),
    number: MarketingMeasure,
    reasoning: marketingProse(800),
  }),
  findings: marketingTable(Finding, { min: 3, max: 3 }),
  diagnosis: marketingProse(800),
});

const Product = z.strictObject({
  product: text(1, 120),
  priceAed: Money,
  contributionAed: Money,
});

const Capacity = z.strictObject({
  kind: z.enum(["staff", "sessions", "stock", "delivery"]),
  limit: MarketingLooseMeasure,
  basis: text(1, 300),
});

const CompanyOffer = marketingSection({
  products: marketingTable(Product, { min: 1 }),
  capacityLimits: marketingTable(Capacity, { min: 1 }),
  salesProcess: z.strictObject({
    answeredBy: text(1, 300),
    responseTime: marketingKnown(MarketingLooseMeasure),
    hours: marketingKnown(text(1, 200)),
  }),
  strengths: marketingTextList(),
  weaknesses: marketingTextList(),
});

const Stage = z.strictObject({
  stage: text(1, 120),
  volume: MarketingLooseMeasure,
  rate: marketingKnown(MarketingMeasure),
  source: text(1, 80),
  grade: MarketingGrade,
  date: IsoDate,
});

const OwnedChannel = z.strictObject({
  channel: text(1, 120),
  numbers: marketingKnown(text(1, 200)),
});

const FunnelBaseline = marketingSection({
  stages: marketingTable(Stage, { min: 1 }),
  rebuilt: marketingOptionalSection({
    method: marketingProse(600),
    errorMargin: MarketingMeasure,
  }),
  ownedChannels: marketingTable(OwnedChannel, { min: 1 }),
});

const SearchTerm = z.strictObject({
  term: text(1, 120),
  language: Lang,
  volume: marketingKnown(MarketingRange),
  source: text(1, 80),
});

const MarketDemand = marketingSection({
  servedMarket: text(1, 400),
  size: marketingKnown(z.strictObject({
    topDown: MarketingRange,
    bottomUp: MarketingRange,
  })),
  searchDemand: marketingTable(SearchTerm, { min: 1 }),
  seasonality: z.strictObject({
    monthlyIndex: z.array(marketingKnown(z.number().min(0))).length(12),
    peakMonths: z.array(z.number().int().min(1).max(12)).min(1),
  }),
  categoryTrend: z.strictObject({
    direction: z.enum(["growing", "flat", "shrinking"]),
    why: text(1, 300),
  }),
});

const Segment = z.strictObject({
  segment: text(1, 120),
  size: marketingKnown(MarketingQuantity),
  valueAed: marketingKnown(Money),
  evidence: text(1, 200),
  choice: z.enum(["chosen", "excluded"]),
});

const Audience = marketingSection({
  segments: marketingTable(Segment, { min: 1 }),
  jobsToBeDone: marketingTable(z.strictObject({
    situation: text(1, 300),
    motivation: text(1, 300),
    outcome: text(1, 300),
  }), { min: 1 }),
  entryPoints: marketingTable(z.strictObject({
    entryPoint: text(1, 200),
    evidence: text(1, 200),
  }), { min: 1 }),
  languageBehaviour: marketingProse(800),
});

const Rival = z.strictObject({
  name: text(1, 120),
  whyIncluded: text(1, 200),
  offer: text(1, 200),
  priceSignal: text(1, 120),
});

const RivalThemes = z.strictObject({
  rival: text(1, 120),
  liveAdThemes: marketingKnown(text(1, 300)),
  reviewThemes: marketingKnown(text(1, 300)),
});

const Share = z.strictObject({
  name: text(1, 120),
  share: MarketingMeasure,
  direction: z.enum(["up", "flat", "down"]),
});

const Competitors = marketingSection({
  set: marketingTable(Rival, { min: 1 }),
  positioningMap: z.strictObject({
    xAxis: text(1, 200),
    yAxis: text(1, 200),
    openSpace: text(1, 300),
    whyOpen: text(1, 400),
  }),
  shareOfSearch: marketingKnown(marketingTable(Share, { min: 1 })),
  themes: marketingTable(RivalThemes, { min: 1 }),
  searchPresenceGrid: marketingKnown(marketingProse(800)),
});

const Keyword = z.strictObject({
  term: text(1, 120),
  language: Lang,
  intent: text(1, 60),
  volume: marketingKnown(MarketingRange),
  rivalPresence: text(1, 60),
  page: text(1, 120),
});

const Keywords = marketingSection({
  terms: marketingTable(Keyword, { min: 1 }),
  gaps: marketingTextList(),
  negatives: marketingTable(z.strictObject({
    term: text(1, 80),
    reason: text(1, 200),
  }), { min: 1 }),
  localModifiers: marketingTextList(120),
  seasonalTerms: marketingTextList(120),
});

const Phrase = z.strictObject({
  phrase: text(1, 300),
  kind: z.enum(["trigger", "anxiety", "deciding-factor"]),
  source: text(1, 200),
});

const VoiceOfCustomer = marketingSection({
  phrases: marketingTable(Phrase, { min: 1 }),
  arabicWords: marketingTextList(80),
  englishWords: marketingTextList(80),
  avoidedWords: marketingTextList(200),
});

const Obstacle = z.strictObject({
  obstacle: text(1, 300),
  evidence: text(1, 400),
});

const Diagnosis = marketingSection({
  obstacles: marketingTable(Obstacle, { min: 1, max: 3 }),
  match: marketingTextList(),
  differ: marketingTextList(),
  avoid: marketingTextList(),
  actions: marketingTextList(),
});

const AllowedClaim = z.strictObject({
  claim: text(1, 300),
  proof: text(1, 300),
});

const BarredClaim = z.strictObject({
  claim: text(1, 300),
  ruleSource: marketingKnown(text(1, 300)),
});

const ClaimsLimits = marketingSection({
  allowed: marketingTable(AllowedClaim, { min: 1 }),
  barred: marketingTable(BarredClaim, { min: 1 }),
  approval: z.strictObject({
    route: text(1, 300),
    regulator: marketingKnown(text(1, 200)),
    leadTime: MarketingMeasure,
  }),
  claimSignOff: MarketingPerson,
  complianceOwner: marketingKnown(MarketingPerson),
});

const MethodLimits = marketingSection({
  methods: marketingTextList(),
  sampleSize: MarketingMeasure,
  dateRange: z.strictObject({ from: IsoDate, to: IsoDate }),
  toolLimits: marketingKnown(marketingProse(600)),
  estimated: marketingTextList(),
  wouldChange: marketingTextList(),
});

/** The body of the research dossier, one key per template section. */
export const MarketingResearchDossierBody = z.strictObject({
  summary: Summary,
  companyOffer: CompanyOffer,
  funnelBaseline: FunnelBaseline,
  marketDemand: MarketDemand,
  audience: Audience,
  competitors: Competitors,
  keywords: Keywords,
  voiceOfCustomer: VoiceOfCustomer,
  diagnosis: Diagnosis,
  claimsLimits: ClaimsLimits,
  methodLimits: MethodLimits,
});
export type MarketingResearchDossierBody =
  z.infer<typeof MarketingResearchDossierBody>;

/** The whole research dossier: frame and body. */
export const MarketingResearchDossier =
  marketingArtifact("research-dossier", MarketingResearchDossierBody);
export type MarketingResearchDossier =
  z.infer<typeof MarketingResearchDossier>;

/** Template heading -> body key. */
export const MARKETING_RESEARCH_DOSSIER_SECTIONS = {
  "Summary": "summary",
  "Company and offer": "companyOffer",
  "Funnel baseline": "funnelBaseline",
  "Market and demand": "marketDemand",
  "Audience": "audience",
  "Competitors": "competitors",
  "Keywords": "keywords",
  "Voice of customer": "voiceOfCustomer",
  "Diagnosis and implications": "diagnosis",
  "Claims limits": "claimsLimits",
  "Method and limits": "methodLimits",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_RESEARCH_DOSSIER_HEADER = [] as const;
