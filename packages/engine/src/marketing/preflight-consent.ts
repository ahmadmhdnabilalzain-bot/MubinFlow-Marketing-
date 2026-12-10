// The consent gate: a contact list has a basis we can name, a record
// of how consent was given, and the send follows the message rules.
// Sources: skills/compliance/electronic-marketing.md s2 to s4 (opt-in
// log fields; S35 TDRA FAQs: SMS window 07:00 to 21:00 Gulf time,
// unsubscribe), skills/compliance/data-protection.md (PDPL), retrieved
// 6 Dec 2026.
import { z } from "zod";
import {
  marketingPreflightBad, marketingPreflightDate,
  marketingPreflightResult,
} from "./preflight-common";
import type {
  MarketingGateResult, MarketingPreflightFinding,
  MarketingPreflightRefusal,
} from "./preflight-common";

const EM = "skills/compliance/electronic-marketing.md";
const TDRA = "S35 TDRA FAQs (SMS window)";
const Input = z.strictObject({
  today: marketingPreflightDate,
  channel: z.enum(["email", "sms", "whatsapp", "push", "call", "other"]),
  basis: z.enum(["opt-in", "existing-customer", "purchased", "scraped",
    "event-scan", "unknown"]),
  /** Who, when, the wording shown, and where it was given. */
  record: z.strictObject({
    identity: z.string().min(1).max(200).optional(),
    capturedOn: marketingPreflightDate.optional(),
    wording: z.string().min(1).max(1000).optional(),
    source: z.string().min(1).max(200).optional(),
  }).optional(),
  withdrawnRemoved: z.boolean().optional(),
  unsubscribeInPiece: z.boolean().optional(),
  /** Gulf clock time of the send, "HH:MM". */
  sendTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
});

function recordGaps(r: NonNullable<z.infer<typeof Input>["record"]>) {
  const need = ["identity", "capturedOn", "wording", "source"] as const;
  return need.filter((k) => r[k] === undefined);
}

/** Checks a send against the list's basis and the channel's rules. */
export function marketingPreflightConsent(input: unknown):
  MarketingGateResult | MarketingPreflightRefusal {
  const p = Input.safeParse(input);
  if (!p.success) return marketingPreflightBad();
  const f = p.data;
  const holds: MarketingPreflightFinding[] = [];
  const people: MarketingPreflightFinding[] = [];
  const hold = (rule: string, reason: string, source = EM) =>
    holds.push({ rule, reason, source });
  if (["purchased", "scraped", "unknown"].includes(f.basis)) hold(
    "no-usable-basis", `A list with the basis "${f.basis}" cannot be `
    + "used for marketing.");
  if (f.basis === "event-scan") people.push({ rule: "basis-for-a-person",
    reason: "Contacts taken at an event need a person to confirm what "
    + "they agreed to.", source: EM });
  if (f.basis === "existing-customer") people.push({
    rule: "basis-for-a-person", reason: "Existing customers: a person "
    + "confirms the message is within what they bought.", source: EM });
  if (f.basis === "opt-in") {
    const gaps = f.record === undefined ? ["the whole record"]
      : recordGaps(f.record);
    if (gaps.length) hold("consent-record-incomplete",
      `The consent record lacks: ${gaps.join(", ")}.`);
  }
  if (f.withdrawnRemoved !== true) hold("withdrawn-not-removed",
    "People who withdrew are not shown to be removed from the list.");
  if (["email", "sms", "whatsapp"].includes(f.channel)
    && f.unsubscribeInPiece !== true) hold("no-unsubscribe",
    "The message has no way to unsubscribe.");
  if (f.channel === "sms") {
    if (f.sendTime === undefined) hold("send-time-missing",
      "No send time is given for the SMS.", TDRA);
    else if (f.sendTime < "07:00" || f.sendTime >= "21:00") hold(
      "outside-sms-window", `${f.sendTime} is outside 07:00 to 21:00.`,
      TDRA);
  }
  return marketingPreflightResult("consent", holds, people);
}
