// A quality report filed with a period and a key, before the cadence
// became "once" (LEDGER 5di): the database store reads it as filed and
// never takes that shape again.
import { describe, expect, it } from "vitest";
import { loadFixture } from "../../contract/tests/marketing-fixture";
import { freshHost } from "./kit";

const C = "demo-bakery";
const JOB = "C-0001-J001";

describe("an old quality report in the database", () => {
  it("is read with its period and key, and not written again",
    async () => {
      const { host, db } = await freshHost();
      const f = loadFixture("qa-report");
      const { release: _r, ...envelope } = f["envelope"] as
        { release?: unknown };
      const row = { client: C, jobNumber: JOB, envelope: { ...envelope,
        client: C }, key: "launch", period: "2026-12-21-1d",
      body: f["body"] };
      await db.query("insert into records (client, collection, key, "
        + "version, record) values ($1, 'document', $2, 1, $3)",
      [C, `j:${JOB}/qa-report/2026-12-21-1d/launch/v1`,
        JSON.stringify(row)]);
      const store = host.ports.store;
      const got = await store.list(C, "document",
        (d) => d.jobNumber === JOB && d.envelope.artifact === "qa-report");
      expect(got.ok && got.records.map((r) => r.record.period))
        .toEqual(["2026-12-21-1d"]);
      const again = await store.create(C, "document", row as never);
      expect(again.ok ? "" : again.message).toContain("period");
    });
});
