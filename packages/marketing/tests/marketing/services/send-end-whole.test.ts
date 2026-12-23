import { describe, expect, it } from "vitest";
import { marketingSendEnd } from "../../../src/marketing/services/send-end";

async function ended(reason: string) {
  let kept = "";
  const held = { record: { state: "held" }, version: 1 };
  const tx = { get: async () => ({ ok: true, ...held }),
    replace: async (_c: string, _n: string, r: any) => {
      kept = r.answerData.reason;
      return { ok: true };
    } };
  const ports = { store: { transaction: async (_c: string, f: any) =>
    f(tx) }, notify: { put: async () => ({ ok: true }) } };
  await marketingSendEnd(ports as never, { id: "a1", client: "c",
    allowedBy: { by: "rule" } } as never, "2026-12-07T00:00:00Z", reason);
  return kept;
}

describe("the reason a send ended", () => {
  it("is kept whole", async () => {
    const long = "The provider said no. ".repeat(60);
    expect(await ended(long)).toBe(long);
  });
  it("says so when it cannot all be kept", async () => {
    expect(await ended("x".repeat(9_000))).toMatch(/\[cut\]$/);
  });
});
