import { z } from "zod";
import {
  MarketingCalendarMonth,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingTextList } from "./marketing-fields-b2";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingWatchAds,
  MarketingWatchDecision,
  MarketingWatchEntrant,
  MarketingWatchHandled,
  MarketingWatchHeadTerm,
  MarketingWatchLibrary,
  MarketingWatchOffer,
  MarketingWatchPost,
  MarketingWatchReputation,
  MarketingWatchRival,
  MarketingWatchShare,
} from "./marketing-art-competitor-watch-rows";

const Body = z.strictObject({
  period: MarketingCalendarMonth,
  summary: marketingProse(1000),
  setWatched: marketingSection({
    rivals: marketingTable(MarketingWatchRival, { min: 1 }),
    newEntrants: marketingTable(MarketingWatchEntrant),
  }),
  whatTheyPublished: marketingTable(MarketingWatchPost, { min: 1 }),
  whatTheyAdvertised: marketingSection({
    libraries: marketingTable(MarketingWatchLibrary, { min: 1 }),
    ads: marketingTable(MarketingWatchAds, { min: 1 }),
  }),
  offersAndPrices: marketingTable(MarketingWatchOffer, { min: 1 }),
  reputation: marketingTable(MarketingWatchReputation, { min: 1 }),
  search: marketingSection({
    basis: marketingProse(400),
    shareOfSearch: marketingTable(MarketingWatchShare, { min: 1 }),
    headTerms: marketingTable(MarketingWatchHeadTerm, { min: 1 }),
  }),
  implications: marketingSection({
    decisions: marketingTable(MarketingWatchDecision, { min: 3, max: 5 }),
    overReading: marketingTextList(400),
  }),
  methodAndLimits: marketingSection({
    sourcesVisited: marketingTextList(300),
    notSeen: marketingTextList(300),
    pagesHandled: marketingTable(MarketingWatchHandled),
  }),
});

/** The body of the monthly competitor watch, one key per section. */
export const MarketingCompetitorWatchBody = Body;
export type MarketingCompetitorWatchBody = z.infer<typeof Body>;

/** The whole monthly competitor watch: frame and body. */
export const MarketingCompetitorWatch =
  marketingArtifact("competitor-watch", MarketingCompetitorWatchBody);
export type MarketingCompetitorWatch = z.infer<typeof MarketingCompetitorWatch>;

/** Template heading -> body key. */
export const MARKETING_COMPETITOR_WATCH_SECTIONS = {
  "Summary": "summary",
  "Set watched": "setWatched",
  "What they published": "whatTheyPublished",
  "What they advertised": "whatTheyAdvertised",
  "Offers and prices": "offersAndPrices",
  "Reputation": "reputation",
  "Search": "search",
  "Implications": "implications",
  "Method and limits": "methodAndLimits",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COMPETITOR_WATCH_HEADER = ["period"] as const;
