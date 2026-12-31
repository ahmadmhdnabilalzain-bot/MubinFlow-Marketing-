// Rows written before services and platforms left (LEDGER 5di): the
// database store reads them without what was removed.
import { describe, expect, it } from "vitest";
import { freshHost } from "./kit";

const C = "demo-bakery";

describe("rows holding removed values", () => {
  it("leaves them out, and does not read removed work", async () => {
    const { host, db } = await freshHost();
    const put = (col: string, key: string, rec: object) => db.query(
      "insert into records (client, collection, key, version, record) "
      + "values ($1, $2, $3, 1, $4)", [C, col, key, JSON.stringify(rec)]);
    await put("content-choice", C, { client: C, mode: "boxes",
      kinds: ["image", "customer-content"] });
    await put("service-price", "search/2026-12-20-45d/growth", {
      client: C, service: "email", period: "2026-12-20-45d",
      priceForPeriod: "1500.00", tier: "growth",
      writtenAt: "2026-12-06T09:00:00Z" });
    const store = host.ports.store;
    const got = await store.get(C, "content-choice", C);
    expect(got.ok && (got.record as { kinds: string[] }).kinds)
      .toEqual(["image"]);
    const rows = await store.list(C, "service-price" as never);
    // the price rows went with the tiers: the kind is not read at all
    expect(rows.ok).toBe(false);
    const many = await store.many!(C, ["content-choice"]);
    expect(many.ok && many.byCollection["content-choice"])
      .toHaveLength(1);
  });
});
