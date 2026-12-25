// How a line of the intake list closes (LEDGER 5dq): with what counts
// as in hand, never with a bare yes or no where a fact is needed, never
// by our taking the client's answer for them. What a line is comes from
// its file (org/intake); this is only the rule.
import {
  MARKETING_CHAT_ASKED, type MarketingIntakeChatState,
  type MarketingIntakeQuestion, type MarketingIntakeService,
} from "@payroll/contract";
import {
  MARKETING_YES_WORDS, marketingIntakeFieldsFor, marketingIntakeSet,
} from "./intake-chat-sets";

/** The line that records `field`, or none. */
export const marketingIntakeLine = (service: MarketingIntakeService,
  field: string): MarketingIntakeQuestion | undefined =>
  marketingIntakeSet(service).stages.flatMap((s) => s.questions)
    .find((q) => q.field === field);

const bare = (s: string) => s.normalize("NFC").toLowerCase()
  .replace(/[\s.!,\u061b\u060c]+$/g, "").trim();
const NO = ["no", "nope", "no thanks", "\u0644\u0627"];
const LATER = new RegExp("^(later|not (yet|sure)( yet)?|tbd|to be "
  + "(decided|confirmed)|(i )?(do not|don't) know( yet)?|(i will|i'll) "
  + "(send|tell)( it| you)? later|\u0644\u0627\u062d\u0642\u0627|"
  + "\u0644\u0627 \u0623\u0639\u0631\u0641)$");
const DECIDE = /^(you decide|up to you|your choice|as you (like|wish))$/;

/** Why this answer does not close the line; nothing when it does. */
export function marketingLineRefusal(q: MarketingIntakeQuestion,
  value: string): string | undefined {
  const v = bare(value);
  if (LATER.test(v)) {
    return `"${q.field}" stays open: the client will say later, and the `
      + "order waits for it";
  }
  if (DECIDE.test(v) && q.answer !== "taste") {
    return `"${q.field}": "you decide" settles taste only; ask for it`;
  }
  const yes = MARKETING_YES_WORDS.map(bare).includes(v);
  if (q.answer === "consent") {
    return NO.includes(v) ? `"${q.field}": the client has not agreed: it `
      + "stays open" : undefined;
  }
  if (q.answer === "fact" && (yes || NO.includes(v))) {
    return `"${q.field}" needs ${q.inHand}; a yes or no alone is not it`;
  }
  return undefined;
}

/** Whether the line may be left out, and why not when it may not. */
export function marketingLineLeftOutRefusal(q: MarketingIntakeQuestion,
  sector: string | undefined): string | undefined {
  if (q.notNeeded === undefined) {
    return `"${q.field}" is always needed: it cannot be left out`;
  }
  if (sector !== undefined && q.requiredFor?.includes(sector)) {
    return `"${q.field}" is needed in this sector`;
  }
  return undefined;
}

/** Every line this order needs, by field. */
function needed(st: Pick<MarketingIntakeChatState, "service" |
  "sector">): string[] {
  const set = marketingIntakeSet(st.service);
  const all = set.stages.flatMap((s) => s.questions)
    .filter((q) => q.field !== undefined).map((q) => q.field!);
  return [...new Set([...all, ...MARKETING_CHAT_ASKED,
    ...marketingIntakeFieldsFor(set, st.sector)])];
}

/** The lines with no answer and no allowed reason to have none. */
export function marketingLinesMissing(st: MarketingIntakeChatState):
string[] {
  const out = new Set(st.notNeeded ?? []);
  return needed(st).filter((f) => st.floor[f] === undefined
    && !out.has(f));
}

/** Answers that need the client's own yes and hold no message of
 * theirs. */
const unsaid = (st: MarketingIntakeChatState): string[] =>
  Object.entries(st.floor).filter(([f, v]) => v.said === undefined
    && marketingIntakeLine(st.service, f)?.ownYes === true)
    .map(([f]) => f);

/** Every line not in hand: unanswered, read from the client's pages or
 * ours and not yet said by them, and the three records. Empty is the
 * only state in which a payment link may exist. */
export function marketingIntakeOpen(st: MarketingIntakeChatState):
string[] {
  const d = st.deliverables;
  return [...new Set([...marketingLinesMissing(st),
    ...Object.keys(st.prefilled ?? {}), ...unsaid(st),
    ...(st.benchmarks.length === 0 && st.directionPicked === undefined
      ? ["references"] : []),
    ...(st.assetsMissing === undefined ? ["assets"] : []),
    ...(d?.confirmedAt === undefined || d.confirmedSha256 !== d.sha256
      ? ["deliverables"] : [])])];
}

/** The floor after lines changed: what a changed line touches opens
 * again. */
export function marketingReopened(service: MarketingIntakeService,
  was: MarketingIntakeChatState["floor"],
  now: MarketingIntakeChatState["floor"], given: ReadonlySet<string>):
{ floor: MarketingIntakeChatState["floor"]; opened: string[] } {
  const floor = { ...now };
  const opened: string[] = [];
  for (const [field, at] of Object.entries(now)) {
    if (was[field] === undefined || was[field].value === at.value) continue;
    for (const t of marketingIntakeLine(service, field)?.touches ?? []) {
      if (floor[t] === undefined || given.has(t)) continue;
      delete floor[t];
      opened.push(t);
    }
  }
  return { floor, opened };
}
