// The version of an ad as a page shows it: what an approval is bound to,
// and whether the ad is being changed.
import { createHash } from "node:crypto";
import type { AdsAct, AdsCreative } from "./ads-ports";
import type { AdsState } from "./ads-order";

/** The mark of one ad's words, media and round of change. */
export const adMark = (c: AdsCreative, rounds: number): string =>
  createHash("sha256").update(JSON.stringify([rounds, c.text,
    c.search ?? null, c.media ?? null,
    ...(c.film ? [c.film] : []),
    ...(c.site ? [c.site] : [])])).digest("hex").slice(0, 16);

/** A change is asked for and not yet taken up, or is being written. */
export const adChanging = (s: AdsState, acts: AdsAct[], id: string):
  boolean => s.creatives[id]?.status === "rewriting" || acts.some((a) =>
  a.kind === "revise" && a.creative === id && !s.seenActs.includes(a.id));
