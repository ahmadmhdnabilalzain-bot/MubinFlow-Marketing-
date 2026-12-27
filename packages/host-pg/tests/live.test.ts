// The live proof, run by the lead: `MARKETING_PG_LIVE=1` and the
// connection string in `MARKETING_PG_URL`. The whole suite of the
// contract against a real database, and the races between two
// connections, which the in-process form cannot show. Each test has a
// schema of its own, dropped afterwards. Nothing is bought; it needs a
// database the lead names, and writes only inside those schemas.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { afterAll, describe, expect, it } from "vitest";
import { storeContract } from "../../marketing/tests/marketing/contracts/store";
import {
  auditContract, filesContract, notifyContract,
} from "../../marketing/tests/marketing/contracts/small";
import {
  connectPg, openPgHost, type PgHost, type SqlRunner,
} from "../src";
import { raceSuite } from "./races";

const live = process.env.MARKETING_PG_LIVE === "1";
const url = process.env.MARKETING_PG_URL ?? "";
const d = describe.skipIf(!live);
const pools: SqlRunner[] = [];
const schemas: string[] = [];
let admin: Promise<SqlRunner> | undefined;
let n = 0;

afterAll(async () => {
  if (admin) {
    const a = await admin;
    for (const s of schemas) await a.exec(`drop schema ${s} cascade`);
  }
  for (const p of pools) await p.close().catch(() => undefined);
});

/** A new schema, and a host opened on it through a pool of its own. */
async function schema() {
  admin ??= connectPg(url, { max: 2 });
  const name = `live_${process.pid}_${Date.now()}_${n++}`;
  await (await admin).exec(`create schema ${name}`);
  schemas.push(name);
  return name;
}
async function hostOn(name: string): Promise<PgHost> {
  const db = await connectPg(url, { max: 4, searchPath: name });
  pools.push(db);
  const r = await openPgHost(db);
  if (!r.ok) throw new Error(r.message);
  return r.host;
}
const fresh = async () => hostOn(await schema());

d("the contract suites on a real database", () => {
  storeContract(async () => (await fresh()).ports.store);
  auditContract(async () => (await fresh()).ports.audit);
  notifyContract(async () => (await fresh()).ports.notify);
  filesContract(async () => {
    const h = await fresh();
    return { files: h.ports.files, clock: h.ports.clock };
  });
});

d("two connections", () => {
  raceSuite(async () => {
    const name = await schema();
    return [await hostOn(name), await hostOn(name)];
  });
  it("keeps one lease for one of two pools racing 40 times", async () => {
    const name = await schema();
    const [x, y] = [await hostOn(name), await hostOn(name)];
    let wins = 0;
    for (let i = 0; i < 40; i += 1) {
      const ask = (h: PgHost, owner: string) => h.ports.store
        .acquireRunLease(h.capabilities.run, "demo-bakery",
          { owner, ttlSeconds: 60, purpose: `p${i}` });
      const r = await Promise.all([ask(x, "owner-x"), ask(y, "owner-y")]);
      expect(r.filter((v) => v.ok)).toHaveLength(1);
      wins += 1;
    }
    expect(wins).toBe(40);
  });
});

d("the inbox across two processes", () => {
  it("keeps what a killed process was told is sent, once", async () => {
    const name = await schema();
    const host = await hostOn(name);
    const file = new URL("./notify-child.ts", import.meta.url).pathname;
    const run = () => promisify(execFile)("node",
      ["--import", "tsx", file, url, name]).catch((e) => e as {
        signal: string; stdout: string });
    const [a, b] = await Promise.all([run(), run()]);
    for (const w of [a, b]) {
      expect((w as { signal: string }).signal).toBe("SIGKILL");
      expect((w as { stdout: string }).stdout).toBe(
        "sent 1\nsent 2\nsent 3\n");
    }
    const l = await host.ports.notify.list("demo-bakery",
      { kind: "operator" });
    expect(l.ok && l.items).toHaveLength(3);
  }, 120_000);
});
