// The scripted proof of the brief, against a Meta the tests run.
import { describe, expect, it } from "vitest";
import {
  CLIENT, START, hook, input, person, rig, sends, signed,
} from "./kit";

const T0 = String(Date.parse(START) / 1000);
const body = (r: { body?: Uint8Array }) =>
  JSON.parse(new TextDecoder().decode(r.body));

describe("a send to five", () => {
  it("leaves out no consent and withdrawn, and names them", async () => {
    const r = await rig();
    const a: any = await r.wa.send(r.cap, CLIENT, input());
    expect(a.ok).toBe(true);
    expect(a.sent).toHaveLength(3);
    expect(a.leftOut).toEqual([
      { phone: "+971500000003", why: "no-consent" },
      { phone: "+971500000004", why: "withdrawn" }]);
    const out = sends(r.seen);
    expect(out).toHaveLength(3);
    expect(out.map((x) => body(x).to)).not.toContain("971500000003");
    expect(body(out[0]!).template).toMatchObject({ name: "spring_offer",
      components: [{ type: "body" }] });
  });
  it("a repeat with the same key sends nothing", async () => {
    const r = await rig();
    const first: any = await r.wa.send(r.cap, CLIENT, input());
    const before = r.seen.length;
    const again: any = await r.wa.send(r.cap, CLIENT, input());
    expect(r.seen.length).toBe(before);
    expect(again).toMatchObject({ ok: true, replayed: true });
    expect(again.sent).toEqual(first.sent);
  });
  it("outside the hours is refused, and nothing is sent", async () => {
    const r = await rig();
    r.host.test.clock.advance(8 * 3_600_000); // 21:00 Gulf time
    const a: any = await r.wa.send(r.cap, CLIENT, input());
    expect(a).toMatchObject({ ok: false, code: "outside-hours" });
    expect(sends(r.seen)).toHaveLength(0);
  });
  it("an unapproved template is refused before any send", async () => {
    const r = await rig();
    const a: any = await r.wa.send(r.cap, CLIENT, input({
      template: { name: "new_offer", language: "en" } }));
    expect(a).toMatchObject({ ok: false, code: "template-not-approved" });
    expect(a.message).toContain("PENDING");
    expect(sends(r.seen)).toHaveLength(0);
  });
  it("a bought list, or one with no source, is refused whole",
    async () => {
      const r = await rig();
      for (const listSource of [{ kind: "bought" as const,
        description: "a vendor" }, { kind: "own-collected" as const,
        description: " " }]) {
        const a: any = await r.wa.send(r.cap, CLIENT,
          input({ listSource }));
        expect(a).toMatchObject({ ok: false, code: "list-refused" });
      }
      expect(r.seen).toHaveLength(0);
    });
});

describe("events read back", () => {
  it("a refused delivery and a stop are withdrawals to store",
    async () => {
      const r = await rig();
      await r.wa.send(r.cap, CLIENT, input());
      const c = signed(hook("messages", { statuses: [
        { id: "wamid.1", status: "failed", timestamp: T0,
          recipient_id: "971500000001", errors: [{ code: 131050,
            title: "chose to stop receiving marketing" }] },
        { id: "wamid.2", status: "delivered", timestamp: T0,
          recipient_id: "971500000002" }],
      messages: [{ from: "971500000005", type: "text", timestamp:
        String(Number(T0) + 60), text: { body: " STOP " } }] }));
      const a: any = await r.wa.callback(CLIENT, c.raw, c.sig);
      expect(a.ok).toBe(true);
      expect(a.events.map((e: any) => e.kind)).toEqual(
        ["status", "status", "inbound"]);
      expect(a.withdrawals).toEqual([
        { channel: "whatsapp", purpose: "marketing", phone:
          "971500000001", at: "2026-12-07T09:00:00.000Z",
        how: "delivery-refusal" },
        { channel: "whatsapp", purpose: "all", phone: "971500000005",
          at: "2026-12-07T09:01:00.000Z", how: "stop-word" }]);
      const next: any = await r.wa.send(r.cap, CLIENT, input({
        idempotencyKey: "campaign-2", recipients: [
          person("+971500000001"), person("+971500000005"),
          person("+971500000002")] }));
      expect(next.leftOut.map((x: any) => x.why)).toEqual(
        ["stopped-since", "stopped-since"]);
      expect(next.sent).toHaveLength(1);
    });
  it("a person stopping in their settings is a withdrawal", async () => {
    const r = await rig();
    const c = signed(hook("user_preferences", { user_preferences: [
      { wa_id: "971500000002", category: "marketing_messages",
        value: "stop", timestamp: Number(T0) }] }));
    const a: any = await r.wa.callback(CLIENT, c.raw, c.sig);
    expect(a.withdrawals[0]).toMatchObject({ phone: "971500000002",
      how: "user-setting", purpose: "marketing" });
  });
  it("bad signatures are refused; repeated call-backs once",
    async () => {
      const r = await rig();
      const c = signed(hook("messages", { statuses: [] }));
      const bad: any = await r.wa.callback(CLIENT, c.raw, "sha256=00");
      expect(bad).toMatchObject({ ok: false, code: "bad-signature" });
      expect((await r.wa.callback(CLIENT, c.raw, c.sig) as any).ok)
        .toBe(true);
      expect(await r.wa.callback(CLIENT, c.raw, c.sig))
        .toMatchObject({ ok: true, duplicate: true });
    });
  it("template and limit changes come back as events", async () => {
    const r = await rig();
    const t = signed(hook("message_template_status_update", { event:
      "REJECTED", message_template_id: 7, message_template_name: "x_y",
    message_template_language: "en", reason: "ABUSIVE_CONTENT" }));
    const a: any = await r.wa.callback(CLIENT, t.raw, t.sig);
    expect(a.events[0]).toMatchObject({ kind: "template",
      event: "REJECTED", reason: "ABUSIVE_CONTENT" });
  });
});

describe("keys stay out of every message", () => {
  it("the token is in a header only", async () => {
    const r = await rig();
    const a = await r.wa.send(r.cap, CLIENT, input());
    expect(r.seen.every((x) => x.headers.authorization
      === `Bearer ${r.token}`)).toBe(true);
    expect(r.seen.some((x) => x.url.includes(r.token))).toBe(false);
    expect(JSON.stringify(a)).not.toContain(r.token);
  });
});
