// A unit whose worker dies at every try ends failed with nobody there
// to say so: the claim that fails it reports it, for the alert.
import { describe, expect, it } from "vitest";
import { getUnit, workRound } from "../src";
import { claim } from "../src/claim";
import { QUEUE_DEFAULTS } from "../src/types";
import { enqueue } from "../src";
import { freshQueue, hand } from "./kit";

describe("a unit whose lease is lost for good", () => {
  it("is reported once by the claim that fails it", async () => {
    const db = await freshQueue(), now = hand();
    const said: string[] = [];
    await enqueue(db, now, { id: "u1", client: "acme-co", kind: "work" });
    const s = QUEUE_DEFAULTS;
    for (let i = 0; i <= s.leaseLossRetries; i++) {
      expect(await claim(db, now, "dead", 1, s)).toHaveLength(1);
      now.add(s.leaseMs + 1);
    }
    const o = { db, now, id: "w2", slots: 1, handlers: {},
      settings: s, onStopped: async (u: { id: string }, cause: string) => {
        said.push(`${u.id} ${cause}`); } };
    await workRound(o);
    await workRound(o);
    expect((await getUnit(db, "u1"))!.state).toBe("failed");
    expect(said).toEqual(["u1 lease-lost"]);
  });
});
