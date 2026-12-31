// Rows the version on main wrote: the database store reads every record
// of work still sold and none of removed work.
import { describe, expect, it } from "vitest";
import { mainBatches, type MainRow }
  from "../../host-file/tests/main-store-kit";
import { MARKETING_COLLECTIONS }
  from "../../marketing/src/marketing/ports";
import { freshHost } from "./kit";

async function misread(rows: MainRow[]): Promise<string[]> {
  const { host, db } = await freshHost();
  const wrong: string[] = [];
  for (const [i, r] of rows.entries()) {
    await db.query("insert into records (client, collection, key, "
      + "version, record) values ($1, $2, $3, 1, $4)",
    [r.client, r.collection, `k${i}`, JSON.stringify(r.record)]);
    const l = await host.ports.store.list(r.client, r.collection as never);
    const got = l.ok ? l.records.map((x) => x.record) : [];
    // a sent action keeps the release that allowed it
    if (got.length !== (r.read ? 1 : 0) || got[0]
      && r.collection !== "action" && !MARKETING_COLLECTIONS[
        r.collection as "action"].schema.safeParse(got[0]).success) {
      wrong.push(`${r.client} ${r.collection} ${got.length}`);
    }
  }
  return wrong;
}

describe("rows written by main", () => {
  it("reads all that is still sold", async () => {
    const wrong: string[] = [];
    for (const rows of mainBatches()) wrong.push(...await misread(rows));
    expect(wrong).toEqual([]);
  }, 300_000);
});
