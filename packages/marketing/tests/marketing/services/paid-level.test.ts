// Level 1 stands on the client's yes to the brief and the PAID record
// (LEDGER 5dr): no plan is approved by anybody, and nothing else lifts
// a client from level 0.
import { describe, expect, it } from "vitest";
import { marketingRecordPaidYes }
  from "../../../src/marketing/services/paid-level";

const AT = "2026-12-01T09:00:00.000Z";
const YES = { at: AT, by: "u-owner-1", hash: "a".repeat(64) };

function store(order: object, sw: object = {}) {
  const held = { level: 0, planApproved: false, review: "on", pauses: [],
    ...sw } as any;
  const kept = { sw: held };
  return { kept, port: {
    get: async (_c: string, kind: string) => kind === "switch"
      ? { ok: true, record: kept.sw, version: 1 }
      : { ok: true, record: order, version: 1 },
    replace: async (_c: string, _k: string, r: any) => {
      kept.sw = r; return { ok: true };
    },
  } as never };
}

const lift = (s: ReturnType<typeof store>) =>
  marketingRecordPaidYes(s.port, { client: "c", order: "o-1", at: AT });

describe("the level a paid yes stands for", () => {
  it("is 1 once the order is paid and said yes to", async () => {
    const s = store({ state: "paid", briefYes: YES });
    expect((await lift(s)).ok).toBe(true);
    expect(s.kept.sw).toMatchObject({ planApproved: true, level: 1,
      changedBy: { userId: "u-owner-1", role: "client-owner" } });
  });
  it.each([["unpaid", { state: "open", briefYes: YES }],
    ["no yes", { state: "paid" }]])("stays 0 when %s", async (_n, o) => {
    const s = store(o);
    expect((await lift(s)).ok).toBe(false);
    expect(s.kept.sw).toMatchObject({ planApproved: false, level: 0 });
  });
  it("stays 0 while paused", async () => {
    const s = store({ state: "paid", briefYes: YES },
      { pauses: [{ by: "operator", at: AT }] });
    await lift(s);
    expect(s.kept.sw).toMatchObject({ planApproved: true, level: 0 });
  });
});
