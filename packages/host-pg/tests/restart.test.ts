// A host opened again over the same database carries on; two hosts
// over one database never give one id twice; the orchestrator's walk
// stopped part-way and finished by a new host ends as a whole one.
import { describe, expect, it } from "vitest";
import { MarketingOperatorSettings } from "@payroll/contract";
import {
  marketingFlagger, marketingFixture, marketingMeter, marketingOrchestrator,
  marketingScriptedClassifier, marketingSeedClient,
} from "../../marketing/src/marketing";
import { marketingToolHost }
  from "../../marketing/tests/marketing/services/pointed-host";
import {
  CLIENT, PERIOD, askAsClient, approveAsClient, scriptOf,
} from "../../marketing/tests/marketing/services/m2a-kit";
import { withUsed } from
  "../../marketing/tests/marketing/services/used-kit";
import { openPgHost, type PgHost, type SqlRunner } from "../src";
import { fx } from "../../marketing/tests/marketing/kit";
import { freshDb } from "./kit";

const open = async (db: SqlRunner) => {
  const r = await openPgHost(db,
    { scriptFor: (t) => withUsed(t, scriptOf(t)) });
  if (!r.ok) throw new Error(r.message);
  return r.host;
};

async function walk(host: PgHost, mode: string, stop = 0) {
  const ports = host.ports;
  if (mode !== "rest") {
    await marketingSeedClient(host);
    const sw = await ports.store.get(CLIENT, "switch", CLIENT);
    if (!sw.ok) throw new Error(sw.message);
    await ports.store.replace(CLIENT, "switch", { ...sw.record,
      planApproved: false, pauses: [], level: 0 }, sw.version);
    await askAsClient({ ports } as never,
      "00000000-0000-4000-8000-0000000000a1");
  }
  const settings = MarketingOperatorSettings.parse(
    marketingFixture("operator-settings"));
  const meter = marketingMeter(ports, async () => settings);
  const flagger = marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(ports, flagger, {});
  const orch = marketingOrchestrator(ports, { run: host.capabilities.run,
    tools, meter }, { owner: "walker", parallel: 1,
    ...(mode === "part" ? { maxRuns: stop } : {}) });
  for (let i = 0; i < 40; i += 1) {
    const w = await orch.runClient({ client: CLIENT, period: PERIOD });
    if (!w.ok || mode === "part") break;
    const ask = w.walk.waiting.filter((s) => s.kind === "client-approve");
    if (ask.length === 0 && w.walk.ran.length === 0) break;
    if (ask.length > 0) await approveAsClient({ ports } as never, ask);
  }
}

async function view(host: PgHost) {
  const p = host.ports;
  const rows = (l: any) => l.records.map((x: any) => [
    x.record.envelope?.artifact ?? x.record.id, x.version,
    x.record.envelope?.version, x.record.envelope?.status ?? x.record.state]);
  const audit: any = await p.audit.list(CLIENT);
  return { docs: rows(await p.store.list(CLIENT, "document")),
    tasks: rows(await p.store.list(CLIENT, "task")),
    audit: audit.entries.map((e: any) => [e.seq, e.who, e.at, e.kind,
      e.refersTo.length]), verdict: await p.audit.verify(CLIENT) };
}

describe("a host opened again", () => {
  it("finds its records, its trail and its files", async () => {
    const db = await freshDb();
    const one = await open(db);
    await one.ports.store.create("demo-bakery", "switch",
      fx("switch", "demo-bakery"));
    const f: any = await one.ports.files.put("demo-bakery",
      { purpose: "logo", bytes: new Uint8Array([9, 8]) });
    await one.close();
    const two = await open(db);
    expect(two.migrated).toEqual([]);
    expect(await two.ports.store.get("demo-bakery", "switch", "demo-bakery"))
      .toMatchObject({ ok: true, version: 1 });
    expect(await two.ports.files.read("demo-bakery", f.ref))
      .toEqual({ ok: true, bytes: new Uint8Array([9, 8]) });
  });
  it("never gives an id another host gave", async () => {
    const db = await freshDb();
    const [x, y] = [await open(db), await open(db)];
    const seen = new Set<string>();
    for (let i = 0; i < 2500; i += 1) {
      for (const h of [x, y]) {
        const id = h.ids();
        expect(seen.has(id)).toBe(false);
        seen.add(id);
      }
      if (i % 100 === 0) await new Promise((r) => setTimeout(r, 1));
    }
  });
  it("finishes a stopped walk as a whole one", async () => {
    const whole = await open(await freshDb());
    await walk(whole, "all");
    const a = await view(whole);
    expect(a.docs.length).toBeGreaterThan(5);
    const db = await freshDb();
    await walk(await open(db), "part", 3);
    await walk(await open(db), "rest");
    const b = await view(await open(db));
    expect(b.docs).toEqual(a.docs);
    expect(b.tasks).toEqual(a.tasks);
    expect(b.audit).toEqual(a.audit);
    expect(b.verdict).toEqual(a.verdict);
  }, 120_000);
});
