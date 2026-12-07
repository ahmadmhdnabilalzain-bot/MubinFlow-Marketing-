import { describe, expect, it } from "vitest";
import {
  claim, complete, enqueue, fail, getUnit, heartbeat, hold, PRIORITY,
  putBack, releaseHeld, unitsOf, QUEUE_DEFAULTS,
} from "../src";
import { freshQueue, hand } from "./kit";

const S = { ...QUEUE_DEFAULTS, perClient: 2, perKind: 1 };

describe("the queue", () => {
  it("keeps one unit for one key", async () => {
    const db = await freshQueue(), now = hand();
    const a = await enqueue(db, now, { id: "u1", client: "acme-co",
      kind: "agent-run", uniqueKey: "k" });
    const b = await enqueue(db, now, { id: "u2", client: "acme-co",
      kind: "agent-run", uniqueKey: "k" });
    expect(a.created).toBe(true);
    expect(b.created).toBe(false);
    expect(b.unit.id).toBe("u1");
  });

  it("serves a person before background, and clients in turn", async () => {
    const db = await freshQueue(), now = hand();
    for (let i = 0; i < 4; i++) {
      await enqueue(db, now, { id: `f${i}`, client: "flood-co",
        kind: "agent-run" });
    }
    await enqueue(db, now, { id: "o1", client: "other-co",
      kind: "agent-run" });
    await enqueue(db, now, { id: "bg", client: "third-co", kind: "study",
      priority: PRIORITY.background });
    await enqueue(db, now, { id: "p1", client: "flood-co", kind: "reply",
      priority: PRIORITY.person });
    const got = await claim(db, now, "w1", 4,
      { ...QUEUE_DEFAULTS, perClient: 9, perKind: 9 });
    expect(got.map((u) => u.id)).toEqual(["p1", "o1", "f0", "f1"]);
  });

  it("holds each client and kind to its cap", async () => {
    const db = await freshQueue(), now = hand();
    for (let i = 0; i < 3; i++) {
      await enqueue(db, now, { id: `a${i}`, client: "acme-co",
        kind: "agent-run" });
    }
    await enqueue(db, now, { id: "s", client: "acme-co", kind: "study" });
    await enqueue(db, now, { id: "t", client: "acme-co", kind: "study" });
    const got = await claim(db, now, "w1", 9, S);
    expect(got.map((u) => u.id)).toEqual(["a0", "s"]);
  });

  it("waits for the earliest time", async () => {
    const db = await freshQueue(), now = hand();
    await enqueue(db, now, { id: "later", client: "acme-co", kind: "k",
      notBeforeMs: now() + 5000 });
    expect(await claim(db, now, "w1")).toHaveLength(0);
    now.add(5000);
    expect(await claim(db, now, "w1")).toHaveLength(1);
  });

  it("gives a lost lease one more run, then fails; a late worker is "
    + "refused", async () => {
    const db = await freshQueue(), now = hand();
    await enqueue(db, now, { id: "u", client: "acme-co", kind: "k" });
    const [first] = await claim(db, now, "w1");
    now.add(QUEUE_DEFAULTS.leaseMs + 1);
    const [second] = await claim(db, now, "w2");
    expect(second!.id).toBe("u");
    expect(second!.attempts).toBe(2);
    expect(await complete(db, now, first!, "late")).toBe(false);
    expect(await heartbeat(db, now, second!)).toBe(true);
    now.add(QUEUE_DEFAULTS.leaseMs + 1);
    expect(await claim(db, now, "w3")).toHaveLength(0);
    const u = await getUnit(db, "u");
    expect(u!.state).toBe("failed");
    expect(u!.lastCause).toBe("lease-lost");
  });

  it("retries a failure after the delays, then gives up", async () => {
    const db = await freshQueue(), now = hand();
    await enqueue(db, now, { id: "u", client: "acme-co", kind: "k" });
    for (const delay of QUEUE_DEFAULTS.retryMs) {
      const [u] = await claim(db, now, "w1");
      expect(await fail(db, now, u!, "boom", true)).toBe(true);
      expect(await claim(db, now, "w1")).toHaveLength(0);
      now.add(delay);
    }
    const [last] = await claim(db, now, "w1");
    await fail(db, now, last!, "boom", true);
    expect((await getUnit(db, "u"))!.state).toBe("failed");
  });

  it("puts back without counting, and holds for the operator",
    async () => {
      const db = await freshQueue(), now = hand();
      await enqueue(db, now, { id: "u", client: "acme-co", kind: "k" });
      const [u] = await claim(db, now, "w1");
      await putBack(db, u!, now() + 1000, "limit: x");
      expect((await getUnit(db, "u"))!.attempts).toBe(0);
      now.add(1000);
      const [v] = await claim(db, now, "w1");
      await hold(db, v!, "budget");
      expect((await unitsOf(db, "acme-co"))[0]!.state).toBe("held");
      expect(await claim(db, now, "w1")).toHaveLength(0);
      expect(await releaseHeld(db, now, "u")).toBe(true);
      expect(await claim(db, now, "w1")).toHaveLength(1);
    });
});
