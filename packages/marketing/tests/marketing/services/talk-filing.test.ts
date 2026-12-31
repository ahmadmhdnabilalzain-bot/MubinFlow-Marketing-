// A turn code writes into a talk is filed only with its points: its
// author is asked, a gap goes back, and it is never filed bare.
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ALL_POINTS } from "../../../../../tools/lib/points-testkit.mjs";
import {
  marketingMemoryStore, marketingPointedRecords, marketingPointedStore,
  marketingPointsSeat,
  type MarketingPointsSeat,
} from "../../../src/marketing";

const AT = "2026-12-26T09:00:00.000Z";
const open = (id: string) => marketingTalkOpen({ id, client: "cafe",
  channel: "consult", opener: "copywriter", to: "creative-director",
  question: "Which offer leads?" }, AT);
const whole = JSON.stringify({ points: ALL_POINTS });

let asked: string[];
let replies: string[];
const seat: MarketingPointsSeat = async (a) => {
  asked.push(`${a.agent}\n${a.task}`);
  return replies.shift() ?? replies.at(-1) ?? "{}";
};
beforeEach(() => {
  asked = [];
  marketingPointsSeat(seat);
});
afterEach(() => void marketingPointsSeat(undefined));

const filed = async (s: ReturnType<typeof marketingMemoryStore>,
  id: string) => {
  const got = await s.get("cafe", "consult", id);
  if (!got.ok) throw new Error(got.message);
  return got.record as ReturnType<typeof open>;
};

describe("a talk the pointed store files", () => {
  it("asks the author, sends a gap back, then files", async () => {
    const s = marketingPointedStore(marketingMemoryStore());
    replies = ["{}", whole];
    expect((await s.create("cafe", "consult", open("t1"))).ok).toBe(true);
    expect(asked).toHaveLength(2);
    expect(asked[0]).toContain("copywriter\nYou are copywriter.");
    expect(asked[1]).toContain("Sent back.");
    const turn = (await filed(s, "t1")).turns![0]!;
    expect(turn.points!["piece"]).toBe(
      "client cafe, talk t1 of channel consult");
    expect(turn.points!["known"]).toBeDefined();
  });

  it("files no bare turn, and says who left what out", async () => {
    const s = marketingPointedStore(marketingMemoryStore());
    replies = [];
    await s.create("cafe", "consult", open("t2"));
    const t = await filed(s, "t2");
    expect(asked).toHaveLength(3);
    expect(t.turns!.filter((x) => x.kind !== "event")).toEqual([]);
    expect(t.turns!.map((x) => x.text).join("\n"))
      .toContain("copywriter left out: ");
    expect(t.state).toBe("open");
  });

  it("runs a step's other writes once", async () => {
    const mem = marketingMemoryStore();
    const s = marketingPointedStore(mem);
    replies = [whole, whole];
    let runs = 0;
    const out = await s.transaction("cafe", async (tx) => {
      runs += 1;
      await tx.create("cafe", "consult", open("t3"));
      return tx.create("cafe", "consult", open("t4"));
    });
    expect((out as { ok: boolean }).ok).toBe(true);
    // each owed turn rolls the step back once, to ask outside it
    expect(runs).toBe(3);
    expect(asked).toHaveLength(2);
    expect((await filed(mem, "t3")).turns![0]!.points).toBeDefined();
  });

  it("asks no more for a talk that is another at every run", async () => {
    const s = marketingPointedStore(marketingMemoryStore());
    marketingPointsSeat(async (a) => {
      asked.push(a.agent);
      return whole;
    });
    let n = 0;
    await expect(s.transaction("cafe", async (tx) =>
      tx.create("cafe", "consult", open(`new-${n += 1}`))))
      .rejects.toThrow("its points are asked no more");
    expect(asked).toHaveLength(3);
  });

  it("holds a talk kept inside a record the same way", async () => {
    const kept = new Map<string, string>();
    const records = marketingPointedRecords({
      get: async (_c: string, k: string) =>
        kept.has(k) ? JSON.parse(kept.get(k)!) as unknown : undefined,
      put: async (_c: string, k: string, v: unknown) =>
        void kept.set(k, JSON.stringify(v)),
    });
    replies = [whole];
    await records.put("ads-talks", "o1", { talks: [open("t5")] });
    await records.put("ads-talks", "o1", JSON.parse(kept.get("o1")!));
    expect(asked).toHaveLength(1);
    expect(kept.get("o1")).toContain('"points"');
  });
});
