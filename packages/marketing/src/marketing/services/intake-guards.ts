// Every guard of the chat, in one list (LEDGER 5dq). One about wording
// sends an answer back once; said again or confirmed it is kept for the
// closing read. A must is the thing itself: no repeat and no yes keeps
// it, and the second time it is our team's row. A line with a list of
// names stores only those: said again, the closing read maps the
// client's words to one or leaves the line open. None locks a line.
import {
  marketingAnswerVague, MARKETING_POSITIONING_FIELDS,
  type MarketingIntakeQuestion,
} from "@payroll/contract";
import { marketingNamesRefusal } from "./intake-canon";
import {
  marketingBareNo, marketingBareNone, marketingKnowsNone,
  marketingOnlyPutOff, marketingPromised, marketingPutOff,
  marketingSaidPlain,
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

/** What a must is judged against: the sector, and whether a file of
 * theirs arrived. */
export type MarketingMustFacts = { sector?: string | undefined;
  files: boolean };

/** The logo files line's value once our logo is approved. */
export const MARKETING_OUR_LOGO = "our logo, which you approved";

type Guard = {
  name: string;
  kind: "wording" | "must";
  /** Read on a line that holds a name, and on a free line. */
  onNames?: boolean; onFree?: boolean;
  /** A must on what may be stored, decided by the closing read. */
  byReader?: boolean;
  /** Read only on what the chat records, not on a line by itself. */
  chatOnly?: boolean;
  /** `v` is the bare answer, `value` as it was given. */
  refuses: (q: MarketingIntakeAsked, v: string, value: string,
    facts?: MarketingMustFacts) => string | undefined;
};

export const MARKETING_PENDING = new RegExp("\\b(in (the )?process|"
  + "applied|pending|not "
  + "(yet )?(issued|received)|being (issued|processed))\\b"
  + "|قيد ال?(إصدار|اصدار|إجراء|اجراء)");
const DECIDE = new RegExp("\\b(you (can |may )?decide|up to you|your "
  + "(choice|call)|whatever you (think|like|want|prefer)|as you (like|"
  + "wish))\\b");
const REFUSE = /^((i|we) )?(refuse|won't|will not)\b/;
const ASKED = new Set<string>(MARKETING_POSITIONING_FIELDS);

// a bare no is not here: it may only be turning the question down
const NONE = [/^(none|nothing|nil)\b/,
  /^(no,? )?(we )?(have (none|no )|do not have|don't have|haven't )/,
  /^(no,? )?we've (none|no )/,
  /^no (trade )?licen[cs]e\b/,
  /^(لا يوجد|لا توجد|ما عند|ليس لدي|لا نملك|ما في)/u];

/** "We have none", however it is typed; "I" speaks for "we". */
const saysNone = (value: string) => {
  const v = marketingSaidPlain(value)
    .replace(/^((?:no,? )?)i(?='ve | )/, "$1we");
  return !/\p{Nd}/u.test(v) && !MARKETING_PENDING.test(v)
    && !marketingPromised(v) && NONE.some((p) => p.test(v));
};

/** A plain "we have none" to the licence: not one still coming. It is
 * an answer and not the thing, so our team has it at once. */
export const marketingPlainNone = (field: string, value: string) =>
  field === "licence" && saysNone(value);

export const MARKETING_GUARDS: readonly Guard[] = [
  // shuts only: what closes a needed licence is the reader's yes
  { name: "licence-held", kind: "must", refuses: (q, v, _value, f) =>
    f?.sector !== undefined && q.requiredFor?.includes(f.sector)
    && marketingPlainNone(q.field!, v)
      ? '"licence" stays open: your sector needs it, so give its number, '
        + "authority and end date" : undefined },
  { name: "logo-file", kind: "must", refuses: (q, _v, _value, f) =>
    q.field === "logoFiles" && q.waitsFor !== undefined && f !== undefined
    && !f.files
      ? '"logoFiles" stays open: only the files themselves close it; ask '
        + "them to attach the logo here" : undefined },
  { name: "consent", kind: "must", refuses: (q, v) => q.answer === "consent"
    && (REFUSE.test(v) || marketingBareNo(v) && q.mayRefuse !== true)
      ? `"${q.field}": the client has not agreed: it stays open; say why `
        + "it is needed" : undefined },
  { name: "vague", kind: "wording", chatOnly: true,
    refuses: (q, _v, value) => ASKED.has(q.field!)
    && marketingAnswerVague(value) ? `"${q.field}" is too general: say `
      + "what you have and ask for exactly what is missing, with two "
      + "answers from research" : undefined },
  { name: "promised", kind: "wording", onFree: true,
    refuses: (q, v) => q.free === true
    && marketingPromised(v) ? `"${q.field}" stays open: the client will `
      + "send them; say we can also start with our own direction, and if "
      + 'they accept, record "none"' : undefined },
  { name: "put-off", kind: "wording", onNames: true, refuses: (q, v) =>
    (q.named === true ? marketingOnlyPutOff : marketingPutOff)(v)
      ? `"${q.field}" stays open: the client will say later, and the `
        + "order waits for it; say what to come back with" : undefined },
  { name: "none", kind: "wording", onNames: true,
    refuses: (q, v) => q.answer !== "consent"
    && !marketingNoneFits(q) && (marketingBareNo(v) || marketingBareNone(v)
      || q.named === true && marketingKnowsNone(v))
    ? `"${q.field}" needs ${String(q.inHand)}; a yes or no alone is `
      + "not it" : undefined },
  { name: "pending", kind: "wording", refuses: (q, v) => q.field === "licence"
    && MARKETING_PENDING.test(v) ? `"licence" stays open: the order `
      + "waits for the licence; tell the client to come back with it"
      : undefined },
  { name: "says-nothing", kind: "wording",
    refuses: (q, v) => q.answer !== "consent"
    && !q.ruled && marketingSaysNothing(v) ? `"${q.field}" is not `
      + "answered yet: say what is missing and ask again" : undefined },
  { name: "you-decide", kind: "wording", onNames: true,
    refuses: (q, v) => !DECIDE.test(v) ? undefined
    : q.answer === "taste" ? `"${q.field}": make the choice, tell the `
      + "client, and record the choice they confirm"
      : `"${q.field}": "you decide" never settles this; ask for it` },
  { name: "refusal", kind: "wording", onNames: true,
    refuses: (q, v) => REFUSE.test(v)
    ? `"${q.field}": the client has not agreed: it stays open; say why `
      + "it is needed" : undefined },
  { name: "one-of", kind: "must", byReader: true, refuses: (q, v) => {
    const dashed = v.replace(/\s+/g, "-");
    return q.oneOf && q.oneOf.filter((c) => dashed.includes(c)).length !== 1
      ? `"${q.field}" is one of ${q.oneOf.join(", ")}: say which you `
        + "recommend and why, and record their pick" : undefined;
  } },
  { name: "too-short", kind: "wording", refuses: (q, v) =>
    v.split(/\s+/).length < (q.minWords ?? 0) ? `"${q.field}" needs the `
      + "whole story: ask deeper until a stranger could write that page "
      + "from it" : undefined },
  { name: "names", kind: "must", byReader: true,
    refuses: (q, _v, value) => q.ruled
    ? marketingNamesRefusal(q.field!, value) : undefined },
];

/** The must this value does not meet, if any. */
export function marketingMust(q: MarketingIntakeAsked, v: string,
  value: string, facts?: MarketingMustFacts): string | undefined {
  for (const g of MARKETING_GUARDS) {
    const why = g.kind === "must" && !g.byReader
      && g.refuses(q, v, value, facts);
    if (why) return why;
  }
  return undefined;
}

/** Why this value is none of the names its line may hold, if so. */
export function marketingListed(q: MarketingIntakeAsked, v: string,
  value: string): string | undefined {
  if (q.free === true || q.named === true) return undefined;
  for (const g of MARKETING_GUARDS) {
    const why = g.byReader && g.refuses(q, v, value);
    if (why) return why;
  }
  return undefined;
}

/** A legal name, the approver or the opening hours left to us, or
 * refused: never kept by repeating it; the closing read decides. */
export const marketingDodged = (field: string, v: string) =>
  (field === "legalName" || field === "approver" || field === "hours")
  && (DECIDE.test(v) || REFUSE.test(v));

/** The first wording guard that sends this answer back, if any. */
export function marketingGuarded(q: MarketingIntakeAsked,
  v: string, value: string, chat: boolean): string | undefined {
  for (const g of MARKETING_GUARDS) {
    if (g.kind !== "wording" || g.chatOnly === true && !chat) continue;
    if (q.free === true && g.onFree !== true) continue;
    if (q.named === true && g.onNames !== true) continue;
    const why = g.refuses(q, v, value);
    if (why) return why;
  }
  return undefined;
}
