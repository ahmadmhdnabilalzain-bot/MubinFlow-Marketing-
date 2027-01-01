// How a line of the intake list closes (LEDGER 5dq): with what counts
// as in hand, never with a bare yes or no where a fact is needed, never
// by our taking the client's answer for them. What a line is comes from
// its file (org/intake); this is only the rule.
import { marketingLogoFile } from "./intake-logo-file";
import {
  MARKETING_CHAT_ASKED, MARKETING_SECTORS, type MarketingIntakeChatState,
  type MarketingIntakeQuestion, type MarketingIntakeService,
} from "@payroll/contract";
import { marketingLineNames } from "./intake-canon";
import {
  marketingGuarded, marketingListed, marketingMust,
  MARKETING_OUR_LOGO, marketingNoneFits,
  type MarketingMustFacts, type MarketingIntakeAsked,
} from "./intake-guards";
import {
  marketingIntakeFieldsFor, marketingIntakeSet,
} from "./intake-chat-sets";
import {
  marketingOrderAsk, marketingSaysNone, marketingServiceWaits,
} from "./service-order";
import { marketingRulingStands } from "./intake-ruled";
import {
  marketingBareYes, marketingPutOff, marketingKnowsNone, marketingPromised,
  marketingSaidBare, marketingSaysAll,
} from "./intake-words";

export type { MarketingIntakeAsked };

const NOTHING = { logo: false, site: false };

/** The line that records `field`, or none. */
export function marketingIntakeLine(service: MarketingIntakeService,
  field: string): MarketingIntakeAsked | undefined {
  const all = marketingIntakeSet(service).stages.flatMap((s) => s.questions);
  const q = all.find((x) => x.field === field);
  if (!q) return q;
  const ruled = all.some((x) => x.skipIf && "line" in x.skipIf
    && x.skipIf.line === field);
  const waits = field === "logoFiles"
    && marketingServiceWaits(service, NOTHING).includes("logo");
  return { ...q, ...(ruled ? { ruled } : {}),
    ...(waits ? { waitsFor: service } : {}) };
}

/** A bare yes is never the fact; on a line that holds a name, "تمام"
 * may be the name itself. */
function bareYes(q: MarketingIntakeAsked, v: string, kept: boolean) {
  // a business may be called "Yes" or "Sure": said again, it is its name
  return q.answer !== "consent" && marketingBareYes(v)
    && !(q.field === "tradeName" && kept)
    && !(q.named === true && v === "تمام")
    ? `"${q.field}" needs ${String(q.inHand)}; a yes or no alone is `
      + "not it" : undefined;
}

/** What is stored: no idea where none is an answer is none. */
export const marketingLineValue = (q: MarketingIntakeAsked | undefined,
  v: string) => q !== undefined && marketingNoneFits(q)
  && (marketingKnowsNone(v)
    || (q.free === true && marketingPutOff(v) && !marketingPromised(v)))
  ? "none" : v;

/** Why this answer does not close the line; nothing when it does. */
export function marketingLineRefusal(q: MarketingIntakeAsked,
  value: string, kept = false, chat = false,
  facts?: MarketingMustFacts): string | undefined {
  const v = marketingSaidBare(value);
  if (q.waitsFor !== undefined && marketingSaysNone("logo", v)) {
    return `"${q.field}" stays open. ${marketingOrderAsk(q.waitsFor,
      NOTHING)} Tell the client this in plain words, keep every answer `
      + "they have given, and start the logo questions now";
  }
  if (!/[\p{L}\p{N}]/u.test(v)) return `"${q.field}" has no answer in it`;
  if (q.takesAll === true && marketingSaysAll(v)) return undefined;
  return bareYes(q, v, kept) ?? marketingMust(q, v, value, facts)
    ?? marketingListed(q, v, value)
    ?? (kept ? undefined : marketingGuarded(q, v, value, chat));
}

/** A profile, a chat link or a map is not a website of their own. */
const NOT_OWN = new RegExp("(^|\\.)(instagram|facebook|fb|tiktok|linkedin|"
  + "youtube|snapchat|twitter|x|linktr|wa|whatsapp|google|goo)\\.[a-z.]+$");

/** Whether a canonical address answer is a website of their own. */
const ownSite = (v: string): boolean => v !== "none" && !NOT_OWN.test(
  new URL(v.includes("://") ? v : `https://${v}`).hostname);

/** Whether the line's own condition leaves it out: a sector of our list
 * needs no permit, or a line the client has answered, in its canonical
 * names, says it does not apply. */
export function marketingLineSkipped(st: Pick<MarketingIntakeChatState,
  "service" | "sector" | "floor">, q: MarketingIntakeQuestion): boolean {
  const rule = q.skipIf;
  if (rule === undefined) return false;
  if ("sector" in rule) {
    return st.sector !== undefined && MARKETING_SECTORS.includes(st.sector)
      && !q.requiredFor?.includes(st.sector);
  }
  const at = st.floor[rule.line];
  if (at?.said === undefined) return false;
  const names = marketingLineNames(rule.line, at.value);
  if (!names) return false;
  if ("address" in rule) return ownSite(names[0]!) === rule.address;
  if (rule.is !== undefined) return names.includes(rule.is);
  return rule.lacks?.every((w) => !names.includes(w)) === true;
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

/** The lines a yes is given over. */
export const marketingLinesAsked = (st: MarketingIntakeChatState) =>
  needed(st);

/** What a chat's musts are judged against: the logo line by the file
 * it names. */
export const marketingMustFacts = (st: Pick<MarketingIntakeChatState,
  "sector" | "uploads" | "floor" | "turns" | "askedLogo">):
MarketingMustFacts => ({ sector: st.sector,
  files: marketingLogoFile(st, st.floor["logoFiles"]?.file) });

/** A value on the record that its must does not hold, and that our team
 * has not ruled on. */
function marketingUnmet(st: MarketingIntakeChatState, field: string) {
  const q = marketingIntakeLine(st.service, field);
  const at = st.floor[field];
  return q !== undefined && at !== undefined
    && !marketingRulingStands(st, field)
    // still unclear once asked: with our team, holding nothing
    && !(field === "permits" && st.permitUnclear?.team)
    // our own approval wrote it, with no message of theirs
    && !(at.said === undefined && at.value === MARKETING_OUR_LOGO)
    && marketingMust(q, marketingSaidBare(at.value), at.value,
      marketingMustFacts(st)) !== undefined;
}

/** A logo a service waits for that names no file the chat holds. */
export function marketingLogoUnfiled(st: MarketingIntakeChatState) {
  const at = st.floor["logoFiles"];
  return at !== undefined
    && marketingIntakeLine(st.service, "logoFiles")?.waitsFor !== undefined
    && !(at.said === undefined && at.value === MARKETING_OUR_LOGO)
    && !st.uploads.some((u) => u.ref === at.file);
}

/** A confirmed chat whose licence, needed by its sector, is not the
 * thing: an earlier road let it close on "none". */
export const marketingLicenceUnheld = (st: MarketingIntakeChatState) =>
  st.confirmedAt !== undefined && needed(st).includes("licence")
    && marketingUnmet(st, "licence");

/** The lines with no answer and no rule that leaves them out. */
export function marketingLinesMissing(st: MarketingIntakeChatState):
string[] {
  return needed(st).filter((f) => (st.floor[f] === undefined
      && !(f === "permits" && st.permitUnclear?.team)
      || st.floor[f] !== undefined && st.confirmedAt === undefined
        && marketingUnmet(st, f))
    && !(st.confirmedAt !== undefined && (
      marketingIntakeLine(st.service, f)?.addedLater === true
      || st.confirmedLines?.includes(f) === false)));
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
