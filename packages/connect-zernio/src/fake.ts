// A stand-in for Zernio's address, for tests and live runs on fakes:
// it answers the way the pack says the service does and records every
// call, so a test can see that nothing went to an account of ours.
// Nothing here leaves the process.
import { createReadStream } from "node:fs";
import type { Http } from "./client";
import type { LinkedAccount } from "./accounts";
import type { Totals } from "./insights";

export type FakeZernio = { http: Http;
  calls: { method: string; url: string; body: unknown }[];
  posts: Map<string, unknown>; campaigns: Map<string, { paused: boolean;
    spent: number; body: Record<string, unknown> }>;
  /** Totals the analytics answer gives for a range, by `from` date. */
  totals: Map<string, Totals>;
  /** The slots `/analytics/best-time` answers, by platform. */
  bestTime: Map<string, unknown[]>;
  /** What the insights answer gives for a campaign's day. */
  insights: Map<string, { clicks: number; impressions: number }>;
  /** What was PUT to the upload address: type, size, and any auth. */
  uploads: Map<string, { type: string; bytes: number;
    auth: string | undefined }>;
  /** The next calls to `path` answer with these statuses. */
  failNext: (path: string, statuses: number[]) => void };

export function fakeZernio(accounts: LinkedAccount[]): FakeZernio {
  const calls: FakeZernio["calls"] = [];
  const posts = new Map<string, unknown>();
  const campaigns: FakeZernio["campaigns"] = new Map();
  const totals = new Map<string, Totals>();
  const insights = new Map<string, { clicks: number;
    impressions: number }>();
  const bestTime = new Map<string, unknown[]>();
  const profiles = new Map<string, string>();
  const uploads: FakeZernio["uploads"] = new Map();
  const tiktokInfo = { privacyLevels: ["PUBLIC_TO_EVERYONE"],
    postingLimits: { allow_comment: { enabled: true }, allow_duet: {
      enabled: false }, allow_stitch: { enabled: false } } };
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
    if (path === "/media/presign") {
      const n = uploads.size + 1;
      return { status: 200, body: { uploadUrl: `https://upload.fake/u${n}`,
        publicUrl: `https://cdn.fake/m${n}`, key: `temp/m${n}`,
        expiresIn: 3600 } };
    }
    if (u.hostname === "upload.fake" && r.method === "PUT") {
      uploads.set(u.pathname, { type: r.headers["content-type"] ?? "",
        bytes: r.file ? await counted(r.file.path) : r.bytes?.length ?? 0,
        auth: r.headers.authorization });
      return { status: 200, body: null };
    }
    if (/\/accounts\/[^/]+\/tiktok\/creator-info$/.test(path)) {
      return { status: 200, body: tiktokInfo };
    }
    if (path === "/profiles") {
      const key = r.headers["idempotency-key"] ?? "";
      if (!profiles.has(key)) profiles.set(key, `prof-${profiles.size + 1}`);
      return { status: 201, body: { id: profiles.get(key) } };
    }
    if (path === "/posts") {
      const key = r.headers["idempotency-key"] ?? "";
      const id = `post-${posts.size + 1}`;
      if (body?.dryRun === true) return { status: 200, body: {
        canPublish: true } };
      if (posts.has(key)) return { status: 200, body: posts.get(key) };
      posts.set(key, { id, status: "scheduled" });
      return { status: 201, body: posts.get(key) };
    }
    if (path === "/analytics/best-time") return { status: 200, body: {
      slots: bestTime.get(u.searchParams.get("platform") ?? "") ?? [] } };
    if (path === "/analytics/dashboard") return { status: 200, body: {
      totals: totals.get(u.searchParams.get("fromDate") ?? "") ?? {} } };
    if (path === "/ads/campaigns") {
      const id = `camp-${campaigns.size + 1}`;
      campaigns.set(id, { paused: false, spent: 0, body: body ?? {} });
      return { status: 201, body: { id } };
    }
    const ins = /^\/ads\/campaigns\/([^/]+)\/insights$/.exec(path);
    if (ins && campaigns.has(decodeURIComponent(ins[1]!))) {
      return { status: 200, body: insights.get(decodeURIComponent(
        ins[1]!)) ?? { clicks: 0, impressions: 0 } };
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
  return { http, calls, posts, campaigns, totals, uploads, insights,
    bestTime,
    failNext: (p, s) => { fails.set(p, s); } };
}

/** The bytes of a file, counted as they are read in pieces. */
async function counted(path: string): Promise<number> {
  let n = 0;
  for await (const p of createReadStream(path)) n += p.length;
  return n;
}
