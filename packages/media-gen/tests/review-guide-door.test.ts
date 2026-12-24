// LEDGER 5aw at the two doors into the paid queue: a model whose record
// is stale is refused before any request leaves.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { injectGate, openGate } from "../../../tools/lib/pre-make.mjs";
import { planFalOp, runFalOp } from "../src";
import { standInRecords } from "../../../tools/lib/guide-gate.mjs";
import { CLIENT, falQueue, request, rig, sheet, still }
  from "./kit";

const context = (http: unknown) => ({ client: CLIENT,
  planId: "plan-call-1", key: "id:secret", http, timeoutMs: 60_000,
  filmDelivery: "inline", sleep: async () => {}, ceilings: {},
  references: [] }) as any;

describe("a stale guide record at the paid doors", () => {
  beforeAll(() => {
    // the pause is lifted; the guide records are the real ones
    injectGate(openGate());
    standInRecords(false);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-06-01"));
  });
  afterAll(() => { vi.useRealTimers(); injectGate(null); });

  it("refuses the typed operation and sends nothing", async () => {
    const s = falQueue("video", () => new Uint8Array([1]), 1);
    await rig({ mayLeave: async () => true, http: s.http });
    const op: any = planFalOp("happy_wan", "image-to-video",
      { prompt: "a baker", start_image_url:
        "https://x.example/a.png" }, { check: { notes: [], sections: [] } });
    const out: any = await runFalOp(context(s.http), op);
    expect(out).toMatchObject({ ok: false, code: "render-refused" });
    expect(out.message).toMatch(/older than 30 days/);
    expect(s.seen).toHaveLength(0);
  });

  it("refuses the adapter's make and sends nothing", async () => {
    const s = falQueue("video");
    const r = await rig({ mayLeave: async () => true, http: s.http });
    const ref = await sheet(r, { kind: "video", prompt: "a baker",
      references: await still(r) });
    const out: any = await r.media.generate(CLIENT, request("video",
      { requestSheet: ref, provider: "fal", model: "happy_wan" }));
    expect(out.ok).toBe(false);
    expect(out.message).toMatch(/older than 30 days/);
    expect(s.seen).toHaveLength(0);
  });
});
