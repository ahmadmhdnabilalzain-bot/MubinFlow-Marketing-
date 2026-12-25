// The mail door: one plain note to the client's own mailbox, through
// whatever transport the host gives. No list, no campaign, no template.
// A refusal comes back as a code, never as a silent loss. Acting once
// per `idempotencyKey` is the transport's own job: nothing is kept here.
import type { InboxNote, InboxPort } from "./ports";

export type PlainSend = (note: InboxNote) =>
  Promise<{ messageId?: string }>;

export function plainInbox(send: PlainSend): InboxPort {
  return { async deliver(_cap, _client, note) {
    try {
      const sent = await send(note);
      return { ok: true, ref: sent.messageId ?? note.idempotencyKey };
    } catch (e) {
      // the code only: a message may repeat an address
      const code = (e as { code?: unknown }).code;
      return { ok: false, message: "the send failed",
        code: typeof code === "string" ? code : "platform-error" };
    }
  } };
}
