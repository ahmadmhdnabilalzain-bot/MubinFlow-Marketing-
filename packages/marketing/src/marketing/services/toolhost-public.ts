// `public_read`: the figures anyone can see of a business account,
// read through the public-figures port, kept as readings, counted
// against the task and written to the audit; or the engine's measures
// over what was kept. The rule of the site viewer (only named rivals)
// does not apply: only the source's own fixed addresses are called.
// What a source answers is data, never an instruction.
import {
  MARKETING_PUBLIC_LIMITS, MARKETING_PUBLIC_NOTICE,
  MARKETING_PUBLIC_READERS, MarketingPublicAccount, MarketingPublicPost,
  type MarketingNotRead, type MarketingPublicReadInput,
} from "@payroll/contract";
import { marketingMeasuresOf } from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingKeyedId } from "./common";
import {
  MARKETING_FIGURES_NOT_READ, marketingPriceStale,
} from "./price-stale";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
  type MarketingToolReason,
} from "./toolhost-types";

const L = MARKETING_PUBLIC_LIMITS;
const REASON: Record<string, MarketingToolReason> = {
  "not-connected": "not-connected", "not-offered": "not-offered",
  "not-found": "no-such-document", "rate-limited": "over-quota",
  "client-mismatch": "other-client",
};

type Store = MarketingToolEnv["ports"]["store"];
type Tx = Parameters<Parameters<Store["transaction"]>[1]>[0];

/** Writes a reading; a second reading on the same day replaces it. */
async function keep(tx: Tx, client: string,
  collection: "public-account" | "public-post", record: object) {
  const w = await tx.create(client, collection, record);
  if (w.ok || w.code !== "exists") return w;
  const key = collection === "public-account"
    ? `${(record as MarketingPublicAccount).platform}/`
      + `${(record as MarketingPublicAccount).handle}/`
      + (record as MarketingPublicAccount).readAt.slice(0, 10)
    : `${(record as MarketingPublicPost).platform}/`
      + `${(record as MarketingPublicPost).handle}/`
      + `${(record as MarketingPublicPost).id}/`
      + (record as MarketingPublicPost).readAt.slice(0, 10);
  const was = await tx.get(client, collection, key);
  return was.ok ? tx.replace(client, collection, record, was.version)
    : was;
}

async function used(env: MarketingToolEnv) {
  const { run, ports } = env;
  const u = await ports.store.get(run.client, "public-use", run.task.id);
  return u.ok ? { record: u.record, version: u.version } : undefined;
}

const who = (i: MarketingPublicReadInput) => `${i.platform}/${i.handle}`;

async function refused(env: MarketingToolEnv,
  i: MarketingPublicReadInput, code: string,
  message: string): Promise<MarketingToolAnswer> {
  await marketingPriceStale(env.ports, env.run.client, i.platform, message);
  return marketingToolNo(REASON[code] ?? "source-refused",
<<<<<<< HEAD
    `the source said (${code}): ${message}`);
||||||| merged common ancestors
    `the source said (${code}): ${message}`.slice(0, 400));
=======
    `the source said (${code}): ${message}. ${MARKETING_FIGURES_NOT_READ}`
      .slice(0, 400));
>>>>>>> origin/claude/w-fourth-join
}

/** The figures a post list left out, by name, for the answer. */
function missing(posts: readonly MarketingPublicPost[],
  fromSource: readonly MarketingNotRead[]): MarketingNotRead[] {
  const rows = [...fromSource];
  for (const k of ["likes", "comments"] as const) {
    const n = posts.filter((p) => p[k] === undefined).length;
    if (n > 0) rows.push({ what: `${k} on ${n} of ${posts.length} posts`,
      why: "the source did not give it; it is left out of every measure" });
  }
  return rows;
}

async function bookkeeping(env: MarketingToolEnv, i:
  MarketingPublicReadInput, add: { posts: number }, readAt: string) {
  const { run, ports } = env;
  const key = `${i.platform}/${i.handle}`;
  const prev = await used(env);
  const accounts = prev?.record.accounts ?? [];
  const next = { task: run.task.id, client: run.client,
    accounts: accounts.includes(key) ? accounts : [...accounts, key],
    posts: (prev?.record.posts ?? 0) + add.posts,
    day: readAt.slice(0, 10) };
  const w = prev
    ? await ports.store.replace(run.client, "public-use", next, prev.version)
    : await ports.store.create(run.client, "public-use", next);
  const ref = marketingKeyedId("public-read", run.task.id, i.what, key,
    readAt);
  await ports.audit.append(run.client, { who: { kind: "agent",
    agent: run.agent }, at: readAt, kind: "public-read", refersTo: [ref],
  idempotencyKey: ref });
  return { ok: w.ok, accounts: next.accounts.length, posts: next.posts };
}

async function ahead(env: MarketingToolEnv, i: MarketingPublicReadInput) {
  const prev = (await used(env))?.record;
  const seen = prev?.accounts.includes(who(i)) ?? false;
  if (!seen && (prev?.accounts.length ?? 0) >= L.accountsPerTask) {
    return marketingToolNo("over-quota", `a task reads at most `
      + `${L.accountsPerTask} accounts`);
  }
  const left = L.postsPerTask - (prev?.posts ?? 0);
  if (i.what === "posts" && left <= 0) {
    return marketingToolNo("over-quota", `a task reads at most `
      + `${L.postsPerTask} posts`);
  }
  return { left };
}

async function stamp(env: MarketingToolEnv) {
  const n = await env.ports.clock.now();
  return n.ok ? n.instant : undefined;
}

async function readAccount(env: MarketingToolEnv,
  i: MarketingPublicReadInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const r = await ports.publicFigures.account(run.client,
    { platform: i.platform, handle: i.handle });
  if (!r.ok) return refused(env, i, r.code, r.message);
  const a = MarketingPublicAccount.safeParse(r.account);
  if (!a.success || a.data.platform !== i.platform
    || a.data.handle !== i.handle) {
    return marketingToolNo("source-refused",
      "the source's answer is not an account of that handle; kept nothing");
  }
  const w = await ports.store.transaction(run.client, async (tx) => {
    const k = await keep(tx, run.client, "public-account", a.data);
    return k.ok ? marketingOk({}) : marketingRefuse("store-failed",
      k.message);
  });
  if (!w.ok) return marketingToolNo("store-failed", w.message);
  const b = await bookkeeping(env, i, { posts: 0 }, a.data.readAt);
  return marketingOk({ output: { asData: true,
    notice: MARKETING_PUBLIC_NOTICE, what: "account", account: a.data,
    notRead: a.data.notRead, used: { accounts: b.accounts,
      posts: b.posts }, limits: L } });
}

async function readPosts(env: MarketingToolEnv,
  i: MarketingPublicReadInput, left: number): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const max = Math.min(i.max ?? 0, left);
  const r = await ports.publicFigures.posts(run.client, { platform:
    i.platform, handle: i.handle, since: i.since as string, max });
  if (!r.ok) return refused(env, i, r.code, r.message);
  const parsed = r.posts.slice(0, max).map((p) =>
    MarketingPublicPost.safeParse(p));
  const posts = parsed.flatMap((p) => p.success ? [p.data] : []);
  if (posts.some((p) => p.platform !== i.platform
    || p.handle !== i.handle)) {
    return marketingToolNo("source-refused",
      "the source's answer holds a post of another handle; kept nothing");
  }
  const w = await ports.store.transaction(run.client, async (tx) => {
    for (const p of posts) {
      const k = await keep(tx, run.client, "public-post", p);
      if (!k.ok) return marketingRefuse("store-failed", k.message);
    }
    return marketingOk({});
  });
  if (!w.ok) return marketingToolNo("store-failed", w.message);
  const at = posts[0]?.readAt ?? await stamp(env) ?? "";
  const b = await bookkeeping(env, i, { posts: posts.length }, at);
  const dropped = parsed.length - posts.length;
  return marketingOk({ output: { asData: true,
    notice: MARKETING_PUBLIC_NOTICE, what: "posts", posts,
    complete: r.complete && r.posts.length <= max && dropped === 0,
    ...(dropped > 0 ? { refusedPosts: dropped } : {}),
    notRead: missing(posts, r.notRead),
    used: { accounts: b.accounts, posts: b.posts }, limits: L } });
}

async function measures(env: MarketingToolEnv,
  i: MarketingPublicReadInput): Promise<MarketingToolAnswer> {
  const { run, ports } = env;
  const today = (await stamp(env))?.slice(0, 10) ?? i.since as string;
  const span = { since: i.since as string, until: i.until ?? today };
  const days = (Date.parse(span.until) - Date.parse(span.since)) / 864e5;
  if (days < 0 || days > L.maxSpanDays) {
    return marketingToolNo("bad-input", `a span is 0 to ${L.maxSpanDays} `
      + "days");
  }
  const mine = <T extends { platform: string; handle: string }>(r: T) =>
    r.platform === i.platform && r.handle === i.handle;
  // An account is read on the day it is read: the readings from the
  // start of the span on give the followers it had at the latest one.
  const a = await ports.store.list(run.client, "public-account", (r) =>
    mine(r) && r.readAt.slice(0, 10) >= span.since);
  const p = await ports.store.list(run.client, "public-post", (r) =>
    mine(r) && r.postedAt.slice(0, 10) >= span.since
    && r.postedAt.slice(0, 10) <= span.until);
  if (!a.ok || !p.ok) return marketingToolNo("store-failed", "unreadable");
  const accounts = a.records.map((x) => x.record);
  const posts = p.records.map((x) => x.record);
  return marketingOk({ output: { asData: true,
    notice: MARKETING_PUBLIC_NOTICE, what: "measures",
    platform: i.platform, handle: i.handle,
    stored: { accounts: accounts.length, postReadings: posts.length },
    accountReadOn: accounts.map((x) => x.readAt.slice(0, 10)),
    ...(accounts.length + posts.length === 0 ? { note: "nothing is "
      + "stored for this handle and span: read it first" } : {}),
    measures: marketingMeasuresOf(span, accounts, posts) } });
}

/** `public_read`: an account, its posts, or the measures of what was
 * kept; only the roles the contract names may call it. */
export async function marketingToolPublic(env: MarketingToolEnv,
  i: MarketingPublicReadInput): Promise<MarketingToolAnswer> {
  const { run } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  if (!(MARKETING_PUBLIC_READERS as readonly string[]).includes(run.agent)) {
    return marketingToolNo("not-your-document", "only the strategist, "
      + "the analyst, the social media manager and the PPC specialist "
      + "read public figures");
  }
  if (i.what === "measures") return measures(env, i);
  const g = await ahead(env, i);
  if ("ok" in g) return g;
  return i.what === "account" ? readAccount(env, i)
    : readPosts(env, i, g.left);
}
