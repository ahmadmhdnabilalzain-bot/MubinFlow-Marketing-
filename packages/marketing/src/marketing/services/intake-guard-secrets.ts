// Intake safeguard, part one: find passwords, keys and bank numbers in
// free text so they can be held out of a record, as card numbers are.
// Patterns follow each issuer's public key format (prefixes such as
// AKIA, ghp_, sk-, AIza, xox; PEM private-key blocks) and the IBAN
// standard (ISO 13616: country, two check digits, mod 97 equals 1; the
// UAE IBAN is AE plus 21 digits). Read from the issuers' own docs and
// the standard's public summary, 2026-12-10. A match is a reason to
// hold the text, never a verdict that the secret is live.
import { marketingCardNumberSpans } from "@payroll/contract";

/** What kind of thing was found. */
export type MarketingSecretKind = "password" | "key" | "private-key"
  | "bank-number" | "card-number" | "security-code";

/** One place in the text, as start and end offsets. */
export type MarketingSecretSpan = {
  kind: MarketingSecretKind; start: number; end: number;
};

const LABEL = "(?:password|passwd|pwd|passcode|pin|كلمة\\s*(?:ال)?"
  + "(?:سر|مرور)|الرقم\\s*السري)";
const PASSWORD = new RegExp(`(?:${LABEL})\\s*(?:is|are|:|=|->|هي|هو)`
  + "\\s*[\"'`]?([^\\s\"'`,;]{4,})", "giu");
const LABELLED_KEY = new RegExp("(?:api[\\s_-]?key|secret|token|access"
  + "[\\s_-]?key|client[\\s_-]?secret|مفتاح)\\s*(?:is|:|=|->)\\s*[\"'`]?"
  + "([A-Za-z0-9_\\-+/=.]{16,})", "giu");
const KNOWN_KEYS = [
  /\bAKIA[0-9A-Z]{16}\b/g, /\bgh[pousr]_[A-Za-z0-9]{30,}\b/g,
  /\bsk-[A-Za-z0-9_-]{20,}\b/g, /\bAIza[0-9A-Za-z_-]{35}\b/g,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g, /\bEAA[A-Za-z0-9]{40,}\b/g,
  /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g,
];
const PEM = new RegExp("-----BEGIN [A-Z ]*PRIVATE KEY-----[\\s\\S]*?"
  + "(?:-----END [A-Z ]*PRIVATE KEY-----|$)", "g");
const IBAN = /\b[A-Z]{2}\d{2}(?:[ -]?[A-Z0-9]){11,30}\b/g;
const ACCOUNT = new RegExp("(?:account\\s*(?:number|no\\.?|#)|acct|"
  + "رقم\\s*الحساب)\\s*(?:is|:|=|->)?\\s*(\\d[\\d -]{6,22}\\d)", "giu");
const CVV = new RegExp("(?:cvv2?|cvc2?|security\\s*code|"
  + "رمز\\s*الأمان)\\s*(?:is|:|=|->)?\\s*(\\d{3,4})\\b", "giu");

/** Whether an IBAN's check digits hold (mod 97 equals 1). */
export function marketingIbanHolds(raw: string): boolean {
  const s = raw.replace(/[ -]/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const moved = s.slice(4) + s.slice(0, 4);
  let rem = 0;
  for (const ch of moved) {
    const v = ch >= "A" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of v) rem = (rem * 10 + Number(d)) % 97;
  }
  return rem === 1;
}

/** Spans of the first capture group (or the whole match) of `re`. */
function spansOf(text: string, re: RegExp, kind: MarketingSecretKind):
MarketingSecretSpan[] {
  const out: MarketingSecretSpan[] = [];
  for (const m of text.matchAll(new RegExp(re.source, re.flags))) {
    const body = m[1] ?? m[0];
    const start = (m.index ?? 0) + m[0].lastIndexOf(body);
    out.push({ kind, start, end: start + body.length });
  }
  return out;
}

function ibanSpans(text: string): MarketingSecretSpan[] {
  return spansOf(text, IBAN, "bank-number")
    .filter((s) => marketingIbanHolds(text.slice(s.start, s.end)));
}

/** Every secret span in the text, sorted, overlaps merged to the
 * wider one. Card numbers use the contract's rule. */
export function marketingFindSecrets(text: string): MarketingSecretSpan[] {
  const all: MarketingSecretSpan[] = [
    ...spansOf(text, new RegExp(PASSWORD), "password"),
    ...spansOf(text, new RegExp(LABELLED_KEY), "key"),
    ...KNOWN_KEYS.flatMap((re) => spansOf(text, re, "key")),
    ...spansOf(text, PEM, "private-key"), ...ibanSpans(text),
    ...spansOf(text, new RegExp(ACCOUNT), "bank-number"),
    ...spansOf(text, new RegExp(CVV), "security-code"),
    ...marketingCardNumberSpans(text, { mode: "document" })
      .map((s) => ({ kind: "card-number" as const, ...s })),
  ].sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: MarketingSecretSpan[] = [];
  for (const s of all) {
    const last = merged[merged.length - 1];
    if (last && s.start < last.end) {
      if (s.end > last.end) last.end = s.end;
    } else merged.push({ ...s });
  }
  return merged;
}
