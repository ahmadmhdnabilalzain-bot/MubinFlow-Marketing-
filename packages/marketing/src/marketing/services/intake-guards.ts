// Every word guard of the chat, in one list (LEDGER 5dq): each may send
// an answer back once, and the same answer said again or confirmed is
// kept for the closing read to judge by meaning. None can lock a line.
import {
  marketingAnswerVague, MARKETING_POSITIONING_FIELDS,
  type MarketingIntakeQuestion,
} from "@payroll/contract";
import { marketingNamesRefusal } from "./intake-canon";
import {
  marketingBareNo, marketingBareNone, marketingKnowsNone,
  marketingOnlyPutOff, marketingPromised, marketingPutOff,
  marketingSaysNothing,
} from "./intake-words";

/** A line that a "none" cannot close: the service needs the thing; and
 * one a skip rule reads, which holds only canonical names. */
export type MarketingIntakeAsked = MarketingIntakeQuestion
  & { waitsFor?: string; ruled?: boolean };

/** Lines where having none is a real answer: the list says which. */
export const marketingNoneFits = (q: MarketingIntakeAsked) =>
  q.free === true || q.takesNone === true || q.field === "assets"
  || q.records === "assets";

type Guard = {
  name: string;
  /** Read on a line that holds a name, and on a free line. */
  onNames?: boolean; onFree?: boolean;
  /** Read only on what the chat records, not on a line by itself. */
  chatOnly?: boolean;
  /** `v` is the bare answer, `value` as it was given. */
  refuses: (q: MarketingIntakeAsked, v: string, value: string) =>
    string | undefined;
};

const PENDING = new RegExp("\\b(in (the )?process|applied|pending|not "
  + "(yet )?(issued|received)|being (issued|processed))\\b");
const DECIDE = new RegExp("\\b(you (can |may )?decide|up to you|your "
  + "(choice|call)|whatever you (think|like|want|prefer)|as you (like|"
  + "wish))\\b");
const REFUSE = /^((i|we) )?(refuse|won't|will not)\b/;
const ASKED = new Set<string>(MARKETING_POSITIONING_FIELDS);

export const MARKETING_GUARDS: readonly Guard[] = [
  { name: "vague", chatOnly: true,
    refuses: (q, _v, value) => ASKED.has(q.field!)
    && marketingAnswerVague(value) ? `"${q.field}" is too general: say `
      + "what you have and ask for exactly what is missing, with two "
      + "answers from research" : undefined },
  { name: "promised", onFree: true, refuses: (q, v) => q.free === true
    && marketingPromised(v) ? `"${q.field}" stays open: the client will `
      + "send them; say we can also start with our own direction, and if "
      + 'they accept, record "none"' : undefined },
  { name: "put-off", onNames: true, refuses: (q, v) =>
    (q.named === true ? marketingOnlyPutOff : marketingPutOff)(v)
      ? `"${q.field}" stays open: the client will say later, and the `
        + "order waits for it; say what to come back with" : undefined },
  { name: "none", onNames: true, refuses: (q, v) => q.answer !== "consent"
    && !marketingNoneFits(q) && (marketingBareNo(v) || marketingBareNone(v)
      || q.named === true && marketingKnowsNone(v))
    ? `"${q.field}" needs ${String(q.inHand)}; a yes or no alone is `
      + "not it" : undefined },
  { name: "pending", refuses: (q, v) => q.field === "licence"
    && PENDING.test(v) ? `"licence" stays open: the order waits for the `
      + "licence; tell the client to come back with it" : undefined },
  { name: "says-nothing", refuses: (q, v) => q.answer !== "consent"
    && !q.ruled && marketingSaysNothing(v) ? `"${q.field}" is not `
      + "answered yet: say what is missing and ask again" : undefined },
  { name: "you-decide", refuses: (q, v) => !DECIDE.test(v) ? undefined
    : q.answer === "taste" ? `"${q.field}": make the choice, tell the `
      + "client, and record the choice they confirm"
      : `"${q.field}": "you decide" never settles this; ask for it` },
  { name: "refusal", refuses: (q, v) => REFUSE.test(v)
    || (q.answer === "consent" && marketingBareNo(v) && q.mayRefuse !== true)
    ? `"${q.field}": the client has not agreed: it stays open; say why `
      + "it is needed" : undefined },
  { name: "one-of", refuses: (q, v) => {
    const dashed = v.replace(/\s+/g, "-");
    return q.oneOf && q.oneOf.filter((c) => dashed.includes(c)).length !== 1
      ? `"${q.field}" is one of ${q.oneOf.join(", ")}: say which you `
        + "recommend and why, and record their pick" : undefined;
  } },
  { name: "too-short", refuses: (q, v) =>
    v.split(/\s+/).length < (q.minWords ?? 0) ? `"${q.field}" needs the `
      + "whole story: ask deeper until a stranger could write that page "
      + "from it" : undefined },
  { name: "names", refuses: (q, _v, value) => q.ruled
    ? marketingNamesRefusal(q.field!, value) : undefined },
];

/** The first guard that sends this answer back, if any. */
export function marketingGuarded(q: MarketingIntakeAsked,
  v: string, value: string, chat: boolean): string | undefined {
  for (const g of MARKETING_GUARDS) {
    if (g.chatOnly === true && !chat) continue;
    if (q.free === true && g.onFree !== true) continue;
    if (q.named === true && g.onNames !== true) continue;
    const why = g.refuses(q, v, value);
    if (why) return why;
  }
  return undefined;
}
