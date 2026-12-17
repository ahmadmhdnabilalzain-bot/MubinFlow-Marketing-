// Where the grant and its change log are kept (LEDGER 4mb): on the
// job, in the Store, so the folder shows what was allowed and what was
// done. The log is only ever added to. No token is ever written here.
import type { MarketingDnsChange, MarketingHostGrant } from "@payroll/contract";
import type { MarketingJobEnv } from "@payroll/marketing/marketing";

export type BookAnswer<T> = { ok: true; value: T }
  | { ok: false; code: string; message: string };

/** The grant, created or replaced; false if the Store refused. */
export async function saveGrant(env: MarketingJobEnv,
  g: MarketingHostGrant): Promise<BookAnswer<true>> {
  const had = await env.store.get(g.client, "job-grant", g.id);
  const r = had.ok
    ? await env.store.replace(g.client, "job-grant", g, had.version)
    : await env.store.create(g.client, "job-grant", g);
  return r.ok ? { ok: true, value: true }
    : { ok: false, code: r.code, message: r.message };
}

export async function loadGrant(env: MarketingJobEnv, client: string,
  id: string): Promise<MarketingHostGrant | null> {
  const r = await env.store.get(client, "job-grant", id);
  return r.ok ? r.record : null;
}

export async function loadLog(env: MarketingJobEnv, client: string,
  grant: string): Promise<MarketingDnsChange[]> {
  const r = await env.store.list(client, "job-dns-change",
    (x) => x.grant === grant);
  return r.ok ? r.records.map((x) => x.record) : [];
}

/** Adds the lines the log lacks, in order. */
export async function appendLog(env: MarketingJobEnv, client: string,
  have: number, log: readonly MarketingDnsChange[]):
Promise<BookAnswer<true>> {
  for (const line of log.slice(have)) {
    const r = await env.store.create(client, "job-dns-change", line);
    if (!r.ok) return { ok: false, code: r.code, message: r.message };
  }
  return { ok: true, value: true };
}
