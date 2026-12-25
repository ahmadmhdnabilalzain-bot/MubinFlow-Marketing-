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

  it("with no job: an earlier delivered order frees no new one, "
    + "and a missing asker task frees nothing", async () => {
    const { host, db } = await freshHost();
    const put = (col: string, key: string, rec: object) => db.query(
      "insert into records (client, collection, key, version, record) "
      + "values ($1, $2, $3, 1, $4)", [C, col, key, JSON.stringify(rec)]);
    await put("consult", ID, { id: ID, client: C, asker:
      "operations-manager", to: "account-manager", askerTask: "gone",
      consultTask: "gone-too", n: 1, question: "Which one?",
      state: "open", askedAt: "2026-12-21T10:00:00.000Z" });
    const by = { kind: "agent", id: "account-manager" };
    const store = host.ports.store;
    for (const [i, number] of ["C-0001-J001", "C-0001-J002"].entries()) {
      expect((await store.create(C, "job", { client: C, number, n: i + 1,
        kind: "website", title: "Site", openedBy: by,
        openedAt: "2026-12-22T09:00:00.000Z" } as never)).ok).toBe(true);
    }
    expect((await store.create(C, "job-history", { client: C,
      jobNumber: "C-0001-J001", seq: 1, at: "2026-12-23T09:00:00.000Z",
      by, kind: "delivered", what: "Delivered" } as never)).ok).toBe(true);
    expect(await marketingTalkHold(store, C, "C-0001-J001")).toBeNull();
    expect(await marketingTalkHold(store, C, "C-0001-J002"))
      .toContain(ID);
  });

  it("naming a seat no roster holds: read, held, kept by name", async () => {
    const { host, db } = await freshHost();
    await db.query("insert into records (client, collection, key, version, "
      + "record) values ($1, 'consult', $2, 1, $3)", [C, ID,
      JSON.stringify({ id: ID, client: C, asker: "ghost-seat",
        to: "other-ghost", askerTask: "gone", consultTask: "gone-too",
        n: 1, question: "Which one?", state: "open",
        askedAt: "2026-12-21T10:00:00.000Z" })]);
    const got = await host.ports.store.get(C, "consult", ID);
    expect(got.ok && got.record.was)
      .toEqual({ asker: "ghost-seat", to: "other-ghost" });
    expect(await marketingTalkHold(host.ports.store, C))
      .toContain("ghost-seat");
  });
});
