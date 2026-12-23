// What the comment watch measures from the words and the earlier days
// of an order's own comments. Both word lists are recorded stand-ins
// (4sm) for a judged sentiment test; neither judges a reply.
import { spikeBaseline, type SpikeBaseline }
  from "../../engine/src/marketing/spike-detect";
import { COMPLAINT, PRAISE } from "./ads-reply-rules";
import type { AdsInbound } from "./ads-ports";

const HOUR = 3_600_000;
/** How far back the usual rate is read, and the least it may be read
 * from. [judgment] */
export const BASELINE_DAYS = 56;
export const BASELINE_MIN = { comments: 30, days: 7 } as const;
/** The newest hours are the ones being judged, never part of "usual". */
const WINDOW = 6;

/** "Never again will I miss this" says the opposite of "never again". */
const WON_BACK = /never again (will|would|shall) (i|we) (miss|skip)/gi;
const has = (list: readonly string[], text: string) => {
  const said = text.replace(WON_BACK, "").toLowerCase();
  return list.some((w) => said.includes(w));
};
export const recordedNegative = (text: string): boolean =>
  has(COMPLAINT, text);
/** Praise, and no complaint beside it: it never counts as a trigger. */
export const recordedPraise = (text: string): boolean =>
  has(PRAISE, text) && !recordedNegative(text)
  && !/\bnot (good|great|amazing)\b/i.test(text);

export function crisisBaseline(past: AdsInbound[], now: string,
  negative: (t: string) => boolean): SpikeBaseline | undefined {
  const end = Date.parse(now) - WINDOW * HOUR;
  const mine = past.filter((m) => Date.parse(m.at) < end);
  if (mine.length < BASELINE_MIN.comments) return undefined;
  const first = Math.min(...mine.map((m) => Date.parse(m.at)));
  const hours = Math.ceil((end - first) / HOUR);
  if (hours < BASELINE_MIN.days * 24) return undefined;
  const counts = new Array<number>(hours).fill(0);
  for (const m of mine) {
    const i = Math.floor((Date.parse(m.at) - first) / HOUR);
    counts[Math.min(i, hours - 1)]!++;
  }
  const bad = mine.filter((m) => negative(m.text)).length;
  return spikeBaseline(counts, bad / mine.length);
}
