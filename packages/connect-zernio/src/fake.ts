// A stand-in for Zernio's address, for tests and live runs on fakes:
// it answers the way the pack says the service does and records every
// call, so a test can see that nothing went to an account of ours.
// Nothing here leaves the process.
import type { Http } from "./client";
import type { LinkedAccount } from "./accounts";
import type { Totals } from "./insights";

export type FakeZernio = { http: Http;
  calls: { method: string; url: string; body: unknown }[];
  posts: Map<string, unknown>; campaigns: Map<string, { paused: boolean;
    spent: number; body: Record<string, unknown> }>;
  /** Totals the analytics answer gives for a range, by `from` date. */
  totals: Map<string, Totals>;
  /** The next calls to `path` answer with these statuses. */
  failNext: (path: string, statuses: number[]) => void };

export function fakeZernio(accounts: LinkedAccount[]): FakeZernio {
  const calls: FakeZernio["calls"] = [];
  const posts = new Map<string, unknown>();
  const campaigns: FakeZernio["campaigns"] = new Map();
  const totals = new Map<string, Totals>();
  const profiles = new Map<string, string>();
  const fails = new Map<string, number[]>();
  const http: Http = async (r) => {
    const u = new URL(r.url);
    const body = r.body ? JSON.parse(r.body) : null;
    calls.push({ method: r.method, url: r.url, body });
    const path = u.pathname.replace(/^\/v\d+/, "");
    const queued = fails.get(path);
    if (queued?.length) return { status: queued.shift()!, body: {
      error: { retryable: true } } };
    if (path === "/accounts") return { status: 200, body: { accounts:
      accounts.filter((a) => a.profileId === u.searchParams.get(
        "profileId")) } };
    if (path === "/profiles") {
      const key = r.headers["idempotency-key"] ?? "";
      if (!profiles.has(key)) profiles.set(key, `prof-${profiles.size + 1}`);
      return { status: 201, body: { id: profiles.get(key) } };
    }
    if (path === "/posts") {
      const key = r.headers["idempotency-key"] ?? "";
      const id = `post-${posts.size + 1}`;
      if (posts.has(key)) return { status: 200, body: posts.get(key) };
      posts.set(key, { id, status: "scheduled" });
      return { status: 201, body: posts.get(key) };
    }
    if (path === "/analytics/dashboard") return { status: 200, body: {
      totals: totals.get(u.searchParams.get("fromDate") ?? "") ?? {} } };
    if (path === "/ads/campaigns") {
      const id = `camp-${campaigns.size + 1}`;
      campaigns.set(id, { paused: false, spent: 0, body: body ?? {} });
      return { status: 201, body: { id } };
    }
    const m = /^\/ads\/campaigns\/([^/]+)\/(pause|spend)$/.exec(path);
    const c = m ? campaigns.get(decodeURIComponent(m[1]!)) : undefined;
    if (m && c) {
      if (m[2] === "pause") c.paused = true;
      return { status: 200, body: { spent: c.spent, results: 0,
        paused: c.paused } };
    }
    return { status: 404, body: null };
  };
  return { http, calls, posts, campaigns, totals,
    failNext: (p, s) => { fails.set(p, s); } };
}
