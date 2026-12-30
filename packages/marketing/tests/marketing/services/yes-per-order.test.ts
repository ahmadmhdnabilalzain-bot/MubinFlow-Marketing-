// The client's yes is kept per order (lead's ruling on LEDGER 5dw): the
// chat is one per service and a second order overwrites it, so the order
// record holds its own yes. Reopening one order leaves the other's.
import { describe, expect, it } from "vitest";
import { marketingYesOnOrder }
  from "../../../src/marketing/services/intake-chat-yes";

function store() {
  const kept = new Map<string, any>([["o-1", { id: "o-1" }],
    ["o-2", { id: "o-2" }]]);
  return { kept, port: {
    get: async (_c: string, _k: string, key: string) => kept.has(key)
      ? { ok: true, record: kept.get(key), version: 1 } : { ok: false },
    replace: async (_c: string, _k: string, r: any) => {
      kept.set(r.id, r); return { ok: true };
    },
  } as never };
}

const yes = (hash: string) => ({ at: "2026-12-25T00:00:00Z", by: "c",
  hash });

describe("the yes kept on the order", () => {
  it("stands for each order of one service; a reopen voids only its own",
    async () => {
      const s = store();
      await marketingYesOnOrder(s.port, "c", "o-1", yes("a".repeat(64)));
      await marketingYesOnOrder(s.port, "c", "o-2", yes("b".repeat(64)));
      expect(s.kept.get("o-1").briefYes.hash).toBe("a".repeat(64));
      await marketingYesOnOrder(s.port, "c", "o-2", null);
      expect(s.kept.get("o-1").briefYes.hash).toBe("a".repeat(64));
      expect(s.kept.get("o-2")).toEqual({ id: "o-2" });
    });
  it("keeps the platforms of the form the yes was given to", async () => {
    const s = store();
    await marketingYesOnOrder(s.port, "c", "o-1", yes("a".repeat(64)),
      { platforms: [{ platform: "instagram", handle: "x" }], goal: "g" });
    expect(s.kept.get("o-1").briefYes.platforms).toEqual(["instagram"]);
    await marketingYesOnOrder(s.port, "c", "o-2", yes("b".repeat(64)));
    expect(s.kept.get("o-2").briefYes).not.toHaveProperty("platforms");
  });

  it("keeps the last agreed ad budget until a new yes", async () => {
    const s = store();
    await marketingYesOnOrder(s.port, "c", "o-1", yes("a".repeat(64)),
      undefined, 6000);
    await marketingYesOnOrder(s.port, "c", "o-1", null);
    expect(s.kept.get("o-1").adYes).toMatchObject({ aed: 6000 });
    await marketingYesOnOrder(s.port, "c", "o-1", yes("b".repeat(64)),
      undefined, 4000);
    expect(s.kept.get("o-1").adYes).toEqual({ aed: 4000,
      ...yes("b".repeat(64)) });
  });
  it("says so when the order is not on file", async () => {
    expect(await marketingYesOnOrder(store().port, "c", "o-9", null))
      .toBe(true);
  });
});
