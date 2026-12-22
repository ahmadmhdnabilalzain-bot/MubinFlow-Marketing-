// The facts of a client brief, read one way (LEDGER 4ol): the creative
// director's judge is told what the brief holds as flat lists (business,
// facts, real results), and the agents who make the piece are told the
// same lists. Both come from this function, so a claim the judge scores
// as unsupported is one the maker was never given.
import type { MarketingClientBriefBody } from "./marketing-art-client-brief";
import {
  marketingFloorSectorOf, type MarketingFloorSector,
} from "./marketing-floor";
import { marketingPositioningLines } from "./marketing-positioning";

/** What the judge's brief file holds. */
export type MarketingBriefFacts = { business: string; facts: string[];
  results: string[] };

const isText = (x: unknown): x is string => typeof x === "string"
  && x.trim() !== "";
const lines = (label: string, v: unknown): string[] => {
  const list = Array.isArray(v) ? v.filter(isText) : isText(v) ? [v] : [];
  return list.length === 0 ? [] : [`${label}: ${list.join("; ")}`];
};

/** The business, its facts and its real results, from the brief's body
 * as stored. A value that is "not known" is left out, never guessed. */
export function marketingBriefFacts(body: Partial<
  MarketingClientBriefBody>): MarketingBriefFacts {
  const s = (body.snapshot ?? {}) as Record<string, unknown>;
  const h = (body.channelsAndHistory ?? {}) as Record<string, unknown>;
  return { business: isText(s["tradeName"]) ? s["tradeName"] : "",
    facts: [...lines("What the business does", s["business"]),
      ...lines("Services", s["serviceLines"]),
      ...lines("Markets", s["markets"]),
      ...lines("Business model", s["businessModel"]),
      ...lines("Revenue drivers", s["revenueDrivers"]),
      ...(body.positioning
        ? marketingPositioningLines(body.positioning) : [])],
    results: lines("Claimed result", h["claimedResults"]) };
}

/** The floor sector the brief's business falls in, read from its facts
 * (so that the judge and the maker are given that sector's guidelines);
 * null where the facts name none or name two alike: the general set
 * alone applies then. */
export const marketingBriefSector = (f: MarketingBriefFacts):
  MarketingFloorSector | null =>
  marketingFloorSectorOf([f.business, ...f.facts].join(" "));
