// A client with a delivered site and no host, for the scheduler tests:
// a controllable clock, a local HTTP server standing for the site, and
// a memory channel. Nothing is sent for real.
import http from "node:http";
import type { AddressInfo } from "node:net";
import {
  marketingMemoryChannel, marketingMemoryStore, marketingOpenJob,
  marketingRaiseNoHost, type MarketingJobEnv,
} from "@payroll/marketing/marketing";
import { runScheduler, type Http, type SchedulerDeps } from "../src";

export const C = "demo-bakery", OP = "operator-own";
export const D = "demobakery.example", DAY = 86_400_000;
const enc = (s: string) => new TextEncoder().encode(s);

export function site() {
  const s = { body: "<h1>Old</h1>", port: 0, server: null as
    http.Server | null };
  return { s,
    async start() {
      s.server = http.createServer((_q, r) => { r.end(s.body); });
      await new Promise<void>((ok) => s.server!.listen(0, "127.0.0.1", ok));
      s.port = (s.server.address() as AddressInfo).port;
    },
    stop() { s.server?.close(); },
    http: (async (r) => {
      const res = await fetch(`http://127.0.0.1:${s.port}`
        + new URL(r.url).pathname);
      return { status: res.status, headers: {},
        body: new Uint8Array(await res.arrayBuffer()) };
    }) as Http };
}

export async function world(host: "none-yet" | "cloudflare") {
  const store = marketingMemoryStore();
  let skew = 0, t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 1, 9, 0, 0) + skew
    + 1000 * t++).toISOString();
  const env: MarketingJobEnv = { store, now };
  await store.create(OP, "client-number", { client: OP, n: 7, owner: C,
    at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0007",
    strict: true, createdAt: now() });
  const sys = { kind: "system", id: "test" } as const;
  const j = await marketingOpenJob(env, { client: C, kind: "website",
    title: "Site", by: sys });
  const job = j.ok ? j.job.number : "";
  await store.transaction(C, (tx) => marketingRaiseNoHost(tx, C, job,
    now()));
  await store.create(C, "job-hosting", { client: C, jobNumber: job, host,
    registrar: "not yet chosen", dnsHolder: "unknown",
    ...(host === "none-yet" ? {} : { domain: D }), at: now(), by: sys });
  return { env, store, job, jump: (ms: number) => { skew += ms; } };
}
export type W = Awaited<ReturnType<typeof world>>;

const mem = () => { const m = new Map<string, string>(); return {
  get: async <T>(c: string, k: string) => {
    const v = m.get(`${c}|${k}`);
    return v === undefined ? undefined : JSON.parse(v) as T; },
  put: async (c: string, k: string, v: unknown) => {
    m.set(`${c}|${k}`, JSON.stringify(v)); } }; };

export function scheduler(w: W, h: Http) {
  const channel = marketingMemoryChannel();
  const deps: SchedulerDeps = { env: w.env, records: mem(), channel,
    emailOf: async () => "owner@demobakery.example",
    clients: async () => [C],
    liveInput: async (_c, job, domain) => ({ jobNumber: job, domain,
      version: 1, pointsAt: { type: "A", content: "198.51.100.7" },
      pages: [{ path: "/", bytes: enc("<h1>Home</h1>") }] }),
    http: h, resolver: { a: async () => ["198.51.100.7"],
      cname: async () => [] } };
  return { channel, deps, run: () => runScheduler(deps) };
}
