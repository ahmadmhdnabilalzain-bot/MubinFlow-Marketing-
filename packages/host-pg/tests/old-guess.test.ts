// A brief row written when a guess could be stored: the database store
// reads that field alone as not given and leaves the row as it is.
import { describe, expect, it } from "vitest";
import { marketingDocumentStorageKey } from "@payroll/contract";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { freshHost } from "./kit";

const A = "demo-bakery";
const B = "demo-clinic";
const f = loadFixture("client-brief");
const brief = (client: string, media?: object) => ({ client,
  jobNumber: "C-0001-J001", envelope: { ...f.envelope, client },
  body: media ? { ...f.body, budget:
    { ...f.body.budget, mediaMonthly: media } } : f.body });

const KEY = marketingDocumentStorageKey(brief(A) as never);

describe("a guessed brief row in the database", () => {
  it("is read with that field not given; all else goes on", async () => {
    const { host, db } = await freshHost();
    const put = (client: string, media?: object) => db.query(
      "insert into records (client, collection, key, version, record) "
      + "values ($1, 'document', $2, 1, $3)",
    [client, KEY, JSON.stringify(brief(client, media))]);
    await put(A, { assumed: "5000.00", basis: "A benchmark",
      source: "a pack", date: "2026-12-01" });
    await put(B);
    const store = host.ports.store;
    const got = await store.get(A, "document", KEY);
    const at = got.ok && (got.record.body as any).budget.mediaMonthly;
    expect(at.notKnown).toContain("client demo-bakery, order C-0001-J001");
    const list = await store.list(A, "document");
    expect(list.ok && list.records.length).toBe(1);
    const other = await store.get(B, "document", KEY);
    expect(other.ok && (other.record.body as any).budget)
      .toEqual(f.body.budget);
    const row = await db.query("select record from records where client "
      + "= $1 and key = $2", [A, KEY]);
    expect(JSON.stringify((row as any).rows[0].record)).toContain("5000.00");
  });
});
