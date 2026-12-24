// The real worker process on stand-in doors: every clock job of the
// table runs, and every job with a missing port is named in health.
// Nothing is paid, sent or posted. JOBS_PROOF_OUT keeps the record.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import {
  JOB_NEEDS, JOBS, type JobPorts,
} from "@payroll/marketing-worker-service";
import { jobPorts, serveWorker, wiringOf } from "../src";
import { CLIENT, ENV, freshDb, hand, host } from "./kit";

const OWNER = { userId: "u-owner", name: "Owner",
  role: "client-owner" };

const own = (name: string, extra: object = {}) => ({
  ...marketingFixture(name), client: CLIENT, ...extra });

/** What sign-up and set-up write for a client: its own records. */
async function setUp(h: Awaited<ReturnType<typeof host>>) {
  const rec = own("period-budget") as unknown as { period: string };
  for (const [c, r] of [["period-budget", rec],
    ["content-choice", own("content-choice")],
    ["scope", own("scope", { period: rec.period })],
    ["settings", own("client-settings")],
    ["profile", own("client-profile")]] as const) {
    expect((await h.ports.store.create(CLIENT, c, r as never)).ok, c)
      .toBe(true);
  }
}

/** The ports, each call to one of them written down. */
const watched = (p: JobPorts, seen: Set<string>): JobPorts => {
  const spy = (name: string, v: unknown): unknown => {
    if (typeof v === "function") return (...a: unknown[]) => {
      seen.add(name); return (v as (...x: unknown[]) => unknown)(...a); };
    if (!v || typeof v !== "object") return v;
    return new Proxy(v, { get: (t, k) => {
      seen.add(name); return Reflect.get(t, k); } });
  };
  // the same ports under the same names, so the type is the given one
  return Object.fromEntries(Object.entries(p)
    .map(([k, v]) => [k, spy(k, v)])) as unknown as JobPorts;
};

describe("the worker process runs the jobs", () => {
  it("runs each joined job and names each it cannot", async () => {
    // Monday 28 December 2026, 10:00 in the Gulf: all clock jobs due
    const h = await host(await freshDb(),
      { now: hand(Date.UTC(2026, 11, 28, 6), 1) });
    await setUp(h);
    expect((await h.openClient(CLIENT, OWNER)).ok).toBe(true);
    const wiring = await wiringOf(h, { ...ENV });
    const ports = jobPorts(h, wiring);
    const joined = JOBS.filter((j) => j.id !== "actions-due"
      && JOB_NEEDS[j.id]!.every((n) => ports[n]));
    const seen = new Set<string>(), stop = new AbortController();
    const log: string[] = [];
    const run = serveWorker(h, stop.signal, { wiring,
      log: (l) => log.push(l), watch: (p) => watched(p, seen) });
    const want = joined.flatMap((j) => JOB_NEEDS[j.id]!.slice(0, 1));
    for (let i = 0; i < 200 && !want.every((n) => seen.has(n)); i++) {
      await new Promise((r) => setTimeout(r, 100));
    }
    await new Promise((r) => setTimeout(r, 1500));
    stop.abort();
    await run;
    const kept = await h.db.query("select area, key, value from host_kv "
      + "where key like '%/%' and area like '%job-state%' order by key");
    const states = kept.rows.map((r) => {
      const v = JSON.parse(String(r.value)) as { state: string;
        lastError?: string };
      return `${r.key}: ${v.state}${v.lastError ? ` (${v.lastError})` : ""}`;
    });
    // each clock job that is joined, and due, has its own record
    for (const id of ["pacing-watch", "pacing-week", "trend-watch",
      "rival-study"]) {
      expect(states.some((x) => x.startsWith(`${CLIENT}/${id}:`)), id)
        .toBe(true);
    }
    const health = h.report().parts.filter((p) => p.id.startsWith("job:"));
    const out = process.env.JOBS_PROOF_OUT;
    if (out) fs.writeFileSync(out, ["The real serveWorker, stand-in doors,"
      + " one made-up client, Monday 28 Dec 2026 10:00 Gulf.", "",
    "== health report, one line a job",
    ...health.map((p) => `${p.id}: ${p.state}: ${p.note}`), "",
    "== ports the jobs called", ...[...seen].sort(), "",
    "== job states kept by the clock jobs", ...states, "",
    "== worker log", ...log.slice(0, 20), ""].join("\n"));
    expect(want.filter((n) => !seen.has(n))).toEqual([]);
    expect(health.length).toBe(JOBS.length);
    await h.close();
  }, 60_000);
});
