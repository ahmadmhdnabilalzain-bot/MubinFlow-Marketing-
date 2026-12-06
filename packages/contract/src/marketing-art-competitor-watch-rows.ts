import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingCount,
  MarketingMeasure,
  marketingKnown,
  marketingProse,
} from "./marketing-fields";

const Source = z.string().regex(/^S\d+$/);
const Change = z.enum(["up", "down", "new", "ended", "no-change"]);
const Trend = z.enum(["up", "down", "no-reliable-change"]);

/** A rival of the watch: kept, added, dropped or on the watch list. */
export const MarketingWatchRival = z.strictObject({
  rival: text(1, 80),
  status: z.enum(["kept", "added", "dropped", "watch-list"]),
  reason: text(1, 200),
  /** The rival's own website, if it has one: a public page of it may be
   * looked at by `site_look` once this document is signed. */
  website: z.httpUrl().optional(),
});

/** An entrant noticed this month and where it was seen. */
export const MarketingWatchEntrant = z.strictObject({
  entrant: text(1, 80),
  seen: text(1, 300),
});

/** What one rival published on one platform in the month. */
export const MarketingWatchPost = z.strictObject({
  rival: text(1, 80),
  platform: text(1, 60),
  posts: MarketingCount,
  themes: text(1, 200),
  formats: text(1, 200),
  response: text(1, 300),
  readOn: IsoDate,
  readsAs: marketingProse(500),
});

/** What one advert library shows in the UAE, and what it does not. */
export const MarketingWatchLibrary = z.strictObject({
  library: text(1, 80),
  showsInUae: marketingKnown(text(1, 400)),
  notShown: text(1, 300),
  verifiedOn: IsoDate,
  source: Source,
});

const Running = z.strictObject({
  rival: text(1, 80),
  library: text(1, 80),
  activeAds: MarketingCount,
  newThisMonth: MarketingCount,
  offers: text(1, 300),
  formats: text(1, 200),
  longestRun: MarketingMeasure.refine((m) => m.unit === "days",
    { message: "the longest run is in days" }),
  leadsTo: text(1, 300),
});

const NoneFound = z.strictObject({
  rival: text(1, 80),
  library: text(1, 80),
  noneFound: text(1, 300),
  readOn: IsoDate,
});

/** What one rival runs in one library: counts, or "none found". */
export const MarketingWatchAds = z.union([Running, NoneFound]);

/** What changed in one rival's offer or price. */
export const MarketingWatchOffer = z.strictObject({
  rival: text(1, 80),
  item: text(1, 120),
  lastMonth: text(1, 120),
  thisMonth: text(1, 120),
  change: Change,
  page: text(1, 160),
  readOn: IsoDate,
});

/** A brand's rating and reviews on one platform, the client included. */
export const MarketingWatchReputation = z.strictObject({
  brand: text(1, 120),
  platform: text(1, 80),
  rating: MarketingMeasure,
  reviews: MarketingCount,
  ratingChange: MarketingMeasure,
  newReviews: MarketingCount,
  themes: text(1, 300),
});

/** A brand's share of search this month and last. */
export const MarketingWatchShare = z.strictObject({
  brand: text(1, 80),
  thisMonth: MarketingMeasure,
  lastMonth: MarketingMeasure,
  direction: Trend,
});

/** Who appears for a head term, and where the client stands. */
export const MarketingWatchHeadTerm = z.strictObject({
  headTerm: text(1, 120),
  language: Lang,
  ranksOrganically: text(1, 160),
  runsAds: text(1, 160),
  client: text(1, 120),
});

/** One decision for one named agent this month. */
export const MarketingWatchDecision = z.strictObject({
  kind: z.enum(["match", "differ", "avoid", "test"]),
  for: MarketingAgentId,
  decision: marketingProse(500),
  evidence: text(1, 400),
  by: IsoDate,
});

/** A page that forbids automated reading, and how it was handled. */
export const MarketingWatchHandled = z.strictObject({
  page: text(1, 160),
  handled: z.enum(["read-by-person", "left-out"]),
  why: text(1, 300),
});
