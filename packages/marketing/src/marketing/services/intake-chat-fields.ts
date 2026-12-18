// The gates of the intake chat (LEDGER 4lq, 4ls). The agent decides
// what to ask; the code holds only: the floor of facts the business
// cannot run without, the scenario that follows from the site fact,
// and the problems that stop a hand-over.
import {
  MARKETING_INTAKE_FLOOR, type MarketingIntakeChatState,
  type MarketingIntakeScenario,
} from "@payroll/contract";

/** Text made safe for a record: no control or direction marks, one
 * line, at most `max` characters. */
export function marketingChatClean(s: string, max: number): string {
  return s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g,
    " ").replace(/\s+/g, " ").trim().slice(0, max);
}

/** Text kept as the agent wrote it, line breaks kept, made safe. */
export function marketingChatKeep(s: string, max: number): string {
  return s.replace(/\r/g, "").replace(
    /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g,
    " ").trim().slice(0, max);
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
 * a new site, nothing yet is not known. */
export function marketingChatScenario(
  st: Pick<MarketingIntakeChatState, "floor">,
): MarketingIntakeScenario | null {
  const v = st.floor["site"]?.value;
  if (v === undefined) return null;
  return v.toLowerCase() === "none" ? "new" : "upgrade";
}

/** The floor facts not yet given. */
export function marketingChatMissing(st: MarketingIntakeChatState):
string[] {
  return MARKETING_INTAKE_FLOOR.filter((f) => st.floor[f] === undefined);
}

/** Every reason the brief cannot go to the reviewer or be handed
 * over, apart from the reviewer's yes and the client's confirmation. */
export function marketingChatProblems(st: MarketingIntakeChatState):
string[] {
  const out: string[] = [];
  const missing = marketingChatMissing(st);
  if (missing.length > 0) out.push(`floor facts not given: ${
    missing.join(", ")}`);
  if (marketingChatScenario(st) === "upgrade" && st.study === null) {
    out.push("an upgrade needs the survey of the client's site");
  }
  if (st.sector === undefined || st.sectorWords === undefined) {
    out.push("the client's business sector is not recorded (asked "
      + "first, in the client's own words)");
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
