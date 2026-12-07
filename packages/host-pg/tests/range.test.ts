// A year of days for a hundred clients, read for one client and one
// platform by key range: the answer holds only that span, and the
// database reads it by the primary key, not by a scan of the table.
import { describe, expect, it } from "vitest";
import { freshHost } from "./kit";

const day = (n: number) => new Date(Date.UTC(2026, 0, 1 + n))
  .toISOString().slice(0, 10);
const reading = (client: string, platform: string, d: string) => ({
  client, platform, day: d, state: "read",
  figures: { reach: 100, views: 200, profileVisits: { notGiven: "x" },
    followers: 10, likes: 1, comments: 1, shares: 1, saves: 1,
    interactions: 4, linkTaps: 0 },
  readAt: `${d}T06:00:00.000Z`,
  source: { platform, via: "test" } });

describe("range reads of the daily figures", () => {
  it("reads one client's platform span by the key index", async () => {
    const { host, db } = await freshHost();
    const store = host.ports.store;
    // 99 other clients, a year of two platforms each, by bulk insert.
    await db.exec(`insert into records (client, collection, key, version,
      record) select 'client-' || lpad(c::text, 3, '0'), 'daily-reading',
      p || '/' || to_char(date '2026-01-01' + d, 'YYYY-MM-DD'), 1, '{}'
      from generate_series(1, 99) c, generate_series(0, 364) d,
      (values ('instagram'), ('facebook')) v(p)`);
    for (let n = 0; n < 365; n++) {
      const r = await store.create("demo-bakery", "daily-reading",
        reading("demo-bakery", "instagram", day(n)));
      expect(r.ok).toBe(true);
    }
    const r = await store.range("demo-bakery", "daily-reading", {
      from: "instagram/2026-03-01", to: "instagram/2026-03-30",
      limit: 400 });
    expect(r.ok && r.records.length).toBe(30);
    expect(r.ok && r.records.every((x) =>
      x.record.platform === "instagram" && x.record.day >= "2026-03-01"
      && x.record.day <= "2026-03-30")).toBe(true);
    const other = await store.range("client-050", "daily-reading", {
      from: "facebook/2026-01-01", to: "facebook/2026-12-31",
      limit: 1000 });
    expect(other.ok && other.records.length).toBe(365);
    const limited = await store.range("demo-bakery", "daily-reading", {
      from: "instagram/2026-01-01", to: "instagram/2026-12-31", limit: 7 });
    expect(limited.ok && limited.records.length).toBe(7);
    const plan = (await db.query(`explain (analyze, format json) select key,
      version, record from records where client = 'demo-bakery'
      and collection = 'daily-reading' and key >= 'instagram/2026-03-01'
      collate "C" and key <= 'instagram/2026-03-30' collate "C"
      order by key collate "C" limit 400`)).rows[0]!["QUERY PLAN"];
    const text = JSON.stringify(plan);
    expect(text).toContain("Index");
    expect(text).not.toContain("Seq Scan");
    const scanned = [...text.matchAll(/"Actual Rows":(\d+)/g)]
      .map((m) => Number(m[1]));
    expect(Math.max(...scanned)).toBeLessThanOrEqual(31);
  }, 60_000);

  it("refuses a range that is not two keys and a limit", async () => {
    const { host } = await freshHost();
    for (const q of [{ from: "a", to: "b", limit: 0 },
      { from: "a", to: "b", limit: 1001 }, { from: 1, to: "b", limit: 5 }]) {
      const r = await host.ports.store.range("demo-bakery",
        "daily-reading", q as never);
      expect(r).toMatchObject({ ok: false, code: "invalid-record" });
    }
  });
});
