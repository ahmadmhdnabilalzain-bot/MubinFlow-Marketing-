// The check of a guide as a talk (LEDGER 4mb, channel build-review):
// the reviewer alone confirms, on the drafter's own words; after three
// refusals the manager above both rules and each confirms or not. Every
// seat's words come from its own call; none is written here.
import {
  marketingTalkEvent, marketingTalkForced, marketingTalkUp,
  marketingTalkVerdict, type MarketingTalk, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import {
  MARKETING_BUILD_MAKER, MARKETING_BUILD_REVIEWER,
} from "@payroll/marketing/marketing";

export type GuideTalk = { id: string; client: string; at: string };

/** A seat's call with its words, asked once more where it gave none. */
export async function guideSaid<T extends { said: string }>(who: string,
  call: () => Promise<T>): Promise<T | Error> {
  for (let n = 0; n < 2; n += 1) {
    const got = await call();
    if (got.said?.trim()) return got;
  }
  return new GuideMute(`the ${who} gave no words of its own`);
}

export class GuideMute extends Error {}

/** The talk after the reviewer's reading of a handed guide. */
export const guideJudged = (was: MarketingTalk | undefined,
  i: GuideTalk, v: { drafted: string; said: string; passed: boolean;
    found: string }) => marketingTalkVerdict(was, { id: i.id,
  client: i.client, channel: "build-review", at: i.at,
  opener: MARKETING_BUILD_REVIEWER, answerer: MARKETING_BUILD_MAKER,
  open: v.passed ? null : v.said, words: v.said, handed: v.drafted,
  mended: v.drafted, ...(v.passed ? {} : { found: v.found }) });

/** A round the reviewer never read (the draft or the call failed). */
export const guideFault = (was: MarketingTalk | undefined, fact: string,
  at: string) => was && marketingTalkEvent(was, MARKETING_BUILD_MAKER,
  fact, at);

/** The rounds are used and the talk is not confirmed: up it goes. */
export const guideRuled = (t: MarketingTalk, seats: MarketingTalkSeats,
  now: () => string, keep: (t: MarketingTalk) => Promise<void>) =>
  marketingTalkUp(marketingTalkForced(t), seats, now, keep);

/** What the manager rules on: the pages the guide cites, why no client's
 * words come into it, and the guide itself. */
export const guideSeen = (g: { provider: string; domain: string },
  draft: unknown, pages: readonly { url: string; text: string }[],
  findings: string) => ({
  brief: JSON.stringify({ setUpGuideFor: g.provider, domain: g.domain,
    pagesItCites: pages }),
  client: "A provider's set-up guide is used again for every client of "
    + "that provider: no client's words come into it.",
  work: draft === undefined ? `No draft was handed in: ${findings}`
    : JSON.stringify(draft) });
