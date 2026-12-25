// The ways a site and its forms reach a business. The agent files each
// into its own field from the client's words; the code only tidies one
// value per field and never picks one out of a sentence. A phone or
// e-mail is recorded only when the client wrote it: the sign-up data is
// ours to reach them, never a page's.
import type { MarketingIntakeChatState } from "@payroll/contract";

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+/g;
const ONE_EMAIL = new RegExp(`^${EMAIL.source}$`);
const PHONE = /(\+|\b00)?\d[\d ().-]{6,}\d/g;
const NONE = /^\s*(none|no|not given|لا يوجد|لا)\s*[.!]?\s*$/i;
/** Endings no domain has: a slip of the hand. */
const SLIP = /\.(con|cmo|ocm|cpm|vom|xom|comm|coom|nett|orgg|aee)$/i;

const latin = (s: string) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (d) => String(d.charCodeAt(0) & 0xf));

/** One UAE number as 971..., or null when the text is not just one:
 * mobiles 05, landlines 02-09, 600 and 800 numbers. */
export function marketingUaePhone(run: string): string | null {
  const t = latin(run).trim().replace(/\(0\)/g, "");
  if (!/^\+?[\d ().-]+$/.test(t)) return null;
  const d = t.replace(/\D/g, "").replace(/^00/, "");
  if (/^(600\d{6}|800\d{2,9})$/.test(d)) return d;
  const n = d.replace(/^9710?/, "").replace(/^0/, "");
  const local = d.startsWith("971") || d.startsWith("0");
  return local && /^(5\d{8}|[234679]\d{7})$/.test(n) ? `971${n}` : null;
}

/** Every e-mail and phone in a text, in one spelling each. */
function ways(text: string): string[] {
  const t = latin(text).replace(/\(0\)/g, "");
  return [...(t.match(EMAIL) ?? []).map((e) => e.toLowerCase()),
    ...(t.replace(EMAIL, " ").match(PHONE) ?? []).map(marketingUaePhone)
      .filter((n): n is string => n !== null)];
}

const PHONES = ["enquiryWhatsapp", "callPhone"];
export const MARKETING_WAY_FIELDS = ["enquiryEmail", ...PHONES];

/** The one spelling of a field's value, or why it must be asked again. */
function tidied(field: string, value: string):
  { value: string } | { ask: string } {
  if (field === "publicDetails") return { value };
  if (NONE.test(value)) return { value: "none" };
  if (PHONES.includes(field)) {
    const n = marketingUaePhone(value);
    return n ? { value: `+${n}`.replace(/^\+(?=[68]00)/, "") } : { ask:
      `${field} takes one UAE phone number or "none" (you wrote "${
        value.slice(0, 60)}"): ask the client which number is this one` };
  }
  const e = value.trim().toLowerCase();
  return ONE_EMAIL.test(e) && !SLIP.test(e) ? { value: e } : { ask:
    `${field} takes one e-mail address or "none", and "${
      value.slice(0, 60)}" cannot receive mail: ask the client again` };
}

/** The value to record for a field, or the reasons it may not be. */
export function marketingWayTaken(st: MarketingIntakeChatState,
  field: string, raw: string): { value: string; problems: string[] } {
  const known = [...MARKETING_WAY_FIELDS, "publicDetails"];
  if (!known.includes(field)) return { value: raw, problems: [] };
  const t = tidied(field, raw);
  if ("ask" in t) return { value: raw, problems: [t.ask] };
  const said = new Set(ways([...st.turns.filter((x) => x.from === "client")
    .map((x) => x.text), st.floor[field]?.value ?? ""].join("\n")));
  const made = ways(t.value).filter((w) => !said.has(w));
  return { value: t.value, problems: made.length === 0 ? [] : [`${field} `
    + `holds ${made.join(", ")}, which the client has not written: never `
    + "take it from the sign-up; ask the client, and record their words"] };
}

/** An action by WhatsApp or by call needs that number. */
function actionProblems(st: MarketingIntakeChatState): string[] {
  const said = st.floor["action"]?.value ?? "";
  return ([["enquiryWhatsapp", /whats\s*app|واتس/i, "WhatsApp"],
    ["callPhone", /\b(call|phone|ring)\b|اتصل|اتصال|مكالم/i, "a call"]] as
    const).filter(([f, re]) => re.test(said)
    && st.floor[f]?.value === "none").map(([f, , by]) => `the client's main `
    + `action is by ${by} but ${f} is "none": ask which number it is, or `
    + "what they want visitors to do instead");
}

/** The client approves where enquiries go: one line of the list it
 * confirms holds every address and number given. */
export function marketingWayProblems(st: MarketingIntakeChatState):
  string[] {
  const given = MARKETING_WAY_FIELDS.flatMap((f) =>
    ways(st.floor[f]?.value ?? ""));
  const missing = actionProblems(st);
  if (given.length === 0) return missing;
  const shown = (st.deliverables?.list ?? []).some((line) => {
    const has = new Set(ways(line));
    return given.every((w) => has.has(w));
  });
  const said = MARKETING_WAY_FIELDS.map((f) => st.floor[f]?.value);
  return shown ? missing : [...missing, "the client has not approved "
    + "where enquiries go: "
    + "add one line to `deliverables`, in the client's language, and read "
    + `it back: "Enquiries go to ${said[0]}; WhatsApp ${said[1]}; calls ${
      said[2]}"`];
}
