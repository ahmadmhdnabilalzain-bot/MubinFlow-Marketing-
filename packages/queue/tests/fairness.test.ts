import { describe, expect, it } from "vitest";
import { claim, complete, enqueue, QUEUE_DEFAULTS } from "../src";
import { freshQueue, hand } from "./kit";

// W-CAPACITY: a big order must not starve the small ones, and must
// not leave slots idle when nobody else waits.
const CAPS = { ...QUEUE_DEFAULTS, perClient: 4, perKind: 4,
  kinds: { "finish-act": 4 } };

async function flood(db: Awaited<ReturnType<typeof freshQueue>>,
  now: ReturnType<typeof hand>, n: number) {
  for (let i = 0; i < n; i++) {
    await enqueue(db, now, { id: `big${i}`, client: "big-co",
      kind: "finish-act" });
  }
}

describe("the caps and the lent caps", () => {
  it("with no lending a big order holds to its cap", async () => {
    const db = await freshQueue(), now = hand();
    await flood(db, now, 30);
    const got = await claim(db, now, "w1", 20, CAPS);
    expect(got).toHaveLength(4);
  });

  it("lends idle slots when no one else waits within caps", async () => {
    const db = await freshQueue(), now = hand();
    await flood(db, now, 30);
    const got = await claim(db, now, "w1", 20,
      { ...CAPS, lendClient: 12 });
    expect(got).toHaveLength(12);
  });

  it("a small client arriving later takes the very next slot",
    async () => {
      const db = await freshQueue(), now = hand();
      await flood(db, now, 30);
      const lent = { ...CAPS, lendClient: 12 };
      const first = await claim(db, now, "w1", 12, lent);
      expect(first).toHaveLength(12);
      await enqueue(db, now, { id: "s1", client: "small-co",
        kind: "finish-act" });
      await enqueue(db, now, { id: "s2", client: "small-co",
        kind: "finish-act" });
      await complete(db, now, first[0]!, null);
      await complete(db, now, first[1]!, null);
      const next = await claim(db, now, "w1", 2, lent);
      expect(next.map((u) => u.client)).toEqual(["small-co", "small-co"]);
    });

  it("many clients each get their turn before any second turn",
    async () => {
      const db = await freshQueue(), now = hand();
      await flood(db, now, 30);
      for (const c of ["a-co", "b-co", "c-co"]) {
        await enqueue(db, now, { id: `${c}-1`, client: c,
          kind: "finish-act" });
      }
      const got = await claim(db, now, "w1", 4,
        { ...CAPS, lendClient: 12 });
      expect(new Set(got.map((u) => u.client)).size).toBe(4);
    });

  it("the lent cap is never over the whole of the client's units",
    async () => {
      const db = await freshQueue(), now = hand();
      await flood(db, now, 30);
      const got = await claim(db, now, "w1", 5,
        { ...CAPS, perClient: 2, lendClient: 3 });
      expect(got).toHaveLength(3);
    });
});
