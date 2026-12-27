// The pre-make gate (LEDGER 4tp, 4tr) in runFalOp: a refused plan returns
// before any call, so the fake provider sees no request at all.
import { describe, expect, it } from "vitest";
import { planFalOp, runFalOp } from "../src";
import { CLIENT, falQueue } from "./kit";
import { config } from "../../../tools/lib/pre-make.mjs";

const CK: any = { check: { notes: [], sections: [] } };
const paused: any = { ...config(), visualMaking: { paused: true } };
const live: any = { ...config(), visualMaking: { paused: false } };

async function run(prompt: string, premake: unknown) {
  const s = falQueue("image");
  const op: any = planFalOp("nano_banana_3", "generate", { prompt }, CK);
  const out: any = await runFalOp({ client: CLIENT, planId: "plan-call-1",
  work: "piece",
    key: "id:secret",
    http: s.http, timeoutMs: 60_000, filmDelivery: "inline",
    sleep: async () => {}, ceilings: {}, references: [], premake,
    checklist: live.requiredGuidelines } as any,
  op);
  return { out, seen: s.seen };
}

describe("the pre-make gate in runFalOp", () => {
  it("makes no call while visual making is paused (4tr)", async () => {
    const { out, seen } = await run("a loaf on a plate", paused);
    expect(out.ok).toBe(false);
    expect(out.code).toBe("render-refused");
    expect(out.message).toMatch(/paused/);
    expect(seen).toHaveLength(0);
  });

  it("makes no call for a banned prompt, even when not paused", async () => {
    const { out, seen } = await run("a neon sign", live);
    expect(out.ok).toBe(false);
    expect(out.message).toMatch(/neon/);
    expect(seen).toHaveLength(0);
  });

  it("goes ahead with a clean plan when not paused", async () => {
    const { out, seen } = await run("a loaf on a plate", live);
    expect(out.ok).toBe(true);
    expect(seen.length).toBeGreaterThan(0);
  });
});
