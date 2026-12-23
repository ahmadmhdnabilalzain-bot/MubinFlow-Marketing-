// Makes a lead from a message or comment. A lead needs a way to
// reach the person and a consent basis; with neither it is refused,
// not guessed. A comment alone is never a consent to be contacted.
import { createHash } from "node:crypto";
import {
  MarketingLeadRecord, type MarketingLeadAnswer, type MarketingLeadInput,
} from "./lead-types";

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE = /\+?\d[\d ()-]{6,18}\d/;

const DATE = /(?<!\d)(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}-\d{1,2}-\d{4})(?!\d)/g;
/** Arabic-Indic and Persian digits, read as 0 to 9. */
const latin = (t: string) => t.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (d) => String(d.charCodeAt(0) & 0xf));

/** The key: the same client, channel and reference, the same key. */
export function marketingLeadKey(
  i: Pick<MarketingLeadInput, "client" | "channel" | "ref">):
  string {
  return createHash("sha256")
    .update([i.client, i.channel, i.ref].join("\u0000"))
    .digest("hex").slice(0, 32);
}

const no = (code: "no-contact" | "no-consent-basis" | "bad-lead",
  message: string): MarketingLeadAnswer => ({ ok: false, code, message });

/** The lead a message or comment makes, or the reason it makes none. */
export function marketingMakeLead(i: MarketingLeadInput): MarketingLeadAnswer {
  const email = EMAIL.exec(i.text)?.[0];
  const phone = PHONE.exec(latin(i.text).replace(EMAIL, "")
    .replace(DATE, ";"))?.[0]?.trim();
  if (!email && !phone && !i.handle) {
    return no("no-contact", "the text gives no way to reach the person");
  }
  if (!i.basis) {
    return no("no-consent-basis", "no consent basis is on record");
  }
  if (i.kind === "comment" && i.basis === "consent-given"
    && !email && !phone) {
    return no("no-consent-basis",
      "a comment alone is not consent to be contacted");
  }
  const lead = MarketingLeadRecord.safeParse({
    key: marketingLeadKey(i), client: i.client,
    source: { channel: i.channel, kind: i.kind, ref: i.ref, at: i.at },
    ...(i.name ? { name: i.name } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(i.handle ? { handle: i.handle } : {}),
    note: i.text,
    consent: { basis: i.basis, at: i.at },
  });
  return lead.success ? { ok: true, lead: lead.data }
    : no("bad-lead", "the lead is not valid at "
      + lead.error.issues.map((x) => x.path.join(".")).join(", "));
}
