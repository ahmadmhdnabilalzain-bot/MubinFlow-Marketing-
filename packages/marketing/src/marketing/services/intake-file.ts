// One attached file, read: through the Files port, into text through
// the reader, cut and cleaned. Nothing here stores anything.
import type {
  MarketingIntakeFileReason, MarketingIntakePorts,
  MarketingIntakePurpose, MarketingIntakeSettings, MarketingReaderReason,
} from "./intake-types";
import { marketingIntakeText } from "./intake-text";
import { marketingIntakeWithin } from "./intake-time";

/** A file read: its text ready to keep, or the reason it was refused. */
export type MarketingIntakeRead =
  | { ok: true; ref: string; purpose: MarketingIntakePurpose;
    text: string; leftOut: number; cut: boolean;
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

type Said = { ok: true; text: string; truncated: boolean }
  | { ok: false; reason: MarketingReaderReason };
const UNREADABLE: Said = { ok: false, reason: "unreadable" };

/** What the reader said, checked: text must be a string. */
async function ask(
  s: MarketingIntakeSettings, bytes: Uint8Array, extension: string,
  purpose: MarketingIntakePurpose,
): Promise<Said> {
  const a: unknown = await marketingIntakeWithin(s.readerTimeoutMs,
    () => s.reader({ bytes, extension, purpose }), null);
  const r = a as { ok?: unknown; text?: unknown; truncated?: unknown;
    reason?: unknown } | null;
  if (r && r.ok === true && typeof r.text === "string") {
    return { ok: true, text: r.text, truncated: r.truncated === true };
  }
  return r && r.ok === false && r.reason === "unsupported"
    ? { ok: false, reason: "unsupported" } : UNREADABLE;
}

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
      whole: null };
  }
  const said = await ask(s, got.bytes, extension, purpose);
  if (!said.ok) {
    return fail(ref, said.reason === "unsupported"
      ? "kind-not-allowed" : "unreadable");
  }
  const t = marketingIntakeText(said.text, s.maxText);
  if (t.refuse) return fail(ref, "card-number", Math.max(t.leftOut, 1));
  if (t.text === "") return fail(ref, "empty");
  const whole = said.truncated || said.text.length > s.maxJudgeChars
    ? null : said.text;
  return { ok: true, ref, purpose, text: t.text, leftOut: t.leftOut,
    cut: t.cut, whole };
}
