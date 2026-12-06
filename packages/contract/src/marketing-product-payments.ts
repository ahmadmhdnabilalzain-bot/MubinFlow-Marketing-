// What the payment provider tells the module. Never card data of any
// kind: a card is held by the provider, and only its reference here.
import { z } from "zod";
import { Money, Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";

/** A reference that cannot be a card number: no run of 13 to 19 digits,
 * with or without spaces and dashes. */
const REF = text(1, 120).refine(
  (v) => !/(?:\d[ -]?){13,19}/.test(v),
  { message: "a provider reference, never a card number" });

/** What the provider reports about one charge. Key: the provider
 * reference. */
export const MarketingProviderCharge = z.strictObject({
  providerRef: REF,
  client: MarketingClientId,
  amount: Money,
  state: z.enum(["pending", "succeeded", "failed", "refunded"]),
  refundedAmount: Money,
  idempotencyKey: text(8, 120),
  at: Timestamp,
}).refine((c) => Number(c.refundedAmount) <= Number(c.amount),
{ message: "a refund is not above the charge", path: ["refundedAmount"] });
export type MarketingProviderCharge =
  z.infer<typeof MarketingProviderCharge>;

/** The kinds of event the provider signs and sends. */
export const MarketingPaymentEventKind = z.enum([
  "charge.succeeded", "charge.failed", "charge.refunded",
  "dispute.opened", "dispute.closed",
]);

/** A provider's event, once its signature is verified. Key: the
 * event's own id, which is also what de-duplicates it. */
export const MarketingPaymentEvent = z.strictObject({
  id: text(1, 120),
  kind: MarketingPaymentEventKind,
  providerRef: REF,
  at: Timestamp,
  verified: z.literal(true),
});
export type MarketingPaymentEvent = z.infer<typeof MarketingPaymentEvent>;

const UUID_SHAPE = new RegExp("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-"
  + "[0-9a-f]{4}-[0-9a-f]{12}", "gi");
const INVISIBLE = /[\p{Cf}\p{M}\u00ad]/gu;
const ANY_DIGIT = /\p{Nd}/gu;
const SEPARATORS = /^[\s\-\u2010-\u2015\u2212./_,\u060c\u00b7]{0,8}$/u;

function luhn(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (double) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

const card = (d: string) => d.length >= 13 && d.length <= 19 && luhn(d);

/** The Western value of a decimal digit of any script: the blocks of
 * digits run in tens, so the place in its run is its value. */
function western(ch: string): string {
  const cp = ch.codePointAt(0) as number;
  let v = 0;
  while (/\p{Nd}/u.test(String.fromCodePoint(cp - v - 1))) v++;
  return String(v % 10);
}

/** The text as a person would read it: compatibility forms folded
 * (NFKC), every format and invisible character, soft hyphen and
 * combining mark removed, every decimal digit made Western. */
function plain(text: string): string {
  return text.normalize("NFKC").replace(INVISIBLE, "")
    .replace(ANY_DIGIT, western);
}

/** A window of 13 to 19 digits inside one long group that passes. */
function windowed(group: string): boolean {
  for (let n = 13; n <= 19; n++) {
    for (let i = 0; i + n <= group.length; i++) {
      if (card(group.slice(i, i + n))) return true;
    }
  }
  return false;
}

/** Whether free text holds a card number. It guards against a person
 * pasting a card number into a note by accident, in any form a paste
 * can take; it does not catch a deliberate disguise (letters between
 * groups, a number split over two fields). The text is normalised (NFKC;
 * format and invisible characters, the soft hyphen and combining marks
 * removed; digits of any script made Western) and split into groups of
 * digits. Two groups are neighbours when only a run of up to eight
 * characters lies between them, made of white space of any kind and of
 * `-`, the dashes, the minus sign, `.`, `/`, `_`, `,`, the Arabic comma
 * and the middle dot. It is refused when any run of neighbouring groups
 * has 13 to 19 digits and passes the Luhn check, or when a group of more
 * than 19 digits holds a window of 13 to 19 that passes. An id in UUID
 * shape is not text and is left out. A false refusal of a note is
 * acceptable; a stored card number is not. */
export function marketingLooksLikeCardNumber(text: string): boolean {
  const t = plain(text).replace(UUID_SHAPE, "|");
  const groups = [...t.matchAll(/\d+/g)].map((m) => ({
    d: m[0], at: m.index ?? 0 }));
  for (let i = 0; i < groups.length; i++) {
    let digits = "";
    for (let j = i; j < groups.length; j++) {
      const g = groups[j]!;
      const before = groups[j - 1];
      if (before && !SEPARATORS.test(
        t.slice(before.at + before.d.length, g.at))) break;
      digits += g.d;
      if (digits.length > 19) break;
      if (card(digits)) return true;
    }
    if (groups[i]!.d.length > 19 && windowed(groups[i]!.d)) return true;
  }
  return false;
}

/** What was done for one provider event, kept so that it acts once.
 * Key: the event's own id. */
export const MarketingProcessedEvent = z.strictObject({
  id: text(1, 120),
  client: MarketingClientId,
  providerRef: REF,
  kind: MarketingPaymentEventKind,
  effect: z.enum(["none", "succeeded", "failed", "noticed", "mismatch"]),
  processedAt: Timestamp,
});
export type MarketingProcessedEvent =
  z.infer<typeof MarketingProcessedEvent>;
