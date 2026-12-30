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
import {
  marketingOrderAsk, marketingSaysNone, marketingServiceWaits,
} from "./service-order";

/** A line that a "none" cannot close: the service needs the thing. */
export type MarketingIntakeAsked = MarketingIntakeQuestion
  & { waitsFor?: string };

const NOTHING = { logo: false, site: false };

/** The line that records `field`, or none. */
export function marketingIntakeLine(service: MarketingIntakeService,
  field: string): MarketingIntakeAsked | undefined {
  const q = marketingIntakeSet(service).stages.flatMap((s) => s.questions)
    .find((x) => x.field === field);
  return q && field === "logoFiles"
    && marketingServiceWaits(service, NOTHING).includes("logo")
    ? { ...q, waitsFor: service } : q;
}

const bare = (s: string) => s.normalize("NFC").toLowerCase()
  .replace(/[\s.!,?\u061b\u060c]+$/g, "").trim();
const NO = ["no", "nope", "no thanks", "\u0644\u0627"];
const YES = new RegExp("^(yes|no|sure|ok|okay|yeah|yep)([ ,]+(we|they|i|it|"
  + "do|does|is|are|have|has|sure|of course|please|thanks?))*$");
/** Words that put the answer off or say they have none to give yet. */
const LATER = new RegExp("^((later|maybe|perhaps|tbd|not yet|not sure|"
  + "not now|don't know|do not know|i don't know|i do not know|i'm not "
  + "sure|to be (decided|confirmed))\\b.*|(i|we)('ll| will) (send|tell|"
  + "share|give|check|let)\\b.*|\u0644\u0627\u062d\u0642\u0627.*|"
  + "\u0644\u0627 \u0623\u0639\u0631\u0641.*)$");
/** A whole answer that says nothing never closes a line. */
const THIN = new RegExp("^(we(('|\u2019)?ll| will) see|good|as usual|"
  + "the usual|as before|normal|whatever|you know( .{0,20})?)$");
const PENDING = new RegExp("\\b(in (the )?process|applied|pending|not "
  + "(yet )?(issued|received)|being (issued|processed))\\b");
const DECIDE = new RegExp("\\b(you (can |may )?decide|up to you|your "
  + "(choice|call)|whatever you (think|like|want|prefer)|as you (like|"
  + "wish))\\b");
const REFUSE = /^((i|we) )?(refuse|won't|will not)\b/;

/** Why this answer does not close the line; nothing when it does. */
export function marketingLineRefusal(q: MarketingIntakeAsked,
  value: string): string | undefined {
  const v = bare(value);
  if (q.waitsFor !== undefined && marketingSaysNone("logo", v)) {
    return `"${q.field}" stays open. ${marketingOrderAsk(q.waitsFor,
      NOTHING)} Tell the client this in plain words, keep every answer `
      + "they have given, and start the logo questions now";
  }
  if (!/[\p{L}\p{N}]/u.test(v)) return `"${q.field}" has no answer in it`;
  if (q.free === true) return undefined;
  if (LATER.test(v)) {
    return `"${q.field}" stays open: the client will say later, and the `
      + "order waits for it; say what to come back with";
  }
  if (q.field === "licence" && PENDING.test(v)) {
    return `"licence" stays open: the order waits for the licence; tell the `
      + "client to come back with it";
  }
  if (THIN.test(v)) {
    return `"${q.field}" is not answered yet: say what is missing and ask `
      + "again";
  }
  if (DECIDE.test(v)) {
    return q.answer === "taste" ? `"${q.field}": make the choice, tell the `
      + "client, and record the choice they confirm"
      : `"${q.field}": "you decide" never settles this; ask for it`;
  }
  if (REFUSE.test(v) || (q.answer === "consent" && NO.includes(v)
    && q.mayRefuse !== true)) {
    return `"${q.field}": the client has not agreed: it stays open; say `
      + "why it is needed";
  }
  const yes = MARKETING_YES_WORDS.map(bare).includes(v) || YES.test(v);
  const dashed = v.replace(/\s+/g, "-");
  if (q.oneOf && q.oneOf.filter((c) => dashed.includes(c)).length !== 1) {
    return `"${q.field}" is one of ${q.oneOf.join(", ")}: say which you `
      + "recommend and why, and record their pick";
  }
  if (v.split(/\s+/).length < (q.minWords ?? 0)) {
    return `"${q.field}" needs the whole story: ask deeper until a `
      + "stranger could write that page from it";
  }
  if (q.answer === "fact" && (yes || NO.includes(v)
    || (q.oneAtLeast === true && /^(none|nothing)$/.test(v)))) {
    return `"${q.field}" needs ${q.inHand}; a yes or no alone is not it`;
  }
  return undefined;
}

/** A profile, a chat link or a map is not a website of their own. */
const NOT_OWN = new RegExp("(^|\\.)(instagram|facebook|fb|tiktok|linkedin|"
  + "youtube|snapchat|twitter|x|linktr|wa|whatsapp|google|goo)\\.[a-z.]+$");
const NOT_LIVE = /^(none|no|not)\b|\bnot (yet )?live\b|\bwill (buy|get)\b/;

const HOST = new RegExp("(?<![@\\p{L}\\p{N}.-])(?:https?://)?(?:www\\.)?"
  + "([\\p{L}\\p{N}-]+(?:\\.[\\p{L}\\p{N}-]+)*\\.\\p{L}{2,})(?:/\\S*)?", "gu");

/** Whether the words give a website of the client's own that is up. */
function ownSite(value: string): boolean {
  const v = value.trim().toLowerCase();
  if (NOT_LIVE.test(v)) return false;
  const hosts = v.matchAll(HOST);
  return [...hosts].some((m) => !NOT_OWN.test(m[1]!));
}

const has = (v: string, word: string) => (word.length < 3
  ? new RegExp(`\\b${word.trim()}\\b`).test(v) : v.includes(word));

/** Whether the line's own condition leaves it out: the sector needs no
 * permit, or a line the client has answered says it does not apply. */
export function marketingLineSkipped(st: Pick<MarketingIntakeChatState,
  "service" | "sector" | "floor">, q: MarketingIntakeQuestion): boolean {
  const rule = q.skipIf;
  if (rule === undefined) return false;
  if ("sector" in rule) {
    return st.sector !== undefined && !q.requiredFor?.includes(st.sector);
  }
  const at = st.floor[rule.line];
  if (at?.said === undefined) return false;
  if ("address" in rule) {
    return ownSite(at.value) === rule.address;
  }
  // "no Arabic" names what they do not take
  const v = bare(at.value).replace(/\b(no|not|without) \S+/g, "");
  if (rule.is !== undefined) return v.startsWith(rule.is);
  return rule.lacks?.every((w) => !has(v, w)) === true;
}

/** Every line this order needs, by field. */
function needed(st: Pick<MarketingIntakeChatState, "service" |
  "sector" | "floor">): string[] {
  const set = marketingIntakeSet(st.service);
  const all = set.stages.flatMap((s) => s.questions)
    .filter((q) => q.field !== undefined).map((q) => q.field!);
  return [...new Set([...all, ...MARKETING_CHAT_ASKED,
    ...marketingIntakeFieldsFor(set, st.sector)])].filter((f) => {
    const q = marketingIntakeLine(st.service, f);
    return q === undefined || !marketingLineSkipped(st, q);
  });
}

/** The lines with no answer and no rule that leaves them out. */
export function marketingLinesMissing(st: MarketingIntakeChatState):
string[] {
  return needed(st).filter((f) => st.floor[f] === undefined);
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
    ...(st.assetsMissing === undefined ? ["assets"] : []),
    ...(d?.confirmedAt === undefined || d.confirmedSha256 !== d.sha256
      ? ["deliverables"] : [])])];
}

/** True where `now` owes an answer that `was` had in hand, the client's
 * confirmation included. */
export function marketingAnswerLost(was: MarketingIntakeChatState,
  now: MarketingIntakeChatState): boolean {
  const owed = (st: MarketingIntakeChatState) => [...marketingIntakeOpen(st),
    ...(st.confirmedAt ? [] : ["confirmation"])];
  const had = new Set(owed(was));
  return owed(now).some((f) => !had.has(f));
}

/** The floor after lines changed: what a changed line touches opens
 * again, and what hangs on those in turn. */
export function marketingReopened(service: MarketingIntakeService,
  was: MarketingIntakeChatState["floor"],
  now: MarketingIntakeChatState["floor"], given: ReadonlySet<string>):
{ floor: MarketingIntakeChatState["floor"]; opened: string[] } {
  const floor = { ...now };
  const opened: string[] = [];
  const queue = Object.entries(now).filter(([f, at]) =>
    was[f] !== undefined && was[f].value !== at.value).map(([f]) => f);
  for (const field of queue) {
    for (const t of marketingIntakeLine(service, field)?.touches ?? []) {
      if (floor[t] === undefined || given.has(t)) continue;
      delete floor[t];
      opened.push(t);
      queue.push(t);
    }
  }
  return { floor, opened };
}
