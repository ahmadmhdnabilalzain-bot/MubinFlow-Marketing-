// A consult row with no turns in the database (LEDGER 5dg): one-way
// talk, work no longer done. The database store does not read it, so it
// holds nothing, and never takes that shape again.
import { describe, expect, it } from "vitest";
import { marketingTalkHold } from "@payroll/marketing/marketing";
import { freshHost } from "./kit";

const C = "demo-bakery";
const ID = "11111111-1111-4111-8111-111111111111";

describe("a consult row with no turns", () => {
  it("is not read, holds nothing and cannot be written", async () => {
    const { host, db } = await freshHost();
    const row = { id: ID, client: C, asker: "operations-manager",
      to: "account-manager", askerTask: "t-1", consultTask: "t-2", n: 1,
      question: "Which one?", state: "open",
      askedAt: "2026-12-21T10:00:00.000Z" };
    await db.query("insert into records (client, collection, key, "
      + "version, record) values ($1, 'consult', $2, 1, $3)",
    [C, ID, JSON.stringify(row)]);
    const store = host.ports.store;
    expect((await store.get(C, "consult", ID)).ok).toBe(false);
    const all = await store.list(C, "consult");
    expect(all.ok && all.records).toEqual([]);
    expect(await marketingTalkHold(store, C)).toBeNull();
    expect((await store.create(C, "consult",
      { ...row, id: "again", turns: [] } as never)).ok).toBe(false);
  });
});
