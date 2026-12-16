// The gates of the intake chat (LEDGER 4lm, 4lc). The agent decides
// what to ask and how; this file holds only what the code enforces:
// which fields are required, which values a field may hold, the
// default of the legal pages, and the problems that stop a hand-over.
import {
  MARKETING_WEBSITE_FIELDS, marketingIntakeFieldsFor,
  type MarketingIntakeAnswer, type MarketingIntakeChatState,
  type MarketingIntakeFieldSpec,
} from "@payroll/contract";

/** Text made safe for a record: no control or direction marks, one
 * line, at most `max` characters. */
export function marketingChatClean(s: string, max: number): string {
  return s.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g,
    " ").replace(/\s+/g, " ").trim().slice(0, max);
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

/** The client has an existing site: an address, not `none`. */
export function marketingChatHasSite(
  st: Pick<MarketingIntakeChatState, "answers">,
): boolean {
  const v = st.answers["existing-site"]?.value;
  return v !== undefined && v.toLowerCase() !== "none";
}

/** The fields that apply to this chat now. */
export function marketingChatSpecs(
  st: Pick<MarketingIntakeChatState, "answers">,
): MarketingIntakeFieldSpec[] {
  return marketingIntakeFieldsFor(MARKETING_WEBSITE_FIELDS,
    marketingChatHasSite(st));
}

/** What a value said for a field becomes, or why it is refused. */
export function marketingChatValue(field: string, raw: string, at: string):
{ ok: true; answer: MarketingIntakeAnswer } | { ok: false; why: string } {
  const spec = MARKETING_WEBSITE_FIELDS.find((s) => s.field === field);
  if (!spec) return { ok: false, why: `"${field}" is not a field of this `
    + "service; put other facts in extras" };
  const v = marketingChatClean(raw, 600);
  if (v === "") return { ok: false, why: `"${field}" has no value` };
  const key = v.toLowerCase();
  const alias = spec.aliases?.[key];
  const value = alias ?? (spec.allowed ? key : v);
  if (spec.allowed && !spec.allowed.includes(value)) {
    return { ok: false, why: `"${field}" is one of `
      + `${spec.allowed.join(", ")}` };
  }
  const answer: MarketingIntakeAnswer = { value, at,
    source: alias ? "default" : "client" };
  return { ok: true, answer };
}

/** The required fields not yet answered. */
export function marketingChatMissing(st: MarketingIntakeChatState):
string[] {
  return marketingChatSpecs(st).map((s) => s.field)
    .filter((f) => st.answers[f] === undefined);
}

/** The findings of the site put to no one yet, or not yet answered. */
export function marketingChatOpenFindings(st: MarketingIntakeChatState) {
  return (st.study?.findings ?? []).filter((f) =>
    f.ask && f.resolved === undefined);
}

/** Every reason the chat cannot be handed over, apart from the
 * client's own confirmation. Empty when the agent may call it ready. */
export function marketingChatProblems(st: MarketingIntakeChatState):
string[] {
  const out: string[] = [];
  const missing = marketingChatMissing(st);
  if (missing.length > 0) {
    out.push(`required fields empty: ${missing.join(", ")}`);
  }
  if (marketingChatHasSite(st) && st.study === null) {
    out.push("the client's site has not been studied");
  }
  const open = marketingChatOpenFindings(st);
  if (open.length > 0) {
    out.push(`findings of the site not answered: `
      + open.map((f) => f.id).join(", "));
  }
  return out;
}
