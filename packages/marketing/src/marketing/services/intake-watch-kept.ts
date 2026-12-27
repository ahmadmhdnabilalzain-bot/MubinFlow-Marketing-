// What the watch keeps on its talk between ticks, so that nothing is
// bought twice and a seat that gave nothing is asked on the common clock.
import {
  marketingTalkOnRuling, marketingTalkWakeSlot, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingSupportWords } from "./support-words";

const FAILED = "watch-after failed";
const DRAFT = "watch-after draft: ";
const PASSED = "watch-after passed: ";

/** A line not yet in the chat; `turn` is how long the chat then was. */
export type MarketingWatchLine = MarketingSupportWords & {
  lang: "en" | "ar"; turn: number; said?: string; passed?: boolean };

const notes = (t: MarketingTalk) => t.turns.filter((x) =>
  x.kind === "event");

/** The last line drafted and not yet in the chat. */
export function marketingWatchKept(t: MarketingTalk):
  MarketingWatchLine | undefined {
  const x = notes(t).filter((y) => y.text.startsWith(DRAFT)
    || y.text.startsWith(PASSED)).at(-1);
  if (!x) return undefined;
  const passed = x.text.startsWith(PASSED);
  const json = x.text.slice((passed ? PASSED : DRAFT).length);
  return { ...JSON.parse(json) as MarketingWatchLine, passed };
}

export const marketingWatchKeep = (t: MarketingTalk,
  line: MarketingWatchLine, at: string): MarketingTalk =>
  marketingTalkOnRuling(t, line.passed ? t.asker : t.to,
    (line.passed ? PASSED : DRAFT) + JSON.stringify(line), at);

export const marketingWatchFailed = (t: MarketingTalk, at: string):
  MarketingTalk => marketingTalkOnRuling(t, t.to, FAILED, at);

/** False while the common clock says a failed asking is not yet due. A
 * word given since the failures starts it anew. */
export function marketingWatchDue(t: MarketingTalk, at: string): boolean {
  const from = t.turns.map((x) => x.kind === "ruling"
    || x.kind === "ask" || x.released === true).lastIndexOf(true);
  const failed = t.turns.slice(from + 1)
    .filter((x) => x.kind === "event" && x.text === FAILED);
  if (failed.length === 0) return true;
  return at >= marketingTalkWakeSlot(failed[0]!.at,
    failed.length > 1 ? failed.at(-1)!.at : undefined);
}
