// Withdrawals survive a failed read of a call-back; a send that may
// have gone is not repeated; hours hold through a whole batch.
import { describe, expect, it } from "vitest";
import { memoryLedger } from "../src";
import {
  CLIENT, healthy, hook, input, json, person, rig, sends, signed,
  type Rule,
} from "./kit";

const stop = () => signed(hook("user_preferences", { user_preferences: [{
  wa_id: "971500000001", category: "marketing_messages", value: "stop",
  timestamp: "1796634000" }] }));
const only = (...phones: string[]) => ({
  recipients: phones.map((p) => person(p)) });

describe("a call-back", () => {
  it("is read again when the first reading failed", async () => {
    const inner = memoryLedger();
    let fail = true;
    const r = await rig(healthy, { ledger: { ...inner,
      note: async (...a) => {
        if (fail) { fail = false; throw new Error("store down"); }
        return inner.note(...a);
      } } });
    const c = stop();
    await r.wa.callback(CLIENT, c.raw, c.sig).catch(() => null);
    const again: any = await r.wa.callback(CLIENT, c.raw, c.sig);
    expect(again.withdrawals).toHaveLength(1);
    const third: any = await r.wa.callback(CLIENT, c.raw, c.sig);
    expect(third.duplicate).toBe(true);
  });
  it("with a signature of odd letters is refused as unsigned", async () => {
    const r = await rig();
    const out: any = await r.wa.callback(CLIENT, "{}", `sha256=${
      "é".repeat(64)}`);
    expect(out.code).toBe("bad-signature");
  });
});

describe("a send", () => {
  it("answered with a server error is not sent again", async () => {
    const broken: Rule = (q, u) => q.method === "POST"
      && u.pathname.endsWith("/messages")
      ? json(500, { error: { code: 1, message: "unknown" } }) : undefined;
    const r = await rig([broken, ...healthy]);
    const i = input(only("+971500000001"));
    const a: any = await r.wa.send(r.cap, CLIENT, i);
    expect(a.unknown).toHaveLength(1);
    await r.wa.send(r.cap, CLIENT, i);
    expect(sends(r.seen)).toHaveLength(1);
  });
  it("leaves out a number written without its country code", async () => {
    const r = await rig();
    const a: any = await r.wa.send(r.cap, CLIENT,
      input(only("0501234567", "00971501234567")));
    expect(a.leftOut.map((x: any) => x.why))
      .toEqual(["invalid-number", "invalid-number"]);
    expect(sends(r.seen)).toHaveLength(0);
  });
  it("stops when the hours end part way through", async () => {
    let now = "2026-12-07T13:59:00.000Z"; // 17:59 Gulf time
    const late: Rule = (q, u) => {
      if (q.method === "POST" && u.pathname.endsWith("/messages")) {
        now = "2026-12-07T14:01:00.000Z";
      }
      return undefined;
    };
    const r = await rig([late, ...healthy], { clock: {
      now: async () => ({ ok: true, instant: now }) } as never });
    const a: any = await r.wa.send(r.cap, CLIENT,
      input(only("+971500000001", "+971500000002")));
    expect(a.sent).toHaveLength(1);
    expect(a.notAttempted).toEqual([{ phone: "+971500000002" }]);
  });
  it("run twice at once reports nobody as missing", async () => {
    const r = await rig();
    const i = input(only("+971500000001", "+971500000002"));
    await Promise.all([r.wa.send(r.cap, CLIENT, i),
      r.wa.send(r.cap, CLIENT, i)]);
    const after: any = await r.wa.send(r.cap, CLIENT, i);
    expect(after.sent.length + after.unknown.length).toBe(2);
    expect(sends(r.seen)).toHaveLength(2);
  });
});

describe("templates", () => {
  it("are read to the last page", async () => {
    const t = (name: string) => ({ id: "55", name, language: "en",
      status: "APPROVED", category: "UTILITY", components: [] });
    const paged: Rule = (q, u) => q.method === "GET"
      && u.pathname.endsWith("/message_templates")
      ? u.searchParams.get("after") === "c1"
        ? json(200, { data: [t("second")] })
        : json(200, { data: [t("first")], paging: {
          cursors: { after: "c1" }, next: "https://graph.facebook.com/x" } })
      : undefined;
    const r = await rig([paged]);
    const a: any = await r.wa.templates(CLIENT);
    expect(a.templates.map((x: any) => x.name)).toEqual(["first", "second"]);
  });
});
