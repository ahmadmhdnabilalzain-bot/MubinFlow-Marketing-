// The one table of held rows: for each kind, what the task asks of the
// manager and which declared answers the row takes. A plain yes is none
// of them.
import type {
  MarketingAlarm, MarketingAlarmReply, MarketingHeldKind,
} from "@payroll/contract";

export type MarketingHeldDo = MarketingAlarmReply["do"];

/** What each declared answer does, as the task tells it. */
const EFFECT: Readonly<Record<MarketingHeldDo, string>> = {
  "ask-again": "that side is asked once, now",
  rule: "your words go whole to the side that owes the work, as a ruling",
  "hand-over": "your words are what was missing, and are filed",
  stop: "the work stays held and nobody is asked again",
  "send-up": "the operations manager answers instead",
};

const BOTH: readonly MarketingHeldDo[] = ["ask-again", "rule"];

/** The answers of each kind beside "stop" and "send-up". */
export const MARKETING_HELD_ANSWERS: Readonly<
  Record<MarketingHeldKind, readonly MarketingHeldDo[]>> = {
  consult: BOTH,
  "side-no": BOTH,
  "build-unclear": BOTH,
  team: BOTH,
  support: ["ask-again"],
  "act-owed": BOTH,
  "client-words": ["hand-over", "ask-again"],
  "order-row": BOTH,
  stuck: ["ask-again"],
  shelf: BOTH,
  "gate-silent": BOTH,
  "writer-owes": BOTH,
};

/** The declared answers of a row by `by`: only the account manager
 * sends a matter up. */
export const marketingHeldAllowed = (kind: MarketingHeldKind,
  by: string): readonly MarketingHeldDo[] => [
  ...MARKETING_HELD_ANSWERS[kind], "stop",
  ...by === "account-manager" ? ["send-up" as const] : []];

const HAS_WORDS = /[\p{L}\p{N}]/u;

/** Why this answer does not answer the row; null where it does. */
export function marketingHeldUnanswered(a: MarketingAlarm,
  by: string, words: string,
  reply: MarketingAlarmReply | undefined): string | null {
  if (a.held === undefined) return null;
  const takes = marketingHeldAllowed(a.held, by);
  const why = reply === undefined ? "it names no `reply`"
    : !takes.includes(reply.do) ? `this row takes no "${reply.do}"`
      : HAS_WORDS.test(words) ? null : "it has no words";
  return why === null ? null : `nothing was recorded: ${why}. This row `
    + `takes ${takes.map((d) => `{"do":"${d}"}`).join(", ")}`;
}

/** The answers, one example each, for the row's task. */
export function marketingHeldExamples(a: MarketingAlarm,
  by: string): string {
  const example = (d: MarketingHeldDo) => `{"kind":"${a.kind}",`
    + `"subject":"${a.subject}","answer":{"kind":"action",`
    + `"words":"<your own words>","reply":{"do":"${d}"}}}: ${EFFECT[d]}`;
  return marketingHeldAllowed(a.held!, by).map(example).join("; ");
}
