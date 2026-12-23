// An end that cannot be taken is told again more and more rarely, alerts
// once, and waits for a worker that has a handler for its kind.
import { describe, expect, it } from "vitest";
import { enqueue, workRound, type Handler } from "../src";
import { QUEUE_DEFAULTS as s } from "../src/types";
import { freshQueue, hand } from "./kit";

const handler = (n: { tries: number; down: boolean }): Handler => ({
  plan: () => ({ needs: [], costCeilingMicros: 0 }),
  run: async () => ({ ok: false, cause: "no", retryable: false }),
  gaveUp: async () => {
    n.tries += 1;
    if (n.down) throw new Error("the records are down");
  },
});

async function world() {
  const db = await freshQueue(), now = hand();
  await enqueue(db, now, { id: "u1", client: "acme-co", kind: "work" });
  const alerts: string[] = [];
  const round = (handlers: Record<string, Handler>) => workRound({ db, now,
    id: "w", slots: 1, settings: s, handlers,
    onStopped: async (u) => { alerts.push(u.id); } });
  return { now, round, alerts };
}

describe("an end that cannot be taken", () => {
  it("backs off and alerts once", async () => {
    const w = await world(), n = { tries: 0, down: true };
    for (let i = 0; i < 64; i++) {
      await w.round({ work: handler(n) });
      w.now.add(s.leaseMs);
    }
    expect(n.tries).toBeGreaterThan(2);
    expect(n.tries).toBeLessThan(10);
    expect(w.alerts).toEqual(["u1"]);
  });
  it("waits for a worker with a handler for the kind", async () => {
    const w = await world(), n = { tries: 0, down: false };
    await w.round({});
    w.now.add(s.leaseMs * 40);
    await w.round({ work: handler(n) });
    expect(n.tries).toBe(1);
    expect(w.alerts).toEqual(["u1"]);
  });
});
