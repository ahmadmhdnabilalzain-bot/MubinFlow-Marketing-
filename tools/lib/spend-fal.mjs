// Read-only fal reconciliation. fal's Platform API has an account
// usage endpoint, GET https://api.fal.ai/v1/models/usage, which needs
// a key with billing:usage:read and is a different host from the
// queue's. It returns per-day, per-endpoint totals (not per call), so
// each charge is matched to the spend lines of the same day and model.
import { readSpend } from "./spend.mjs";
import { gatedFetch } from "./usage.mjs";

export const FAL_USAGE = "https://api.fal.ai/v1/models/usage";

/** Every page of the usage endpoint as [{bucket, results}]. */
export async function fetchUsage(from, f = gatedFetch) {
  const out = [];
  let cursor = null;
  const seen = new Set();
  do {
    const q = new URLSearchParams({ timeframe: "day",
      ...(from ? { start: `${from}T00:00:00Z` } : {}),
      ...(cursor ? { cursor } : {}) });
    const res = await f(`${FAL_USAGE}?${q}`);
    const body = await res.json().catch(() => ({}));
    if (res.status !== 200) {
      throw new Error(`fal usage: HTTP ${res.status} `
        + `${body?.error?.message ?? ""} (api.fal.ai needs a key with `
        + "billing:usage:read; the proxy adds a key only for the "
        + "queue host)");
    }
    out.push(...(body.time_series ?? []));
    cursor = body.has_more ? body.next_cursor : null;
    // part of the usage is never shown as the whole of it
    if (cursor && seen.has(cursor)) {
      throw new Error('fal usage: the same cursor twice; no sum is given');
    }
    seen.add(cursor);
  } while (cursor);
  return out;
}

/** fal's buckets are UTC days, so a charge is matched on its own. */
const falDay = (at) => Number.isNaN(Date.parse(at)) ? "unknown"
  : new Date(at).toISOString().slice(0, 10);

/** Lines: each fal charge beside the spend we hold for its day and
 * endpoint, with a flag when we hold none. */
export function compare(series, rows) {
  const ours = {};
  for (const r of rows.filter((x) => x.provider === "fal"
    && typeof x.costUsd === "number")) {
    const k = `${falDay(r.at)} ${r.model}`;
    ours[k] = (ours[k] ?? 0) + r.costUsd;
  }
  const out = [];
  for (const b of series) {
    for (const it of b.results ?? []) {
      const k = `${String(b.bucket).slice(0, 10)} ${it.endpoint_id}`;
      const mine = ours[k] ?? 0;
      const flag = mine === 0 ? "NO SPEND LINE"
        : Math.abs(mine - it.cost_total) > 0.005 ? "DIFFERS" : "ok";
      out.push(`${k}  fal USD ${Number(it.cost_total).toFixed(4)}  `
        + `ours USD ${mine.toFixed(4)}  ${flag}`);
    }
  }
  return out.join("\n") || "fal reports no usage in the range";
}

export async function reconcileFal({ from }, f = gatedFetch) {
  return compare(await fetchUsage(from, f), readSpend());
}
