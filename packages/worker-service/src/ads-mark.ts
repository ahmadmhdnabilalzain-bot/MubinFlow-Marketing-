// The version of an ad as a page shows it: what an approval is bound to,
// and whether the ad is being changed.
import { createHash } from "node:crypto";
import type { AdsAct, AdsCreative } from "./ads-ports";
import type { AdsState } from "./ads-order";

/** The mark of one ad's words, media and round of change. */
export const adMark = (c: AdsCreative, rounds: number): string =>
  createHash("sha256").update(JSON.stringify([rounds, c.text,
    c.search ?? null, c.media ?? null,
    ...(c.film ? [c.film] : [])])).digest("hex").slice(0, 16);

/** Whether an approval is still of the ad as it is now: a remake that
 * died before its status was reset is not approved. */
export const approvedStill = (c: AdsState["creatives"][string]): boolean =>
  c.status !== "approved" || c.approvedMark === undefined
  || c.approvedMark === adMark(c.creative, c.rounds);

/** An ad no longer what was approved waits for the client again. */
export function dropMoved(s: AdsState, at: string): string[] {
  const moved: string[] = [];
  for (const c of Object.values(s.creatives)) {
    if (approvedStill(c)) continue;
    moved.push(c.creative.id);
    Object.assign(c, { status: "shown", shownAt: at });
    delete c.how;
    delete c.told;
    delete c.approvedMark;
  }
  return moved;
}

/** A change is asked for and not yet taken up, or is being written. */
export const adChanging = (s: AdsState, acts: AdsAct[], id: string):
  boolean => s.creatives[id]?.status === "rewriting" || acts.some((a) =>
  a.kind === "revise" && a.creative === id && !s.seenActs.includes(a.id));
