import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner, type SqlRunner } from "@payroll/marketing-host-pg";
import { memoryStore, pgStore, tries, useLimitStore, type LimitStore }
  from "../src/server/limit-store";

// The counts of tries behave the same in memory and in Postgres, and
// two processes on one database share them.
let db: SqlRunner;
beforeAll(async () => {
  db = pgliteRunner(await PGlite.create() as never);
  await db.exec("create table host_kv (area text not null, key text "
    + "not null, value text not null, updated_at text not null, "
    + "primary key (area, key))");
});
afterAll(async () => { useLimitStore(null); await db?.close(); });

const kinds: [string, () => LimitStore][] = [
  ["memory", () => memoryStore], ["postgres", () => pgStore(db)]];

describe.each(kinds)("the limits, kept in %s", (_n, make) => {
  it("counts up to the limit, then says how long to wait", async () => {
    const s = make();
    await s.clear();
    const t = 1_000_000;
    const got: number[] = [];
    for (let i = 0; i < 5; i++) {
      got.push(await s.hit("k:a", 3, 600_000, t + i * 1000));
    }
    expect(got.slice(0, 3)).toEqual([0, 0, 0]);
    // the first of the three leaves the window 600 s after it came
    expect(got[3]).toBe(597);
    expect(got[4]).toBe(596);
  });
  it("lets a try in again once the window has passed", async () => {
    const s = make();
    await s.clear();
    for (let i = 0; i < 3; i++) await s.hit("k:b", 3, 60_000, 5000 + i);
    expect(await s.hit("k:b", 3, 60_000, 6000)).toBeGreaterThan(0);
    expect(await s.hit("k:b", 3, 60_000, 70_000)).toBe(0);
  });
  it("keeps one key apart from another", async () => {
    const s = make();
    await s.clear();
    await s.hit("k:c", 1, 60_000, 1000);
    expect(await s.hit("k:c", 1, 60_000, 1001)).toBeGreaterThan(0);
    expect(await s.hit("k:d", 1, 60_000, 1002)).toBe(0);
  });
});

describe("two processes on one database", () => {
  it("share the count, and cannot both take the last try", async () => {
    const a = pgStore(db), b = pgStore(db);
    await a.clear();
    const all = await Promise.all(Array.from({ length: 10 }, (_, i) =>
      (i % 2 ? a : b).hit("k:shared", 4, 600_000, 9000 + i)));
    expect(all.filter((x) => x === 0)).toHaveLength(4);
  });
  it("is the one the app counts with when it is named", async () => {
    useLimitStore(pgStore(db));
    await pgStore(db).clear();
    for (let i = 0; i < 2; i++) await tries("k:app", 2, 600_000, 1000);
    expect(await tries("k:app", 2, 600_000, 1000)).toBeGreaterThan(0);
    useLimitStore(null);
  });
});
