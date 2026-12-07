import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingLooseMeasure,
  MarketingCount,
  MarketingMeasure,
  MarketingPercent,
  MarketingPerson,
  MarketingQuantity,
  marketingKnown,
  marketingKnownAsked as KA,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingRange, marketingTextList } from "./marketing-fields-b2";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingPlatform } from "./marketing-fields-b4b";
import {
  MarketingPublicHandle, MarketingPublicPostKind,
} from "./marketing-public-figures";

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
    date: KA(IsoDate),
    monthlyBudget: KA(Money),
    runRate: marketingKnown(MarketingMeasure),
    gap: marketingKnown(MarketingMeasure),
  }),
  bindingLimit: KA(z.strictObject({
    kind: z.enum(["capacity", "budget", "demand", "conversion"]),
    number: MarketingMeasure,
    reasoning: marketingProse(800),
  })),
  findings: marketingTable(Finding, { min: 3, max: 3 }),
  diagnosis: marketingProse(800),
});

const Product = z.strictObject({
  product: text(1, 120),
  priceAed: KA(Money),
  contributionAed: KA(Money),
});

const Capacity = z.strictObject({
  kind: z.enum(["staff", "sessions", "stock", "delivery"]),
  limit: KA(MarketingLooseMeasure),
  basis: text(1, 300),
});

const CompanyOffer = marketingSection({
  products: marketingTable(Product, { min: 1 }),
  capacityLimits: marketingTable(Capacity, { min: 1 }),
  salesProcess: z.strictObject({
    answeredBy: text(1, 300),
    responseTime: marketingKnown(MarketingMeasure),
    hours: marketingKnown(text(1, 200)),
  }),
  strengths: marketingTextList(),
  weaknesses: marketingTextList(),
});

const Stage = z.strictObject({
  stage: text(1, 120),
  volume: KA(z.number().min(0)),
  rate: KA(MarketingPercent),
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

const Volume = marketingKnown(z.number().min(0));

type Bounds = { low: unknown; high: unknown };
function lowAtMostHigh(r: Bounds, ctx: z.RefinementCtx) {
  if (typeof r.low === "number" && typeof r.high === "number"
    && r.low > r.high) {
    ctx.addIssue({ code: "custom", path: ["high"],
      message: "the low end is not above the high end" });
  }
}

const SearchTerm = z.strictObject({
  term: text(1, 120),
  language: Lang,
  low: Volume,
  high: Volume,
  source: text(1, 80),
}).superRefine(lowAtMostHigh);

const MarketDemand = marketingSection({
  servedMarket: text(1, 400),
  size: marketingKnown(z.strictObject({
    topDown: MarketingRange,
    bottomUp: MarketingRange,
  })),
  searchDemand: marketingTable(SearchTerm, { min: 1 }),
  seasonality: z.strictObject({
    monthlyIndex: z.array(z.number().min(0)).length(12),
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
    segment: text(1, 120),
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
  /** The rival's own website, if it has one: a public page of it may be
   * looked at by `site_look` once this document is signed. */
  website: z.httpUrl().optional(),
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

/** The stored reading a leader's figures rest on: the host recomputes
 * them from it, and refuses a figure that rests on none. */
const LeaderReading = z.strictObject({
  platform: MarketingPlatform,
  handle: MarketingPublicHandle,
  since: IsoDate,
  until: IsoDate,
});

const Figure = z.number().min(0);

/** One leader of the field, in figures, over 90 days. */
const Leader = z.strictObject({
  name: text(1, 120),
  reading: LeaderReading,
  followers: marketingKnown(z.number().int().min(0)),
  postsPerWeek: marketingKnown(Figure),
  byKind: z.array(z.strictObject({ kind: MarketingPublicPostKind,
    perWeek: Figure })).max(7),
  engagementPercent: marketingKnown(Figure),
  best: z.array(z.strictObject({ address: z.httpUrl(),
    what: text(1, 200) })).max(3),
  siteOffers: marketingKnown(text(1, 300)),
  /** The pages of its own that were looked at: home and a service
   * page (LEDGER 4bl). */
  looked: z.array(z.httpUrl()).max(6).optional(),
});

/** What a platform's line says where no source can read it now. */
export const MARKETING_LEADERS_NOT_READ =
  "figures not read: no source connected";

/** The open item that brings the strategist back when a source can. */
export const MARKETING_LEADERS_OPEN_ITEM =
  "read the leaders' figures when a source is connected";

/** A leader found on the web or in the maps source, with what its own
 * pages show: no figure of it was read. */
const Found = z.strictObject({
  name: text(1, 120),
  foundBy: z.enum(["web", "maps"]),
  siteShows: text(1, 300),
  looked: z.array(z.httpUrl()).max(6).optional(),
});

/** One business the search considered, and what became of it: the
 * trail that shows how the five were found (LEDGER 4bl). */
const Candidate = z.strictObject({
  name: text(1, 120),
  /** How far the search had widened when it was met. */
  step: z.enum(["speciality", "city", "country", "web"]),
  status: z.enum(["confirmed", "set-aside"]),
  /** Why it is a leader, or why it was set aside. */
  why: text(1, 200),
});

/** The five leaders of the client's field (LEDGER 4ax): in figures
 * where a source can read them now, found and described where not. */
const Leaders = marketingSection({
  field: text(1, 160),
  /** "no", or how the choice widened where fewer than five exist. */
  widened: marketingProse(300),
  table: marketingTable(Leader, { max: 8 }),
  found: marketingTable(Found, { max: 8 }),
  /** Every business considered, with what became of it. */
  trail: marketingTable(Candidate, { max: 80 }).optional(),
  /** One line for each platform no source can read now. */
  notRead: marketingTable(z.strictObject({
    platform: MarketingPlatform,
    line: z.literal(MARKETING_LEADERS_NOT_READ),
  }), { max: 11 }),
}).superRefine((l, ctx) => {
  if (l.table.length + l.found.length === 0) {
    ctx.addIssue({ code: "custom", path: ["found"],
      message: "name the leaders: in figures, or found with what their "
        + "own pages show" });
  }
});

const Competitors = marketingSection({
  set: marketingTable(Rival, { min: 1 }),
  leaders: Leaders.optional(),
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
  low: Volume,
  high: Volume,
  rivalPresence: text(1, 60),
  page: text(1, 120),
}).superRefine(lowAtMostHigh);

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
  ruleSource: text(1, 300),
});

const ClaimsLimits = marketingSection({
  allowed: marketingTable(AllowedClaim, { min: 1 }),
  barred: marketingTable(BarredClaim, { min: 1 }),
  approval: z.strictObject({
    route: text(1, 300),
    regulator: text(1, 300),
    leadTime: KA(MarketingMeasure),
  }),
  claimSignOff: KA(MarketingPerson),
  complianceOwner: KA(MarketingPerson),
});

const MethodLimits = marketingSection({
  methods: marketingTextList(),
  sampleSize: MarketingCount,
  dateRange: z.strictObject({ from: IsoDate, to: IsoDate }),
  toolLimits: marketingTable(z.strictObject({
    tool: text(1, 160),
    limits: text(1, 300),
  }), { min: 1 }),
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
