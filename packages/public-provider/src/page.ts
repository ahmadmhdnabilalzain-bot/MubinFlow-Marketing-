// A feed read page by page, under the stop rules in the skill's
// bulk-and-pagination.md: stop when the cursor ends, when the oldest
// item is older than `since`, at the page ceiling or the run's time.
// Only the first two make the read complete.
import { ENDPOINTS, type Served } from "./endpoints";
import { listOf, nextOf, postTime } from "./map";
import type { Caller, PublicRefusal } from "./run";

type Item = Record<string, any>;
export type Feed = { ok: true; items: Item[]; complete: boolean;
  micros: number };
export type FeedFail = PublicRefusal & { micros: number };

const idOf = (i: Item) => String(i?.aweme_id ?? i?.code ?? i?.id
  ?? i?.post_id ?? i?.rest_id ?? "");
/** LinkedIn serves at most seven pages; it gives no cursor. */
const LINKEDIN_PAGES = 7;

function params(p: Served, h: string, url: string, cursor?: string):
Record<string, string> {
  if (p === "facebook") return { url, ...(cursor ? { cursor } : {}) };
  if (p === "linkedin") return { url, page: cursor ?? "1" };
  if (p === "x") return { handle: h };
  if (p === "youtube") return { handle: h, sort: "latest",
    ...(cursor ? { continuationToken: cursor } : {}) };
  const c = p === "tiktok" ? "max_cursor" : "next_max_id";
  return { handle: h, ...(cursor ? { [c]: cursor } : {}) };
}

export async function readFeed(call: Caller, p: Served, h: string,
  url: string, since: number, pages: number, deadline: number):
Promise<Feed | FeedFail> {
  const ep = ENDPOINTS[p].posts!;
  const seen = new Set<string>();
  const items: Item[] = [];
  let micros = 0, cursor: string | undefined, done = false, bad = 0;
  for (let n = 0; n < pages && !done; n++) {
    if (Date.now() > deadline) break;
    const r = await call(ep, params(p, h, url, cursor));
    micros += r.micros;
    if (!r.ok) {
      if (items.length === 0 || ++bad > 1) return { ...r, micros };
      break; // one failed page after good ones: keep what was read
    }
    const fresh = listOf(p, r.body).filter((i) => !seen.has(idOf(i)));
    fresh.forEach((i) => seen.add(idOf(i)));
    items.push(...fresh);
    cursor = p !== "linkedin" ? nextOf(p, r.body)
      : fresh.length > 0 && n + 1 < LINKEDIN_PAGES ? String(n + 2)
        : undefined;
    const last = fresh[fresh.length - 1];
    const t = last ? Date.parse(postTime(p, last) ?? "") : NaN;
    // Rule 1 (no cursor) or rule 2 (reached the since date); a page of
    // only repeats stops the read without calling it complete.
    if (!cursor || t < since) return { ok: true, items, micros,
      complete: true };
    done = fresh.length === 0;
  }
  return { ok: true, items, micros, complete: false };
}
