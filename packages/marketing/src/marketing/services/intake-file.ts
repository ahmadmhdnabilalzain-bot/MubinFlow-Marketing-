// One attached file, read: through the Files port, into text through
// the reader, cut and cleaned. Nothing here stores anything.
import type { MarketingIntakeRead as ReadRecord } from "@payroll/contract";
import { marketingLooksLikeCardNumber } from "@payroll/contract";
import type {
  MarketingIntakeFileReason, MarketingIntakePorts,
  MarketingIntakePurpose, MarketingIntakeSettings, MarketingReadFieldFound,
  MarketingReaderReason,
} from "./intake-types";
import { marketingIntakeClean, marketingIntakeText } from "./intake-text";
import { marketingIntakeWithin } from "./intake-time";

/** A file read: its text ready to keep, or the reason it was refused. */
export type MarketingIntakeRead =
  | { ok: true; ref: string; purpose: MarketingIntakePurpose;
    text: string; leftOut: number; cut: boolean;
    /** The whole text, cleaned, card numbers out, cut to the most kept
     * in parts; `fullCut` says it was cut. */
    full: string; fullCut: boolean;
    fields: MarketingReadFieldFound[];
    /** How it was read, kept on the intake record; set by the parts. */
    record?: ReadRecord | null;
    /** The whole extracted text, uncut, for a verdict; null when it
     * is longer than the judge reads or the reader cut it. */
    whole: string | null }
  | { ok: false; ref: string; reason: MarketingIntakeFileReason;
    leftOut: number };

/** The sentence the client is shown for a reason. */
export const MARKETING_INTAKE_MESSAGES: Record<
  MarketingIntakeFileReason, string> = {
  "not-found": "We could not find that file.",
  "too-large": "That file is larger than we can read.",
  "kind-not-allowed": "That kind of file cannot be used here.",
  unreadable: "We could not read any text from that file.",
  empty: "That file has no text we can keep.",
  "too-many": "Too many files are already attached.",
  "card-number": "That file holds a card number and nothing else we can "
    + "keep; card numbers are never stored.",
  "purpose-conflict": "That file is already attached for another purpose.",
};

const extensionOf = (ref: string): string => {
  const m = /\.([a-z0-9]{1,8})$/.exec(ref);
  return m ? (m[1] as string) : "";
};

const fail = (ref: string, reason: MarketingIntakeFileReason,
  leftOut = 0): MarketingIntakeRead => ({ ok: false, ref, reason, leftOut });

type Said = { ok: true; text: string; truncated: boolean;
  fields: MarketingReadFieldFound[]; over: string[] }
  | { ok: false; reason: MarketingReaderReason };

const FIELDS = new Set(["name_en", "name_ar", "number", "authority",
  "legal_form", "activity", "issue_date", "expiry_date", "service",
  "place", "contact"]);

/** What the record holds: fields, and characters in one value (the
 * contract's ceilings), and the page a field may name. The rest stay in the
 * paper's kept text. */
const FIELDS_HELD = 80;
const VALUE_HELD = 300;
const PAGE_HELD = 500;
type Fields = { fields: MarketingReadFieldFound[]; over: string[] };

/** The fields the reader gave that are well formed and hold no card
 * number. Those the record cannot hold come back as `over` lines, so
 * their words are kept with the paper's text. */
function wellFormed(v: unknown): Fields {
  const out: MarketingReadFieldFound[] = [];
  const over: string[] = [];
  for (const f of (Array.isArray(v) ? v : []) as unknown[]) {
    const x = f as { field?: unknown; value?: unknown; page?: unknown };
    if (typeof x?.field !== "string" || !FIELDS.has(x.field)
      || typeof x.value !== "string" || typeof x.page !== "number"
      || !Number.isInteger(x.page) || x.page < 1) continue;
    const value = marketingIntakeClean(x.value).trim();
    if (value === "" || marketingLooksLikeCardNumber(value)) continue;
    if (out.length >= FIELDS_HELD || value.length > VALUE_HELD
      || x.page > PAGE_HELD) {
      over.push(`${x.field} (page ${x.page}): ${value}`);
    } else {
      out.push({ field: x.field as MarketingReadFieldFound["field"],
        value, page: x.page });
    }
  }
  return { fields: out, over };
}
const UNREADABLE: Said = { ok: false, reason: "unreadable" };

/** What the reader said, checked: text must be a string. */
async function ask(
  s: MarketingIntakeSettings, client: string, bytes: Uint8Array,
      extension: string,
  purpose: MarketingIntakePurpose,
): Promise<Said> {
  const a: unknown = await marketingIntakeWithin(s.readerTimeoutMs,
    () => s.reader({ client, bytes, extension, purpose }), null);
  const r = a as { ok?: unknown; text?: unknown; truncated?: unknown;
    reason?: unknown } | null;
  if (r && r.ok === true && typeof r.text === "string") {
    return { ok: true, text: r.text, truncated: r.truncated === true,
      ...wellFormed((r as { fields?: unknown }).fields) };
  }
  if (r && r.ok === false && (r.reason === "unsupported"
    || r.reason === "too-large")) return { ok: false, reason: r.reason };
  return UNREADABLE;
}

/** The paper's text, then the fields the record could not hold. */
const withOver = (text: string, over: readonly string[]): string =>
  over.length === 0 ? text
    : [text, "Fields read from this paper:", ...over].join("\n");

/** Reads one file of a client into text, or says why not. */
export async function marketingIntakeRead(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
  file: { purpose: MarketingIntakePurpose; ref: string },
): Promise<MarketingIntakeRead> {
  const { ref, purpose } = file;
  const extension = extensionOf(ref);
  if (!s.allowedExtensions.includes(extension)) {
    return fail(ref, "kind-not-allowed");
  }
  const got = await ports.files.read(client, ref);
  // Another client's file is answered as one that is not there.
  if (!got.ok) return fail(ref, "not-found");
  if (got.bytes.length > s.maxBytes) return fail(ref, "too-large");
  if (purpose === "logo") {
    return { ok: true, ref, purpose, text: "", leftOut: 0, cut: false,
      full: "", fullCut: false, fields: [], whole: null };
  }
  const said = await ask(s, client, got.bytes, extension, purpose);
  if (!said.ok) {
    return fail(ref, said.reason === "unsupported" ? "kind-not-allowed"
      : said.reason === "too-large" ? "too-large" : "unreadable");
  }
  const t = marketingIntakeText(said.text, s.maxText);
  const f = marketingIntakeText(withOver(said.text, said.over),
    s.maxFullText);
  if (t.refuse || f.refuse) {
    return fail(ref, "card-number", Math.max(t.leftOut, 1));
  }
  if (t.text === "") return fail(ref, "empty");
  const whole = said.truncated || said.text.length > s.maxJudgeChars
    ? null : said.text;
  return { ok: true, ref, purpose, text: t.text, leftOut: t.leftOut,
    cut: t.cut, whole, full: f.text, fullCut: f.cut,
    fields: said.fields };
}
