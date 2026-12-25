// A consult row written before the talk rule: the database store reads it
// as it is, never takes that shape again, and it holds delivery.
import { describe, expect, it } from "vitest";
import { marketingTalkHold } from "@payroll/marketing/marketing";
import { freshHost } from "./kit";

const C = "demo-bakery";
const ID = "11111111-1111-4111-8111-111111111111";

describe("an old consult row in the database", () => {
  for (const state of ["open", "answered"]) {
    it(`${state}: read with no turns, holds, never written`, async () => {
      const { host, db } = await freshHost();
      const row = { id: ID, client: C, asker: "operations-manager",
        to: "account-manager", askerTask: "t-1", consultTask: "t-2", n: 1,
        question: "Which one?", state, askedAt: "2026-12-21T10:00:00.000Z",
        ...(state === "answered" ? { answer: "Nine.",
          answeredAt: "2026-12-21T11:00:00.000Z" } : {}) };
      await db.query("insert into records (client, collection, key, "
        + "version, record) values ($1, 'consult', $2, 1, $3)",
      [C, ID, JSON.stringify(row)]);
      const store = host.ports.store;
      const got = await store.get(C, "consult", ID);
      expect(got.ok && got.record.turns).toEqual([]);
      expect(await marketingTalkHold(store, C)).toContain(ID);
      expect((await store.create(C, "consult",
        { ...row, id: "again" } as never)).ok).toBe(false);
      expect((await store.replace(C, "consult", row as never, 1)).ok)
        .toBe(false);
    });
  }
});
