// A mail door over the email connector (`packages/connect-email`). The
// connector sends marketing mail only: each recipient needs a consent
// record, a verified domain, an unsubscribe way out and the weekly
// cap. An enquiry note to the client's own mailbox goes through it
// with the client's written authorisation as that record. A cap or a
// refusal comes back as a code, never as a silent loss.
import type { EmailConnector } from "@payroll/marketing-connect-email";
import type { InboxAnswer, InboxNote, InboxPort } from "./ports";

export type InboxConfig = {
  /** The client's verified sending domain, and the sender on it. */
  domain: string; from: { address: string; name?: string };
  /** When the client wrote that its mailbox may receive these notes. */
  authorisedAt: string;
  /** Where the stop link of the note leads (`{id}` once, https). */
  unsubscribe: { urlTemplate: string; mailto?: string };
  /** Mailgun's test mode: accepted and not delivered. */
  testMode?: boolean;
};

const ALL_DAY = { from: "00:00", to: "23:59",
  days: [0, 1, 2, 3, 4, 5, 6] };

type Sent = { sent?: { messageId: string }[]; unknown?: string[];
  leftOut?: { reason: string }[]; refused?: { reason: string }[] };

function readSend(a: { ok: boolean } & Sent): InboxAnswer {
  const one = a.sent?.[0];
  if (one) return { ok: true, ref: one.messageId };
  const why = a.leftOut?.[0]?.reason ?? a.refused?.[0]?.reason;
  if (a.unknown?.length) return { ok: false, code: "outcome-unknown",
    message: "the mail provider gave no answer; not sent again" };
  return { ok: false, code: why ?? "not-sent",
    message: `the note was not sent (${why ?? "no reason given"})` };
}

export function emailInbox(email: Pick<EmailConnector, "send">,
  c: InboxConfig): InboxPort {
  return { async deliver(cap, client, note: InboxNote) {
    const a = await email.send(cap, client, {
      idempotencyKey: note.idempotencyKey, domain: c.domain,
      from: c.from, subject: note.subject, text: note.text,
      campaign: "site-form-note", listSource: "own-signups",
      recipients: [{ id: "form-inbox", address: note.to, consent: {
        consent: "marketing-email", givenAt: c.authorisedAt,
        how: "written" } }],
      hours: ALL_DAY, weeklyCap: 14, unsubscribe: c.unsubscribe,
      ...(c.testMode ? { testMode: true } : {}) });
    return a.ok ? readSend(a as never)
      : { ok: false, code: a.code, message: a.message };
  } };
}
