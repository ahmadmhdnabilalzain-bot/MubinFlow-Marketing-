// Two calendars that take one id, filed at the same moment on two
// connections of a real PostgreSQL: one is filed, the other refused. The
// check runs inside the client's transaction, as the submit runs it.
// Run with `MARKETING_PG_LIVE=1` and `MARKETING_PG_URL`.
import { afterAll, describe, expect, it } from "vitest";
import { marketingIdsCheck }
  from "../../marketing/src/marketing/services/toolhost-ids";
import { document as fixture, peopleRig }
  from "../../marketing/tests/marketing/services/people-kit";
import { fileCited }
  from "../../marketing/tests/marketing/services/inputs-kit";
import { connectPg, openPgHost, type SqlRunner } from "../src";

const url = process.env.MARKETING_PG_URL ?? "";
const pools: SqlRunner[] = [];
const name = `ids_${process.pid}_${Date.now()}`;
const CLIENT = "demo-bakery";

afterAll(async () => {
  await pools[0]?.exec(`drop schema ${name} cascade`);
  for (const p of pools) await p.close().catch(() => undefined);
});

async function store() {
  const db = await connectPg(url, { max: 2, searchPath: name });
  pools.push(db);
  const r = await openPgHost(db);
  if (!r.ok) throw new Error(r.message);
  return r.host.ports.store;
}

/** What the calendar cites, filed in memory first and copied over, each
 * after what it cites itself. */
async function inputs(to: Awaited<ReturnType<typeof store>>, doc: any) {
  const mem = (await peopleRig()).host.ports.store;
  await fileCited(mem, CLIENT, doc);
  const l = await mem.list(CLIENT, "document");
  let left = l.ok ? l.records.map((r) => r.record) : [];
  for (let before = -1; left.length !== before;) {
    before = left.length;
    const not: typeof left = [];
    for (const d of left) {
      const w = await to.create(CLIENT, "document", d);
      if (!w.ok && w.code !== "exists") not.push(d);
    }
    left = not;
  }
  expect(left).toEqual([]);
}

describe.skipIf(process.env.MARKETING_PG_LIVE !== "1")(
  "two calendars at once", () => {
    it("files one and refuses the other, ten times over", async () => {
      const admin = await connectPg(url, { max: 1 });
      await admin.exec(`create schema ${name}`);
      await admin.close();
      const a = await store(), b = await store();
      const base = fixture("content-calendar", CLIENT) as any;
      const id = base.body.postSlots[0].id as string;
      await inputs(a, base);
      for (let round = 0; round < 10; round += 1) {
        const file = (s: typeof a, job: string) => {
          const { signOff: _s, ...envelope } = base.envelope;
          const document = { ...base, client: CLIENT, jobNumber: job,
            envelope: { ...envelope, client: CLIENT,
              version: round + 1, status: "draft" },
            body: JSON.parse(base.body.postSlots.reduce((j: string,
              x: any, i: number) => j.replaceAll(x.id, id.replace(/\d{3}$/,
              String(100 + round * 20 + i))),
            JSON.stringify(base.body))) };
          return async () => s.transaction(CLIENT, async (tx) => {
            const no = await marketingIdsCheck({ run: { client: CLIENT,
              task: { jobNumber: job, period: base.period } } } as never,
            tx, { document } as never);
            if (no) return { ok: false as const, code: "held",
              message: no.message };
            const w = await tx.create(CLIENT, "document", document as never);
            return w.ok ? { ok: true as const } : w;
          });
        };
        const jobs = [`C-0001-J${101 + round * 2}`,
          `C-0001-J${102 + round * 2}`];
        for (const [k, number] of jobs.entries()) {
          const n = 101 + round * 2 + k;
          const w = await a.create(CLIENT, "job", { client: CLIENT, number,
            n, kind: "website", title: "Order", openedBy: { kind: "system",
              id: "test" }, openedAt: "2026-12-01T00:00:00Z" } as never);
          expect(w.ok).toBe(true);
        }
        const both = [file(a, jobs[0]!), file(b, jobs[1]!)];
        const got = await Promise.all(both.map((go) => go()));
        expect(got.filter((g) => g.ok).length).toBe(1);
        expect(JSON.stringify(got)).toContain("given once");
      }
    }, 60000);
  });
