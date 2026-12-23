// Switching things on and off. Page: Ad Campaign Group, Ad Set and
// Ad references, "Updating": `status` is ACTIVE or PAUSED (read
// 2026-12-07). The campaign's ad sets and ads are the edges
// `/{campaign}/adsets` and `/{campaign}/ads`.
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import { graph, isCursor, isId, send, type Ans } from "./graph";
import { sendOnce, type Steps } from "./ledger";
import type { Opened } from "./ads-account";

/** Sets the status of one object, once for each step name. */
export async function setStatus(ctx: MetaCtx, client: string, o: Opened,
  st: Steps, id: string, status: "ACTIVE" | "PAUSED"): Ans<object> {
  const step = `${status}:${id}`;
  // A pause already sent is sent again: it may be on once more.
  if (status === "ACTIVE" && st.get(step)) return marketingOk();
  const go = () => send(ctx, { client, platform: "meta-ads" }, o.token,
    { method: "POST", path: id, form: { status } });
  // Switching on can spend, so a lost answer is never sent again;
  // pausing is safe to repeat.
  const r = await (status === "ACTIVE" ? sendOnce(st, `on:${id}`, go)
    : go());
  if (!r.ok) return r;
  if (r.json.success !== true) return marketingRefuse("platform-error",
    "Meta did not confirm the change");
  await st.set(step, "done");
  return marketingOk();
}

/** The ids on an edge, page by page (at most 10 pages of 100). */
export async function listIds(ctx: MetaCtx, client: string, o: Opened,
  path: string, query: Record<string, string> = {}):
  Ans<{ ids: { id: string; name?: string }[] }> {
  const ids: { id: string; name?: string }[] = [];
  let after: string | undefined;
  for (let n = 0; n < 10; n++) {
    const r = await graph(ctx, { client, platform: "meta-ads" }, o.token,
      path, { fields: "id,name", limit: 100, ...query,
        ...(after ? { after } : {}) });
    if (!r.ok) return r;
    for (const x of (Array.isArray(r.json.data) ? r.json.data : [])) {
      if (isId(x?.id)) ids.push({ id: x.id, ...(typeof x.name === "string"
        ? { name: x.name } : {}) });
    }
    const next = r.json.paging?.cursors?.after;
    if (!r.json.paging?.next || !isCursor(next)) return marketingOk({ ids });
    after = next;
  }
  return marketingRefuse("platform-error", "more than 1000 objects");
}
