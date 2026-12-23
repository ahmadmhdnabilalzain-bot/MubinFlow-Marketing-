// LEDGER 4ma: the search order's calls that nobody waits for go through
// the batch door at half price, on the host's own job, wiring and
// database; a restart and repeated ticks send and pay nothing again. The
// batch API and the command line are local stand-ins (batch-kit.ts).
import { mkdtempSync, readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { runJobs, type SearchOrder }
  from "@payroll/marketing-worker-service";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { recordClientAct, recordClientStep, startSearchOrder }
  from "../../worker-service/src/search-jobs";
import { askOf, searchRules } from "../src";
import { pgRecords } from "../src/kv";
import { jobsEnv } from "../src/runner-steps";
import { searchWiring } from "../src/search-doors";
import { useSpawn } from "../../../tools/lib/claude-spawn.mjs";
import { injectLoop } from "../../../tools/lib/gen-loop-session.mjs";
import { openLoop } from "../../../tools/lib/gen-loop-testkit.mjs";
import { batchApi, commandLine, REPORT } from "./batch-kit";
import { CLIENT, ENV, freshDb, FULL, host } from "./kit";

let server: Server, site = "";
beforeAll(async () => {
  server = createServer((req, res) => {
    res.setHeader("content-type", "text/html");
    res.end("<!doctype html><title>Demo Bakery</title><h1>Demo Bakery"
      + "</h1><p>Fresh bread in Dubai.</p>");
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  site = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
  injectLoop(openLoop());
});
afterAll(() => { server.close(); injectLoop(undefined); useSpawn(null);
  vi.unstubAllGlobals(); });

const ORDER = "demo-bakery-2026-12";

/** A host over `db` as it starts after any restart, with its search
 * order wired over the production doors and the metered key stored. */
async function started(db: SqlRunner, out: string, jobsRoot: string) {
  ENV_KEY.ANTHROPIC_KEY = "sk-ant-test-0001";
  const h = await host(db, {}, { secrets: { ...FULL.secrets,
    "model-key": "ANTHROPIC_KEY" }, vendors: { ...FULL.vendors,
    model: { on: true, tier: "start", keySecret: "model-key" } } });
  const env = { MF_JOBS_ROOT: jobsRoot, MARKETING_SEARCH_CAP_USD: "50" };
  const ask = (await askOf(env, { service: "seo-geo",
    metered: h.vendors.metered }))!;
  const search = searchWiring({ ask, out, rules: searchRules(),
    now: h.time.iso, allowLocal: true, maxPages: 2, gapMs: 0 });
  const jobs = jobsEnv(h, { env: {}, search } as never, "t");
  const tick = () => runJobs(jobs, CLIENT, h.time.iso());
  const records = pgRecords(h.db, h.time.iso);
  const order = async () => (await records.get<SearchOrder>(
    "search-order", `${CLIENT}/${ORDER}`))!;
  return { h, jobs, tick, records, order };
}
const ENV_KEY = ENV as Record<string, string>;
type World = Awaited<ReturnType<typeof started>>;

/** The client's own acts, until the month report is the next step. */
async function toReport(w: World) {
  await startSearchOrder(w.records, CLIENT, ORDER, site, true,
    { sector: "other", areas: ["dubai", "sharjah"], goals: [] });
  for (let n = 0; n < 40; n++) {
    const ran = await w.tick();
    if ((await w.order()).done.includes("handover")) return;
    const waits = ran.find((x) => x.state === "waiting-client")?.slot;
    if (waits === "client-approval") {
      await recordClientAct(w.jobs, CLIENT, ORDER, w.h.time.iso(),
        { kind: "approve" });
    } else if (waits) {
      await recordClientStep(w.records, CLIENT, ORDER, waits, "proof-1");
    }
  }
  const o = await w.order();
  throw new Error(`stopped: ${JSON.stringify([o.done, o.stuck, o.log,
    await w.tick()])}`);
}

const lines = (jobsRoot: string) => readFileSync(path.join(jobsRoot,
  "internal", "INT-search-orders", "usage.jsonl"), "utf8").trim()
  .split("\n").map((l) => JSON.parse(l));

async function world() {
  const api = batchApi(), cli = commandLine();
  useSpawn(cli.spawn as never);
  const db = await freshDb();
  const out = mkdtempSync(path.join(tmpdir(), "batch-out-"));
  const jobsRoot = mkdtempSync(path.join(tmpdir(), "batch-jobs-"));
  return { api, cli, db, out, jobsRoot,
    start: () => started(db, out, jobsRoot) };
}

describe("the month report through the batch door", () => {
  it("is sent once, kept over a restart and collected once", async () => {
    const { api, cli, jobsRoot, start } = await world();
    let w = await start();
    await toReport(w);
    const before = cli.calls.length;
    // the two AI-answer questions go together
    expect(api.made.length).toBe(2);
    await w.tick();
    await w.tick();
    expect(api.made.length).toBe(2);
    expect((await w.order()).attempts["monthly-report"]).toBeUndefined();
    expect((await w.order()).done).not.toContain("monthly-report");
    w = await start(); // a restart in the middle
    await w.tick();
    expect(api.made.length).toBe(2);
    api.finish();
    // each step of the loop is a batch of its own, one tick apart
    for (let n = 0; n < 12; n++) await w.tick();
    const o = await w.order();
    expect(o.done).toContain("monthly-report");
    expect(o.log.join("\n")).toContain(REPORT);
    expect(cli.calls.length).toBe(before);
    expect(new Set(api.paid).size).toBe(api.paid.length);
    expect(api.paid.length).toBe(api.made.length);
    const sent = api.made.length;
    w = await start();
    await w.tick();
    await w.tick();
    expect(api.made.length).toBe(sent);
    expect(api.paid.length).toBe(sent);
    // the same door: every request carries the rules, every call a line
    for (const b of api.made) {
      expect(JSON.stringify(b.params.system).length).toBeGreaterThan(2000);
    }
    const ok = lines(jobsRoot).filter((l) => l.outcome === "ok"
      && l.requestId?.startsWith("msgbatch_"));
    expect(ok.length).toBe(sent);
    expect(ok.every((l) => Number(l.costUsd) > 0 && l.pool)).toBe(true);
  }, 120_000);

  it("goes live when the batch is late, and only once", async () => {
    const { api, cli, start } = await world();
    const w = await start();
    await toReport(w);
    const before = cli.calls.length;
    api.backdate(61 * 60_000);
    await w.tick(); // past an hour: cancelled
    expect(api.made.every((b) => b.status !== "in_progress")).toBe(true);
    await w.tick(); // cancelled: the two questions are asked live
    expect(cli.calls.length).toBeGreaterThanOrEqual(before + 2);
    expect(api.paid.length).toBe(0);
  }, 120_000);
});
