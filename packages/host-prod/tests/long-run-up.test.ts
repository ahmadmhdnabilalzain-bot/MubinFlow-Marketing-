// A long run goes to the operations manager's seat once, with the order,
// the cost so far and its last words.
import { describe, expect, it } from "vitest";
import { longRunUp } from "../src/queue";
import { CLIENT, freshDb, host } from "./kit";

describe("a long run", () => {
  it("is put before the operations manager once", async () => {
    const db = await freshDb();
    const h = await host(db);
    const a = { client: CLIENT, run: "t-1", agent: "creative-director",
      jobNumber: undefined, turns: 201, seconds: 4000,
      costMicros: 3_500_000, last: "still comparing" };
    await longRunUp(h.ports, a);
    await longRunUp(h.ports, a);
    const l = await h.ports.store.list(CLIENT, "consult",
      (c) => c.channel === "escalation");
    if (!l.ok) throw new Error(l.message);
    expect(l.records).toHaveLength(1);
    expect(l.records[0]!.record.question).toContain("USD 3.50");
    await h.close();
  });
});
