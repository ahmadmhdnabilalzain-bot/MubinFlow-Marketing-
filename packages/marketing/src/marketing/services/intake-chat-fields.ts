// The gates of the intake chat (LEDGER 4lq, 4ls, 4pj). The agent
// asks the staged questions of the service in its own words; the code
// holds: the required answers (the sector among them), the scenario
// that follows from the site fact, the three guardrails (reference
// sites or a style direction, the assets flag, the confirmed
// deliverable list), and the problems that stop a hand-over.
import {
  MARKETING_CHAT_ASKED, MARKETING_INTAKE_FIELDS,
  type MarketingIntakeChatState,
  type MarketingIntakeScenario,
} from "@payroll/contract";
import { marketingPositioningProblems } from "./intake-chat-positioning";
import {
  marketingDeliverablesHash, marketingIntakeFieldsFor, marketingIntakeSet,
} from "./intake-chat-sets";
import { marketingNeedsProblems } from "./intake-needs";
import { marketingLogoHoldsOf } from "./intake-logo";

/** Text made safe for a record: no control or direction marks, one
 * line. Words are kept whole (4za): `max` is only for an id, or for a
 * caller that refuses what passes it. */
export function marketingChatClean(s: string, max?: number): string {
  return s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g,
    " ").replace(/\s+/g, " ").trim().slice(0, max);
}

/** Text kept as the agent wrote it, line breaks kept, made safe. */
export function marketingChatKeep(s: string): string {
  return s.replace(/\r/g, "").replace(
    /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g,
    " ").trim();
}

/** The address the client gave, as a web address, or null. */
export function marketingChatAddress(raw: string): string | null {
  const t = marketingChatClean(raw, 400);
  if (t === "") return null;
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(t) ? t : `https://${t}`);
    const ok = /^https?:$/.test(u.protocol) && u.hostname.includes(".");
    return ok ? u.toString() : null;
  } catch { return null; }
}

/** The scenario the site fact gives: an address is an upgrade, `none`
 * a new site, nothing yet is not known. A service with no site to
 * survey is always `new`. */
export function marketingChatScenario(
  st: Pick<MarketingIntakeChatState, "floor" | "service">,
): MarketingIntakeScenario | null {
  if (!MARKETING_INTAKE_FIELDS[st.service].site) return "new";
  const v = st.floor["site"]?.value;
  if (v === undefined) return null;
  return v.toLowerCase() === "none" ? "new" : "upgrade";
}

/** The required answers not yet given. */
export function marketingChatMissing(st: MarketingIntakeChatState):
string[] {
  const need = [...MARKETING_INTAKE_FIELDS[st.service].required,
    ...MARKETING_CHAT_ASKED,
    ...marketingIntakeFieldsFor(marketingIntakeSet(st.service),
      st.sector)];
  return need.filter((f) => st.floor[f] === undefined);
}

/** The deliverable list is confirmed: the client typed the word on
 * this very list. */
export const marketingChatListConfirmed = (
  st: Pick<MarketingIntakeChatState, "deliverables">): boolean => {
  const d = st.deliverables;
  return d !== undefined && d.confirmedAt !== undefined
    && d.confirmedSha256 === marketingDeliverablesHash(d.list);
};

/** The guardrails of the set: why the brief is not whole yet. */
function guardrailProblems(st: MarketingIntakeChatState): string[] {
  const out: string[] = [];
  if (st.benchmarks.length === 0 && st.directionPicked === undefined) {
    out.push("no reference sites: propose the three style directions "
      + "and have the client pick one");
  }
  if (st.assetsMissing === undefined) out.push("whether copy, photos and "
    + "logo are missing is not recorded (assets)");
  if (st.deliverables === undefined) out.push("no deliverable list: "
    + "summarise exactly what will be delivered (deliverables)");
  else if (!marketingChatListConfirmed(st)) out.push("the client has "
    + "not typed the confirming word on the current deliverable list");
  return out;
}

/** Every reason the brief cannot go to the reviewer or be handed
 * over, apart from the reviewer's yes. The deliverable list is confirmed
 * by the client's own act at the end, so the turns before it pass
 * `beforeConfirm` and leave that one out. */
export function marketingChatProblems(st: MarketingIntakeChatState,
  beforeConfirm = false): string[] {
  const out: string[] = [];
  const missing = marketingChatMissing(st);
  if (missing.length > 0) out.push(`required answers not given: ${
    missing.join(", ")}`);
  const need = MARKETING_INTAKE_FIELDS[st.service];
  const toConfirm = Object.keys(st.prefilled ?? {});
  if (toConfirm.length > 0) out.push("already known, still to be "
    + "confirmed or corrected by the client in one short line (then "
    + `record it): ${toConfirm.join(", ")}`);
  if (need.site && marketingChatScenario(st) === "upgrade"
    && st.study === null) {
    out.push("an upgrade needs the survey of the client's site");
  }
  if (st.sector === undefined || st.sectorWords === undefined) {
    out.push("the client's business sector is not recorded (asked "
      + "first, in the client's own words)");
  }
  if (missing.length === 0) {
    out.push(...marketingPositioningProblems(st));
  }
  out.push(...marketingNeedsProblems(st));
  out.push(...marketingLogoHoldsOf(st));
  const g = guardrailProblems(st);
  out.push(...(beforeConfirm && st.deliverables !== undefined
    ? g.filter((p) => !p.includes("confirming word")) : g));
  if (!need.brandSource) {
    if (Object.keys(st.brief).length === 0) out.push("the brief is empty");
    return out;
  }
  if (st.brandSource === undefined) out.push("whether the client has a "
    + "brand is not recorded");
  if (marketingChatScenario(st) === "upgrade"
    && st.brandSource?.kind === "none"
    && !(st.study?.read === true && st.study.logoFound === "no"
      && st.noLogoConfirmedAt !== undefined)) {
    out.push("a client with a site has a logo: read the brand from the "
      + "site and have the client confirm it (brandSource existing); "
      + "none only if the survey found no logo and the client has "
      + "said so in the chat (noLogo)");
  }
  if (Object.keys(st.brief).length === 0) out.push("the brief is empty");
  return out;
}

/** The reviewer's yes stands for the brief as it is now. */
export function marketingChatReviewed(st: MarketingIntakeChatState):
boolean {
  const r = st.review;
  return r !== undefined && r.enough && r.briefVersion === st.briefVersion
    && r.scenario === marketingChatScenario(st);
}

/** How long an agent turn is: sentences and questions, for the
 * brevity check of the guidance (one topic, about 5 sentences, 3
 * questions). Counted, never enforced by the chat. */
export function marketingChatTurnShape(say: string):
{ sentences: number; questions: number } {
  const t = say.replace(/\s+/g, " ").trim();
  return { sentences: (t.match(/[^.!?\u061f]+[.!?\u061f]+(?=\s|$)/g)
    ?? (t ? [t] : [])).length,
  questions: (t.match(/[?\u061f]/g) ?? []).length };
}
