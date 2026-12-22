// LEDGER 4qz: the live check runs without a person and no screen
// confirms it. A local HTTP server stands for the client's site; no
// real domain is reached.
import http from "node:http";
import type { AddressInfo } from "node:net";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingOpenJob, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import {
  liveNotice, liveRetryIn, runAutoLiveCheck, type Http, type LiveNotice,
} from "../src";
import { marketingClientArabicShown } from "@payroll/contract";

// 4me: Arabic is served exactly when its group has a passing gate record.
const arabic = (text: string | undefined) =>
  /[\u0600-\u06FF]/.test(text ?? "");

const D = "demobakery.example", C = "demo-bakery", OP = "operator-own";
const enc = (s: string) => new TextEncoder().encode(s);
const sys = { kind: "system", id: "live-check" } as const;
let body = "<h1>Old</h1>";
let server: http.Server;
let port = 0;
beforeAll(async () => {
  server = http.createServer((_q, r) => { r.end(body); });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => { server.close(); });
// the site's HTTPS address is served by the local server
const local: Http = async (r) => {
  const res = await fetch(`http://127.0.0.1:${port}${new URL(r.url).pathname}`);
  return { status: res.status, headers: {},
    body: new Uint8Array(await res.arrayBuffer()) };
};
const dns = (ip: string) => ({ a: async () => [ip], cname: async () => [] });

async function world() {
  const store = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 7, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0007",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: sys });
  return { env, store, job: j.ok ? j.job.number : "" };
}
const input = (job: string) => ({ jobNumber: job, domain: D, version: 1,
  pointsAt: { type: "A" as const, content: "198.51.100.7" },
  pages: [{ path: "/", bytes: enc("<h1>Home</h1>") }] });

describe("4qz: the live check runs without a person and no screen "
  + "confirms it", () => {
  it("retries while not live, then files as the system and tells the "
    + "client once in both languages", async () => {
    const w = await world();
    const told: LiveNotice[] = [];
    const deps = { http: local, resolver: dns("198.51.100.7"),
      tell: async (n: LiveNotice) => { told.push(n); } };
    body = "<h1>Old</h1>";
    const first = await runAutoLiveCheck(w.env, C, input(w.job), deps, 0);
    expect(first).toMatchObject({ passed: false,
      retryInMs: liveRetryIn(0) });
    expect(told).toEqual([]);
    body = "<h1>Home</h1>";
    const next = await runAutoLiveCheck(w.env, C, input(w.job), deps, 1);
    expect(next).toMatchObject({ passed: true, retryInMs: null });
    expect(told).toHaveLength(1);
    expect(told[0]?.en).toContain(D);
    expect(arabic(told[0]?.ar)).toBe(marketingClientArabicShown("live"));
    const all = await w.store.list(C, "job-live-check");
    expect(all.ok && all.records.map((x) => x.record.passed))
      .toEqual([false, true]);
  });
  it("the schedule ends, and the client is told it is still waiting",
    async () => {
      const w = await world();
      const told: LiveNotice[] = [];
      body = "<h1>Old</h1>";
      const last = await runAutoLiveCheck(w.env, C, input(w.job),
        { http: local, resolver: dns("198.51.100.7"),
          tell: async (n) => { told.push(n); } }, 99);
      expect(last).toMatchObject({ passed: false, retryInMs: null });
      expect(told.map((n) => n.kind)).toEqual(["waiting"]);
      expect(arabic(liveNotice("waiting", D).ar))
        .toBe(marketingClientArabicShown("live"));
    });
  it("no screen confirms it: no operator page or action runs a live "
    + "check", () => {
    const root = path.resolve(__dirname, "../../../apps/web/src/app");
    const hits: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = path.join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/(liveCheck|LiveCheck|live-check)/.test(
          readFileSync(p, "utf8"))) hits.push(p);
      }
    };
    walk(root);
    expect(hits).toEqual([]);
    expect(sys.kind).toBe("system");
  });
});
