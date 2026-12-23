// Every unit that ends as failed is told to its handler, even when the
// worker that ended it dies first or the handler cannot write: the end is
// kept as untold until the handler has taken it.
import { describe, expect, it } from "vitest";
import { enqueue, workRound, type Handler } from "../src";
import { claim } from "../src/claim";
import { QUEUE_DEFAULTS as s } from "../src/types";
import { freshQueue, hand } from "./kit";

type Db = Awaited<ReturnType<typeof freshQueue>>;
const told: string[] = [];
const handler = (broken: { n: number }): Handler => ({
  plan: () => ({ needs: [], costCeilingMicros: 0 }),
  run: async () => ({ ok: false, cause: "no", retryable: false }),
  gaveUp: async (u, cause) => {
    if (broken.n-- > 0) throw new Error("the records are down");
    told.push(`${u.id} ${cause}`);
  },
});

/** A unit whose worker died at every try, ended by a claim that dies
 * before it can tell anyone. */
async function diedTwice(db: Db, now: ReturnType<typeof hand>) {
  await enqueue(db, now, { id: "u1", client: "acme-co", kind: "work" });
  for (let i = 0; i <= s.leaseLossRetries; i++) {
    await claim(db, now, "dead", 1, s);
    now.add(s.leaseMs + 1);
  }
  await claim(db, now, "dies-too", 1, s);
}

const round = (db: Db, now: ReturnType<typeof hand>, h: Handler) =>
  workRound({ db, now, id: "w", slots: 1, settings: s,
    handlers: { work: h } });

describe("an end nobody was told", () => {
  it("is told by a later worker, once", async () => {
    told.length = 0;
    const db = await freshQueue(), now = hand();
    await diedTwice(db, now);
    now.add(s.leaseMs + 1);
    await round(db, now, handler({ n: 0 }));
    await round(db, now, handler({ n: 0 }));
    expect(told).toEqual(["u1 lease-lost"]);
  });
  it("is told again when the handler could not take it", async () => {
    told.length = 0;
    const db = await freshQueue(), now = hand();
    await enqueue(db, now, { id: "u2", client: "acme-co", kind: "work" });
    const h = handler({ n: 1 });
    await round(db, now, h);
    expect(told).toEqual([]);
    now.add(s.leaseMs + 1);
    await round(db, now, h);
    await round(db, now, h);
    expect(told).toEqual(["u2 no"]);
  });
});
