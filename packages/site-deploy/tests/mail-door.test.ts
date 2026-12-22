// The company mailbox through Cloudflare's send_email binding. Sending
// stays off until the setting says on.
import { describe, expect, test } from "vitest";
import { mailDoor, type MailEnv } from "../src/adapters/cloudflare-mail";

const note = { idempotencyKey: "k", to: "team@demo.example",
  subject: "s", text: "t" };
type Send = NonNullable<MailEnv["EMAIL"]>["send"];
const env = (send: Send,
  o: Partial<MailEnv> = {}): MailEnv => ({ MAIL_SENDING: "on",
  SITE_FORM_INBOX: "team@demo.example", MAIL_FROM: "form@demo.example",
  EMAIL: { send }, ...o });

describe("the mail door", () => {
  test("there is none while sending is off or a setting is gone", () => {
    const ok = async () => ({});
    const gone: Partial<MailEnv>[] = [{ MAIL_SENDING: "" },
      { MAIL_FROM: "" }, { SITE_FORM_INBOX: "" }];
    for (const o of gone) {
      expect(mailDoor(env(ok, o))).toBeUndefined();
    }
    const { EMAIL: _none, ...unbound } = env(ok);
    expect(mailDoor(unbound)).toBeUndefined();
  });
  test("sends the note from our sender to the mailbox", async () => {
    const sent: unknown[] = [];
    const a = await mailDoor(env(async (m) => {
      sent.push(m); return { messageId: "m1" };
    }))!.deliver({}, "demo", note);
    expect(a).toEqual({ ok: true, ref: "m1" });
    expect(sent).toEqual([{ from: "form@demo.example",
      to: "team@demo.example", subject: "s", text: "t" }]);
  });
  test("a refusal gives its code and nothing the visitor typed",
    async () => {
      const a = await mailDoor(env(async () => {
        throw Object.assign(new Error("t team@demo.example"),
          { code: "E_SENDER_NOT_VERIFIED" });
      }))!.deliver({}, "demo", note);
      expect(a).toEqual({ ok: false, code: "E_SENDER_NOT_VERIFIED",
        message: "the send failed" });
    });
});
