// Klaviyo, read 2026-12-10 at developers.klaviyo.com (Get Lists: `GET
// /api/lists`, 10 a page, scope `lists:read`, 75/s burst and 750/m
// steady; Get Flows: `GET /api/flows`, 50 a page, 3/s and 60/m; header
// `revision: 2026-10-15`, `Authorization: Klaviyo-API-Key`, the next
// page in `links.next`). Read only: this connector writes nothing to
// Klaviyo.
import { marketingOk } from "@payroll/marketing/marketing";
import { call, tidy, type Ans, type Json } from "./call";
import type { CrmCtx } from "./ctx";
import type { Page } from "./page";

const HOST = "https://a.klaviyo.com";
export const KLAVIYO_REVISION = "2026-10-15";
const str = (v: unknown) => v === null || v === undefined ? undefined
  : tidy(v);

/** The cursor in a next link, only if the link is Klaviyo's own and
 * under the path asked for. */
export function nextCursor(link: unknown, under: string):
  string | undefined {
  if (typeof link !== "string") return undefined;
  try {
    const u = new URL(link);
    if (u.origin !== HOST || !u.pathname.startsWith(under)
      || u.username || u.password) return undefined;
    return u.searchParams.get("page[cursor]") ?? undefined;
  } catch { return undefined; }
}

function get(ctx: CrmCtx, client: string, key: string, path: string,
  q: Record<string, string>, cursor: string | undefined) {
  const s = new URLSearchParams(q);
  if (cursor) s.set("page[cursor]", cursor);
  return call(ctx, client, "klaviyo", `Klaviyo-API-Key ${key}`,
    { method: "GET", url: `${HOST}${path}?${s}`,
      headers: { revision: KLAVIYO_REVISION,
        accept: "application/vnd.api+json" } });
}

export async function listsPage(ctx: CrmCtx, client: string, key: string,
  cursor: string | undefined): Ans<Page<object>> {
  const a = await get(ctx, client, key, "/api/lists", { "page[size]": "10",
    "fields[list]": "name,created,updated,opt_in_process" }, cursor);
  if (!a.ok) return a;
  return marketingOk({ next: nextCursor(a.json.links?.next, "/api/lists"),
    items: ((a.json.data ?? []) as Json[]).map((d) => ({
      id: String(d.id), name: str(d.attributes?.name),
      optIn: str(d.attributes?.opt_in_process),
      createdAt: str(d.attributes?.created),
      updatedAt: str(d.attributes?.updated) })) });
}

export async function flowsPage(ctx: CrmCtx, client: string, key: string,
  cursor: string | undefined): Ans<Page<object>> {
  const a = await get(ctx, client, key, "/api/flows", { "page[size]": "50",
    "fields[flow]": "name,status,archived,trigger_type,created,updated" },
  cursor);
  if (!a.ok) return a;
  return marketingOk({ next: nextCursor(a.json.links?.next, "/api/flows"),
    items: ((a.json.data ?? []) as Json[]).map((d) => ({
      id: String(d.id), name: str(d.attributes?.name),
      status: str(d.attributes?.status),
      archived: d.attributes?.archived === true,
      triggerType: str(d.attributes?.trigger_type),
      createdAt: str(d.attributes?.created),
      updatedAt: str(d.attributes?.updated) })) });
}
