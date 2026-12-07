// Finding the account and location a grant reaches, from the Account
// Management and Business Information pages (read 2026-12-07).
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import { HOSTS, type GbpCtx } from "./ctx";
import { isCursor, isId, platformWho, send, type Ans, type Json }
  from "./call";

export type Found = { account: string; location: string; title: string };
const MAX_PAGES = 5;

/** Every page of a list, to a cap; each cursor is checked. */
async function pages(ctx: GbpCtx, client: string, token: string,
  base: string, key: string, size: number): Ans<{ rows: Json[] }> {
  const rows: Json[] = [];
  let cursor: string | undefined;
  for (let n = 0; n < MAX_PAGES; n += 1) {
    const q = new URLSearchParams(base.split("?")[1] ?? "");
    q.set("pageSize", String(size));
    if (cursor) q.set("pageToken", cursor);
    const r = await send(ctx, platformWho(client), token, { method: "GET",
      url: `${base.split("?")[0]}?${q}` });
    if (!r.ok) return r;
    rows.push(...(Array.isArray(r.json[key]) ? r.json[key] : []));
    cursor = r.json.nextPageToken;
    if (cursor === undefined) break;
    if (!isCursor(cursor)) return marketingRefuse("platform-error",
      "Google gave a page cursor that is not one");
  }
  return marketingOk({ rows });
}

const idOf = (name: unknown, prefix: string): string | undefined => {
  const m = typeof name === "string"
    ? new RegExp(`^${prefix}/(\\d{1,40})$`).exec(name) : null;
  return m?.[1];
};

/** Every location the grant reaches, with its account. */
export async function locationsOf(ctx: GbpCtx, client: string,
  token: string): Ans<{ found: Found[] }> {
  const acc = await pages(ctx, client, token, `${HOSTS.accounts}/accounts`,
    "accounts", 20);
  if (!acc.ok) return acc;
  const found: Found[] = [];
  for (const a of acc.rows) {
    const account = idOf(a.name, "accounts");
    if (!account) continue;
    const ls = await pages(ctx, client, token, `${HOSTS.info}/accounts/`
      + `${account}/locations?readMask=name,title`, "locations", 100);
    if (!ls.ok) return ls;
    for (const l of ls.rows) {
      const location = idOf(l.name, "locations");
      if (location) found.push({ account, location,
        title: String(l.title ?? "").slice(0, 120) });
    }
  }
  return marketingOk({ found });
}

export type Want = { accountId?: string; locationId?: string;
  expectedTitle?: string };

/** The one location to link, or why none can be chosen. */
export function choose(all: Found[], w: Want): Ans<{ pick: Found }> {
  const bad = (m: string) => Promise.resolve(
    marketingRefuse("invalid-input", m));
  if ((w.accountId && !isId(w.accountId))
    || (w.locationId && !isId(w.locationId))) return bad("account or "
    + "location id");
  const t = w.expectedTitle?.toLowerCase();
  const from = all.filter((f) => (!w.accountId || f.account === w.accountId)
    && (!w.locationId || f.location === w.locationId)
    && (!t || f.title.toLowerCase() === t));
  if (from.length === 1) return Promise.resolve(
    marketingOk({ pick: from[0]! }));
  const names = (from.length ? from : all).slice(0, 10).map((f) =>
    `${f.account}/${f.location} ${f.title}`).join("; ");
  return bad(from.length ? `${from.length} locations match; say the `
    + `accountId and locationId (${names})` : all.length
    ? `no location matches what was entered (${names})`
    : "this grant reaches no location");
}
