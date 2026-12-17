// LEDGER 4nq: Telr holds with an `auth` transaction; capture and
// release are follow-up calls to the remote API. A hold is let go with
// `release` (Telr's "void" cancels a sale or a refund), never refunded.
import { describe, expect, it } from "vitest";
import { advice, AUTH, input, rig, STORE } from "./kit";

const NOW = 1_800_000_000_000;
const held = (over: Record<string, string> = {}) => advice({
  tran_type: "auth", tran_ref: "040035754099", tran_amount: "105.00",
  ...over });
const aut = { status: 200, body: "<remote><auth><status>A</status>"
  + "<tranref>040035754100</tranref></auth></remote>" };
const hold = (r = rig()) => ({ ...r, h: r.pay.hold! });
const ref = { ref: "040035754099", amount: 10_500, idempotencyKey: "k-1" };

describe("the hold page", () => {
  it("asks Telr for an auth, not a sale", async () => {
    const { h, seen } = hold();
    expect(await h.createHold(input)).toMatchObject({ ok: true });
    const body = JSON.parse(seen[0]!.body);
    expect(body.order.trantype).toBe("auth");
  });
  it("a plain page names no transaction type", async () => {
    const { pay, seen } = rig();
    await pay.create(input);
    expect(JSON.parse(seen[0]!.body).order).not.toHaveProperty("trantype");
  });
  it("keeps the same window as the package says", () => {
    expect(hold().h.windowDays).toBe(7);
  });
});

describe("the hold advice", () => {
  it("an authorised auth is a hold, with Telr's reference", async () => {
    expect(await hold().h.verifyHold(held(), "", NOW)).toMatchObject({
      ok: true, event: { kind: "held", ref: "040035754099",
        request: "demo-2026-12", amount: 10_500, client: "demo-bakery" } });
  });
  it("a declined auth is a failure; a sale is not a hold", async () => {
    expect(await hold().h.verifyHold(held({ tran_status: "D" }), "", NOW))
      .toMatchObject({ ok: true, event: { kind: "failed" } });
    expect(await hold().h.verifyHold(advice(), "", NOW))
      .toMatchObject({ ok: false, code: "not-for-us" });
  });
  it("a forged advice is refused", async () => {
    expect(await hold().h.verifyHold(held({}).replace("105.00", "1.00"),
      "", NOW)).toMatchObject({ ok: false, code: "bad-signature" });
  });
  it("the plain port still leaves an auth alone", async () => {
    expect(await hold().pay.verify(held(), "", NOW))
      .toMatchObject({ ok: false, code: "not-for-us" });
  });
});

describe("capture and release", () => {
  it("capture posts a capture to the remote address, with the amount",
    async () => {
      const { h, seen } = hold(rig(async () => aut));
      expect(await h.capture(ref)).toEqual({ ok: true });
      expect(seen[0]!.url).toBe("https://secure.telr.com/gateway/remote.xml");
      expect(seen[0]!.body).toContain("<type>capture</type>");
      expect(seen[0]!.body).toContain("<amount>105.00</amount>");
      expect(seen[0]!.body).toContain("<ref>040035754099</ref>");
      expect(seen[0]!.body).toContain(`<store>${STORE}</store>`);
    });
  it("release posts a release, never a void or a refund", async () => {
    const { h, seen } = hold(rig(async () => aut));
    expect(await h.release(ref)).toEqual({ ok: true });
    expect(seen[0]!.body).toContain("<type>release</type>");
    expect(seen[0]!.body).not.toMatch(/void|refund/);
  });
  it("a status other than A is a refusal that hides the key", async () => {
    const { h } = hold(rig(async () => ({ status: 200,
      body: "<remote><auth><status>E</status></auth></remote>" })));
    const r = await h.capture(ref);
    expect(r).toMatchObject({ ok: false, code: "provider-refused" });
    expect(JSON.stringify(r)).not.toContain(AUTH);
  });
  it("no key, a bad reference, or no answer is refused", async () => {
    const none = hold(rig(async () => aut, { authKey: async () => null }));
    expect(await none.h.capture(ref)).toMatchObject(
      { ok: false, code: "not-connected" });
    const { h, seen } = hold(rig(async () => aut));
    expect(await h.capture({ ...ref, ref: "x</ref><type>refund" }))
      .toMatchObject({ ok: false, code: "bad-input" });
    expect(seen).toEqual([]);
    const down = hold(rig(async () => { throw new Error("net"); }));
    expect(await down.h.release(ref)).toMatchObject({ code: "timeout" });
  });
});
