// The consent gate: a contact list has a basis we can name, a record
// of how consent was given, and the send follows the message rules.
// Sources: skills/compliance/electronic-marketing.md s2 to s4 (opt-in
// log fields; S35 TDRA FAQs: SMS window 07:00 to 21:00 Gulf time,
// unsubscribe), skills/compliance/data-protection.md (PDPL), retrieved
// 6 Dec 2026.
import { MARKETING_RUNAWAY_CHARS } from "@payroll/contract";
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
const CALLS = "Cabinet Resolution 56 of 2024, art 5(3)";
const Channel = z.enum(["email", "sms", "whatsapp", "push", "call",
  "other"]);
const Input = z.strictObject({
  today: marketingPreflightDate,
  channel: Channel,
  basis: z.enum(["opt-in", "existing-customer", "purchased", "scraped",
    "event-scan", "unknown"]),
  /** Who, when, the wording shown, how (where it was given) and
   * for which channel. */
  record: z.strictObject({
    identity: z.string().min(1).max(MARKETING_RUNAWAY_CHARS).optional(),
    capturedOn: marketingPreflightDate.optional(),
    wording: z.string().min(1).max(MARKETING_RUNAWAY_CHARS).optional(),
    source: z.string().min(1).max(MARKETING_RUNAWAY_CHARS).optional(),
    channel: Channel.optional(),
  }).optional(),
  withdrawnRemoved: z.boolean().optional(),
  unsubscribeInPiece: z.boolean().optional(),
  /** The client confirmed a window wider than 09:00 to 18:00 in
   * writing; it still never passes 07:00 to 21:00. */
  widerWindowConfirmed: z.boolean().optional(),
  /** Gulf clock time of the send, "HH:MM". */
  sendTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
});

type Kept = NonNullable<z.infer<typeof Input>["record"]>;

function recordGaps(r: Kept) {
  const need = ["identity", "capturedOn", "wording", "source"] as const;
  return need.filter((k) => r[k] === undefined);
}

/** What a customer's or an event contact's record still lacks. */
function contactGaps(r: Kept | undefined): string[] {
  const need = [["identity", "who"], ["capturedOn", "when"],
    ["source", "how"], ["channel", "which channel"]] as const;
  return need.filter(([k]) => r?.[k] === undefined)
    .map(([k, word]) => `${word} (${k})`);
}

type Hold = (rule: string, reason: string, source?: string) => void;

function basisHolds(f: z.infer<typeof Input>, hold: Hold): void {
  if (["purchased", "scraped", "unknown"].includes(f.basis)) hold(
    "no-usable-basis", `A list with the basis "${f.basis}" cannot be `
    + "used for marketing.");
  if (f.basis === "existing-customer" || f.basis === "event-scan") {
    const gaps = contactGaps(f.record);
    if (gaps.length) hold("basis-needs-record", `${f.basis} contacts need `
      + `a consent record; it lacks: ${gaps.join(", ")}.`);
  }
  if (f.basis === "opt-in") {
    const gaps = f.record === undefined ? ["the whole record"]
      : recordGaps(f.record);
    if (gaps.length) hold("consent-record-incomplete",
      `The consent record lacks: ${gaps.join(", ")}.`);
  }
  const given = f.record?.channel;
  if (given !== undefined && given !== f.channel) hold(
    "consent-other-channel",
    `The consent was given for ${given}, not for ${f.channel}.`);
}

/** Calls, SMS and WhatsApp promotion: the agency default 09:00 to
 * 18:00; the TDRA outer limit 07:00 to 21:00 is open to messages only,
 * and only when the client confirmed it in writing
 * (org/settled/uae.json). */
function sendWindow(f: z.infer<typeof Input>, hold: Hold): void {
  if (!["sms", "whatsapp", "call"].includes(f.channel)) return;
  const call = f.channel === "call";
  const [from, to] = f.widerWindowConfirmed && !call
    ? ["07:00", "21:00"] : ["09:00", "18:00"];
  const source = call ? CALLS : TDRA;
  if (f.sendTime === undefined) {
    hold("send-time-missing", call ? "No time is given for the call."
      : "No send time is given for the message.", source);
  } else if (f.sendTime < from! || f.sendTime >= to!) hold(
    "outside-send-window", `${f.sendTime} is outside ${from} to ${to}.`,
    source);
}

/** Checks a send against the list's basis and the channel's rules. */
export function marketingPreflightConsent(input: unknown):
  MarketingGateResult | MarketingPreflightRefusal {
  const p = Input.safeParse(input);
  if (!p.success) return marketingPreflightBad();
  const f = p.data;
  const holds: MarketingPreflightFinding[] = [];
  const hold = (rule: string, reason: string, source = EM) =>
    holds.push({ rule, reason, source });
  basisHolds(f, hold);
  if (f.withdrawnRemoved !== true) hold("withdrawn-not-removed",
    "People who withdrew are not shown to be removed from the list.");
  if (["email", "sms", "whatsapp"].includes(f.channel)
    && f.unsubscribeInPiece !== true) hold("no-unsubscribe",
    "The message has no way to unsubscribe.");
  sendWindow(f, hold);
  return marketingPreflightResult("consent", holds);
}
