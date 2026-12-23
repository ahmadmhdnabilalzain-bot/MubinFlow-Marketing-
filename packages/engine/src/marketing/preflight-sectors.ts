// The sectors a client record declares, read against the policy data:
// only a listed sector asks for an authority's approval (Executive
// Regulation Art. 33 item 10), a banned one is barred, and one we do
// not know goes to a person with the reason.
import type {
  MarketingPreflightFinding, MarketingPreflightHit,
} from "./preflight-common";
import {
  MARKETING_APPROVAL_SECTORS, MARKETING_BANNED_SECTORS,
  MARKETING_OPEN_SECTORS, MARKETING_PERSON_SECTORS,
  MARKETING_SECTOR_ALIASES,
} from "./preflight-words-more";

const LISTS = { banned: MARKETING_BANNED_SECTORS,
  approval: MARKETING_APPROVAL_SECTORS, person: MARKETING_PERSON_SECTORS };

/** A sector's name as the policy data writes it. */
export function marketingSectorOf(name: string): string {
  const key = name.trim().toLowerCase();
  return MARKETING_SECTOR_ALIASES[key] ?? key;
}

/** The declared sectors that sit on one of the lists. */
export function marketingDeclaredHits(declared: readonly string[],
  kind: keyof typeof LISTS): MarketingPreflightHit[] {
  return declared.map(marketingSectorOf).flatMap((s) => {
    const listed = LISTS[kind].find((e) => e.topic === s);
    return listed === undefined ? [] : [{
      entry: { term: s, lang: "en" as const, topic: s,
        source: "client record" },
      place: { start: 0, end: 0, excerpt: "(client record)" } }];
  });
}

/** A hold for each declared sector that no list knows. */
export function marketingUnknownSectors(declared: readonly string[]):
  MarketingPreflightFinding[] {
  const known = new Set([...MARKETING_OPEN_SECTORS,
    ...Object.values(LISTS).flat().map((e) => e.topic)]);
  return declared.filter((s) => !known.has(marketingSectorOf(s)))
    .map((s) => ({ rule: "sector-unknown", source: "client record",
      reason: `The client record names the sector "${s}", which the `
        + "policy data does not list: a person decides whether it needs "
        + "an authority's approval." }));
}
