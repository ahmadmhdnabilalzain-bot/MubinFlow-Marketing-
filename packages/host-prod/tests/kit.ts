// Shared by the tests: an in-process PostgreSQL (one schema for each
// test), a configuration with every part named, scripted vendors, and
// made-up clients. Nothing here makes a live call.
import "../../../tools/lib/points-stand-in.mjs";
import { BUILD_DONE } from "../src/owner-site";
import { PGlite } from "@electric-sql/pglite";
import { afterAll } from "vitest";
import {
  pgliteRunner, type SqlQuery, type SqlRunner,
} from "@payroll/marketing-host-pg";
import {
  buildHost, parseConfig, type HostConfigInput, type HostDeps,
} from "../src";

let shared: Promise<SqlRunner> | undefined;
let count = 0;
afterAll(async () => {
  if (shared) await (await shared).close().catch(() => undefined);
  shared = undefined;
});

const inSchema = (q: SqlQuery, schema: string): SqlQuery => ({
  query: async (text, params) => {
    await q.query(`set search_path to ${schema}`);
    return q.query(text, params);
  },
  exec: async (script) => {
    await q.query(`set search_path to ${schema}`);
    return q.exec(script);
  },
});

/** An empty database (a schema of its own). */
export async function freshDb(): Promise<SqlRunner> {
  shared ??= PGlite.create().then((p) => pgliteRunner(p as never));
  const base = await shared;
  const schema = `h${count++}`;
  await base.exec(`create schema ${schema}`);
  const wrap = inSchema(base, schema);
  return { ...wrap, close: async () => undefined,
    transaction: (fn) => base.transaction(async (tx) => {
      await tx.query(`set local search_path to ${schema}`);
      return fn(tx);
    }) };
}

export const KEY = "0123456789abcdef".repeat(4);
export const ENV = { MARKETING_SECRETS_KEY: KEY,
  X_APP_ID: "x-app-id-0001", X_APP_SECRET: "x-app-secret-0001",
  META_APP_ID: "meta-app-id-0001", META_APP_SECRET: "meta-app-secret-1",
  STRIPE_KEY: "sk_test_0001", HOOK: "whsec_0001" };

/** Every part named: X on and stored, Meta on and stored, TikTok on
 * with no secret, YouTube off, Stripe on with its key only. */
export const FULL: HostConfigInput = {
  secrets: { "x-id": "X_APP_ID", "x-secret": "X_APP_SECRET",
    "meta-id": "META_APP_ID", "meta-secret": "META_APP_SECRET",
    "tt-id": "TT_APP_ID", "tt-secret": "TT_APP_SECRET",
    "stripe-key": "STRIPE_KEY" },
  connectors: {
    x: { on: true, app: { idSecret: "x-id", secretSecret: "x-secret" } },
    meta: { on: true, app: { idSecret: "meta-id",
      secretSecret: "meta-secret" } },
    tiktok: { on: true, app: { idSecret: "tt-id",
      secretSecret: "tt-secret" } },
    youtube: { on: false },
  },
  vendors: { stripe: { on: true, keySecret: "stripe-key" } },
  notifier: { kind: "scripted" },
};

export function config(extra: Partial<HostConfigInput> = {}) {
  const r = parseConfig({ ...FULL, ...extra });
  if (!r.ok) throw new Error(r.message);
  return r.config;
}

/** A clock a test moves by hand; `tick` moves it on each read, for a
 * test that waits on a deadline the clock alone can pass. */
export function hand(start = Date.UTC(2026, 11, 7, 9), tick = 0) {
  let t = start;
  const now = () => { const v = t; t += tick; return v; };
  return Object.assign(now, { set: (x: number) => { t = x; },
    add: (x: number) => { t += x; } });
}
export type Hand = ReturnType<typeof hand>;

/** The host over `db`, on the one injected clock (a hand clock at a
 * fixed instant unless given); it is `h.time.ms`. */
export async function host(db: SqlRunner,
  deps: Omit<HostDeps, "mailReader">
    & { mailReader?: HostDeps["mailReader"] | null } = {},
  extra: Partial<HostConfigInput> = {}) {
  // the scripted model reads no mail: a stand-in lets a sum go; null
  // leaves the host's own reader
  const { mailReader, ...rest } = deps;
  const r = await buildHost(config(extra), { db, env: ENV, now: hand(),
    // the launch lock is open, as after the owner opens it (4cg)
    site: BUILD_DONE,
    ...(mailReader === null ? {} : { mailReader: mailReader
      ?? (async () => ({ ok: true, reason: "" })) }), ...rest });
  if (!r.ok) throw new Error(r.message);
  return r.host;
}

/** A scripted X: the accounts read and the posts made, counted. */
export function scriptedX() {
  const n = { posts: 0, reads: 0 };
  const j = (status: number, v: unknown) => ({ status, headers: {
    "content-type": "application/json" }, body: new TextEncoder()
    .encode(JSON.stringify(v)) });
  const http = async (r: { method: string; url: string }) => {
    const u = new URL(r.url);
    if (u.pathname === "/2/users/me") { n.reads += 1;
      return j(200, { data: { id: "4242", username: "demobakery",
        name: "Demo", public_metrics: { followers_count: 120,
          following_count: 30, post_count: 77, listed_count: 2 } } }); }
    if (u.pathname === "/2/oauth2/token") return j(200, {
      token_type: "bearer", expires_in: 7200, scope: "tweet.read",
      access_token: "ACC-" + "x".repeat(16),
      refresh_token: "REF-" + "y".repeat(16) });
    if (u.pathname === "/2/tweets" && r.method === "POST") {
      n.posts += 1;
      return j(201, { data: { id: String(5000 + n.posts),
        text: "Fresh loaves at seven." } });
    }
    return j(404, { title: "Not Found", detail: "no route" });
  };
  return { n, http };
}

export const CLIENT = "demo-bakery";
export const OTHER = "demo-florist";
export const START = "2026-12-07T09:00:00.000Z";
export const post = (id = "5b0b5c58-0a1d-4c1e-8f3a-111111111111") => ({
  id, client: CLIENT, platform: "x", kind: "text",
  builtFrom: [{ artifact: "client-brief", version: 1 }], media: [],
  words: "Fresh loaves at seven.", dueAt: START, state: "ready",
  platformFields: {} });
export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];

/** A paid order came from the client's chat, which is on file (5dp). */
export async function chatOnFile(h: { ports: { store: {
  create: (c: string, k: never, r: never) => Promise<{ ok: boolean;
    message?: string }> } } }, order: string, client = CLIENT) {
  const at = START;
  const r = await h.ports.store.create(client, "intake-chat" as never, {
    client, order, service: "website", status: "open", scenario: null,
    turns: [{ from: "client", text: "We need a website.", at }],
    benchmarks: [], brief: {}, briefVersion: 0, uploads: [], study: null,
    ready: false, startedAt: at, floor: {} } as never);
  if (!r.ok) throw new Error(r.message);
}
