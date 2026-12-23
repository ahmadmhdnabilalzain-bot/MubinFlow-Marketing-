// What the handler answers: a receipt with no personal data, or a
// refusal with the words for the visitor in their language. A hold
// names the doors that failed and the ones that took the enquiry.
import type { MarketingClock } from "@payroll/marketing/marketing";
import { notice, type Notice } from "./notices";
import type { CrmPort, InboxPort } from "./ports";
import type { Lang } from "./spec";

export type Door = "crm" | "inbox";
export type Handed = { door: Door; ref?: string;
  state: "written" | "held-for-client" | "delivered" };
export type Doors = { crm?: CrmPort; inbox?: InboxPort;
  clock: MarketingClock; cap: unknown };
export type Receipt = { formId: string; submissionId: string; at: string;
  doors: Handed[] };
export type Hold = { failed: { door: Door; reason: string }[];
  handed: Handed[] };
export type SubmitCode = "invalid-input" | "wrong-form" | "spam"
  | "no-consent" | "card-number" | "not-permitted" | "held" | "platform-error";
export type SubmitAnswer =
  | { ok: true; receipt: Receipt; notice: string }
  | { ok: false; code: SubmitCode; message: string; notice: string;
    reasons?: string[]; hold?: Hold };


export function refuse(code: SubmitCode, n: Notice, lang: Lang,
  more: { message?: string; reasons?: string[]; hold?: Hold } = {}):
  SubmitAnswer {
  return { ok: false, code, notice: notice(n, lang),
    message: more.message ?? notice(n, lang),
    ...(more.reasons ? { reasons: more.reasons } : {}),
    ...(more.hold ? { hold: more.hold } : {}) };
}

