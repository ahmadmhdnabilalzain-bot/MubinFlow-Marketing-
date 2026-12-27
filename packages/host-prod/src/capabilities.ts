// What each platform offers by content kind, kept for a client for as
// long as the platform is linked: written wherever a link is made (the
// port's `link`, and a sign-in's completion or renewal inside the
// connector), removed at every unlink. The rows are the connector's
// own, from the pages it was written from, with the quota those pages
// state. Where the pages state none for an account, the row of the
// operator's limit stands in its place, and says so; with neither, the
// worker holds the action (`no-limit-known`) and does not guess.
import { marketingApart } from "@payroll/marketing/marketing";
import type { MarketingCapability } from "@payroll/contract";
import type {
  MarketingConnector, MarketingStore,
} from "@payroll/marketing/marketing";

export type Quota = NonNullable<MarketingCapability["quota"]>;

/** The operator's account limit for a platform, if one is set. */
export type LimitOf = (platform: string) => Promise<Quota | undefined>;

/** The row that stands for the operator's limit. It offers nothing of
 * its own (`offered: false`); the worker reads its quota. */
function operatorRow(platform: string, q: Quota): MarketingCapability {
  return { platform: platform as never, operation: "publish",
    placement: "operator-limit", offered: false, holderConfirmsEachPost:
    false, consentsToAsk: [], quota: q, limits: [{ name: "the limit in "
    + "force is the operator's: the platform states none for an account",
    value: q.amount, unit: `per ${q.per}` }] };
}

const statesAccount = (rows: MarketingCapability[]) => rows.some((r) =>
  r.operation === "publish" && r.offered && r.quota?.heldBy === "account");

/** The rows for a platform: the connector's, and the operator's limit
 * where no account quota is stated. */
export async function rowsFor(c: MarketingConnector, client: string,
  platform: string, limitOf: LimitOf): Promise<MarketingCapability[]> {
  const r = await c.capabilities(client, platform as never);
  if (!r.ok) return [];
  const rows = r.capabilities;
  const publishes = rows.some((x) => x.operation === "publish"
    && x.offered);
  const q = publishes && !statesAccount(rows)
    ? await limitOf(platform) : undefined;
  return q ? [...rows, operatorRow(platform, q)] : rows;
}

/** Makes the client's rows for a platform what its link says: written
 * (new or changed) while the platform is linked, removed otherwise. */
export async function syncRows(c: MarketingConnector,
  store: MarketingStore, client: string, platform: string,
  limitOf: LimitOf) {
  const conn = await store.get(client, "connection", platform);
  if (conn.ok && conn.record.state === "linked") {
    for (const rec of await rowsFor(c, client, platform, limitOf)) {
      const made = await store.create(client, "capability", rec);
      if (!made.ok && made.code === "exists") await replace(store,
        client, rec);
    }
  } else await remove(store, client, platform);
}

const keyOf = (c: MarketingCapability) => [c.platform, c.operation ?? "-",
  c.contentKind ?? "-", c.placement ?? "-"].join("/");

async function replace(store: MarketingStore, client: string,
  rec: MarketingCapability) {
  const had = await store.get(client, "capability", keyOf(rec));
  if (had.ok && JSON.stringify(had.record) !== JSON.stringify(rec)) {
    await store.replace(client, "capability", rec, had.version);
  }
}

async function remove(store: MarketingStore, client: string,
  platform: string) {
  const l = await store.list(client, "capability",
    (r) => r.platform === platform);
  if (!l.ok) return;
  for (const r of l.records) {
    await store.remove(client, "capability", keyOf(r.record), r.version);
  }
}

/** The connector, with capability rows following link and unlink. */
export function withCapabilities(inner: MarketingConnector,
  store: MarketingStore, limitOf: LimitOf): MarketingConnector {
  const link: MarketingConnector["link"] = async (cap, client, input) => {
    const r = await inner.link(cap, client, input);
    if (r.ok) await syncRows(inner, store, client, String(input.platform),
      limitOf);
    return r;
  };
  const unlink: MarketingConnector["unlink"] = async (cap, client, p) => {
    const r = await inner.unlink(cap, client, p);
    await syncRows(inner, store, client, String(p), limitOf);
    return r;
  };
  return { ...inner, link, unlink };
}

/** After the operator sets or changes a platform's limit: the rows of
 * every client linked to the platform are written again. */
export async function resyncPlatform(c: MarketingConnector,
  store: MarketingStore, platform: string, limitOf: LimitOf) {
  const all = await store.operatorViewClientIds();
  if (!all.ok) return 0;
  let n = 0;
  for (const client of all.clients) {
    await marketingApart({ store, now: () => new Date().toISOString(),
      holder: client }, client, { kind: "rows", id: platform }, async () => {
      const conn = await store.get(client, "connection", platform);
      if (conn.ok && conn.record.state === "linked") {
        await syncRows(c, store, client, platform, limitOf);
        n += 1;
      }
    });
  }
  return n;
}

/** A connector's sign-in, with the rows written when it links (the
 * completion, the renewal) and removed if the grant is gone. */
export function signInWithRows<T>(signIn: T,
  inner: MarketingConnector, store: MarketingStore, platforms: string[],
  limitOf: LimitOf): T {
  const out: Record<string, unknown> = { ...(signIn as object) };
  for (const name of ["complete", "renew"]) {
    const f = (signIn as Record<string, unknown>)[name];
    if (typeof f !== "function") continue;
    out[name] = async (...a: unknown[]) => {
      const r = await (f as (...x: unknown[]) => Promise<unknown>)
        .apply(signIn, a);
      const client = typeof a[1] === "string" ? a[1] : undefined;
      if (client && (r as { ok?: boolean })?.ok) {
        for (const p of platforms) {
          await syncRows(inner, store, client, p, limitOf);
        }
      }
      return r;
    };
  }
  const ads = (signIn as { ads?: object }).ads;
  if (ads) out.ads = signInWithRows(ads, inner, store, platforms, limitOf);
  return out as T;
}
