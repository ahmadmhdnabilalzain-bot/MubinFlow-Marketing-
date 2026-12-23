// Two processes starting together: each waits its turn before it makes
// anything, the table of applied files included.
import { describe, expect, it } from "vitest";
import { migrate, type SqlRunner } from "../src";

describe("the schema set-up", () => {
  it("takes the lock before it creates a table", async () => {
    const said: string[] = [];
    const tx = { query: async (q: string) => { said.push(q);
      return { rows: [] }; }, exec: async () => undefined };
    const db = { transaction: async (fn: (t: typeof tx) => unknown) =>
      fn(tx) } as unknown as SqlRunner;
    await migrate(db, () => "2026-12-23T00:00:00.000Z");
    expect(said[0]).toContain("pg_advisory_xact_lock");
  });
});
