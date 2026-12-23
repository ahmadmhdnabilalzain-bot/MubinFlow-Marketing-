// Suppression lists and events, read back. Mailgun keeps bounces,
// complaints and unsubscribes per domain (pages read 2026-12-07:
// /v3/{domain}/bounces, /complaints, /unsubscribes, items with an
// `address` and a `created_at`; the next page is a whole address).
// A withdrawal read back is returned as a record for the caller to
// store; this connector keeps none of its own.
import { marketingOk, marketingRefuse } from "@payroll/marketing/common";
import type { EmailCtx } from "./ctx";
import {
  call, isDomain, openKey, sameHost, tidy, type Ans, type Json,
} from "./mailgun";

export type Withdrawal = {
  client: string; address: string; kind: "marketing-email";
  /** ISO instant the list says (or the event's time). */
  withdrawnAt: string;
  cause: "unsubscribe" | "complaint" | "hard-bounce";
  /** Where it was read: a list name, or an event id. */
  evidence: string;
};
const LISTS = [["unsubscribes", "unsubscribe"],
  ["complaints", "complaint"], ["bounces", "hard-bounce"]] as const;

const iso = (v: unknown): string | undefined => {
  const t = typeof v === "string" ? Date.parse(v) : NaN;
  return Number.isNaN(t) ? undefined : new Date(t).toISOString();
};

/** A send needs the lists whole, so they are followed far further than
 * events: 500 pages of 1,000 unless the host says otherwise. */
const LIST_PAGES = 500;
/** Follows `paging.next` on Mailgun's own host, at most `max` pages. */
export async function pages(ctx: EmailCtx, client: string, key: string,
  first: { path: string; query: Record<string, string | number> },
  under: string, max = ctx.o.maxPages ?? 20):
  Ans<{ items: Json[]; more: boolean }> {
  const items: Json[] = [];
  let url: string | undefined;
  for (let n = 0; n < max; n++) {
    const r = await call(ctx, client, key, url
      ? { method: "GET", url } : { method: "GET", ...first });
    if (!r.ok) return r;
    const got = Array.isArray(r.json.items) ? r.json.items : [];
    items.push(...got.filter((x: unknown) => x && typeof x === "object"));
    const next = r.json.paging?.next;
    url = got.length ? sameHost(ctx, next, under) : undefined;
    if (got.length && typeof next === "string" && next && !url) {
      return marketingRefuse("platform-error", "the next page is not on "
        + "Mailgun's host or not under the path asked for; not followed");
    }
    if (!url) return marketingOk({ items, more: false });
  }
  return marketingOk({ items, more: true });
}

/** All three lists of a domain, as withdrawals. A list read in part
 * is a refusal: a send never goes out on a partial list. */
export async function listsOf(ctx: EmailCtx, client: string, key: string,
  domain: string): Ans<{ withdrawals: Withdrawal[] }> {
  const out: Withdrawal[] = [];
  for (const [name, cause] of LISTS) {
    const r = await pages(ctx, client, key, { path:
      `/v3/${encodeURIComponent(domain)}/${name}`,
    query: { limit: 1000 } }, `/v3/${domain}/${name}`,
    ctx.o.maxPages ?? LIST_PAGES);
    if (!r.ok) return r;
    if (r.more) return marketingRefuse("platform-error",
      `the ${name} list is longer than ${
        ctx.o.maxPages ?? LIST_PAGES} pages`);
    for (const it of r.items) {
      const address = tidy(it.address, 254).toLowerCase();
      if (!address.includes("@")) continue;
      out.push({ client, address, kind: "marketing-email", cause,
        withdrawnAt: iso(it.created_at) ?? "1970-01-01T00:00:00.000Z",
        evidence: `mailgun ${name} list` });
    }
  }
  return marketingOk({ withdrawals: out });
}

/** `readSuppressions`: the lists of a domain as withdrawal records. */
export async function readSuppressions(ctx: EmailCtx, client: string,
  i: { domain: unknown }): Ans<{ withdrawals: Withdrawal[] }> {
  if (!isDomain(i?.domain)) return marketingRefuse("invalid-input",
    "domain: not a domain name");
  const k = await openKey(ctx, client);
  return k.ok ? listsOf(ctx, client, k.key, i.domain) : k;
}
