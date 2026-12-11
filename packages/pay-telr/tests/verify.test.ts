import { describe, expect, it } from "vitest";
import { advice, rig, SECRET } from "./kit";

const NOW = 1_800_000_000_000;
const { pay } = rig();
const v = (b: string) => pay.verify(b, "", NOW);

describe("verify", () => {
  it("reads a signed, authorised sale as paid", async () => {
    expect(await v(advice())).toMatchObject({ ok: true, event: {
      id: "040035754014:sale:A", kind: "paid", client: "demo-bakery",
      period: "demo-2026-12", amount: 10_500, currency: "AED",
      session: "demo-bakery.demo-2026-12.0123456789ab" } });
  });
  it("gives the same event id each time Telr repeats the advice",
    async () => {
      const a = await v(advice()), b = await v(advice());
      expect(a).toEqual(b);
    });
  it("refuses a forged, altered or unsigned advice", async () => {
    expect(await v(advice({}, "another-secret")))
      .toMatchObject({ code: "bad-signature" });
    const body = advice().replace("105.00", "1.00");
    expect(await v(body)).toMatchObject({ code: "bad-signature" });
    expect(await v(advice().replace(/&tran_check=.*/, "")))
      .toMatchObject({ code: "bad-signature" });
    expect(await v("")).toMatchObject({ code: "bad-signature" });
  });
  it("needs the webhook secret, naming it", async () => {
    const r = await rig(undefined, { webhookSecret: async () => null })
      .pay.verify(advice(), "", NOW);
    expect(JSON.stringify(r)).toContain("telr-webhook-secret");
  });
  it("maps a decline to failed and holds to not-for-us", async () => {
    expect(await v(advice({ tran_status: "D" })))
      .toMatchObject({ event: { kind: "failed" } });
    expect(await v(advice({ tran_status: "H" })))
      .toMatchObject({ code: "not-for-us" });
    expect(await v(advice({ tran_type: "auth" })))
      .toMatchObject({ code: "not-for-us" });
    expect(await v(advice({ tran_type: "capture" })))
      .toMatchObject({ event: { kind: "paid" } });
    expect(await v(advice({ tran_type: "refund" })))
      .toMatchObject({ code: "not-for-us" });
  });
  it("refuses another store, a foreign cart and a test in live mode",
    async () => {
      expect(await v(advice({ tran_store: "999" })))
        .toMatchObject({ code: "bad-event" });
      expect(await v(advice({ tran_cartid: "wp-order-77" })))
        .toMatchObject({ code: "not-for-us" });
      const live = rig(undefined, { mode: "live" }).pay;
      expect(await live.verify(advice(), "", NOW))
        .toMatchObject({ code: "not-for-us" });
      expect(await live.verify(advice({ tran_test: "0" }), "", NOW))
        .toMatchObject({ ok: true });
      expect(await v(advice({ tran_test: "0" })))
        .toMatchObject({ code: "not-for-us" });
    });
  it("refuses an amount that is not money", async () => {
    expect(await v(advice({ tran_amount: "1e3" })))
      .toMatchObject({ code: "bad-event" });
  });
  it("matches Telr's worked rule: secret, then fields, colon-joined",
    async () => {
      const { createHash } = await import("node:crypto");
      const f = new URLSearchParams(advice());
      const parts = ["tran_store", "tran_type", "tran_class", "tran_test",
        "tran_ref", "tran_prevref", "tran_firstref", "tran_order",
        "tran_currency", "tran_amount", "tran_cartid", "tran_desc",
        "tran_status", "tran_authcode", "tran_authmessage"]
        .map((k) => f.get(k) ?? "");
      const want = createHash("sha1")
        .update([SECRET, ...parts].join(":")).digest("hex");
      expect(f.get("tran_check")).toBe(want);
    });
});
