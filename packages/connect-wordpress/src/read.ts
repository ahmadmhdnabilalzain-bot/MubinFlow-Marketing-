// Reads: pages, posts, one record, media, menus, the SEO fields and a
// free check of what the site offers. One page a call; `next` is the
// page number to ask for next. Nothing here writes.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { wp, type Ans, type Json } from "./call";
import type { Ctx } from "./ctx";
import { routeOf, type Target } from "./fields";
import { seoOf } from "./seo";
import { entry, media, menuItem } from "./shape";

type In = Json | null | undefined;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const TEXT = /^[^\u0000-\u001f\u007f]{1,100}$/u;

function paging(input: In) {
  const per = input?.perPage ?? 20, page = input?.page ?? 1;
  if (!Number.isInteger(per) || per < 1 || per > 50) {
    return bad("perPage: a whole number from 1 to 50");
  }
  if (!Number.isInteger(page) || page < 1 || page > 10_000) {
    return bad("page: a whole number from 1");
  }
  const s = input?.search;
  if (s !== undefined && (typeof s !== "string" || !TEXT.test(s))) {
    return bad("search: text, 1 to 100 characters");
  }
  return { ok: true as const, per, page,
    search: typeof s === "string" ? s : undefined };
}

async function list(ctx: Ctx, client: string, route: string,
  input: In, shape: (r: Json) => object, extra: Json = {}) {
  const p = paging(input);
  if (!("per" in p)) return p;
  const r = await wp(ctx, client, { method: "GET", route, query: {
    context: "edit", per_page: p.per, page: p.page,
    ...(p.search ? { search: p.search } : {}), ...extra } });
  if (!r.ok) return r;
  if (!Array.isArray(r.data)) return marketingRefuse("platform-error",
    "the site's answer was not a list");
  const total = Number(r.headers["x-wp-totalpages"] ?? 1);
  return marketingOk({ items: r.data.map(shape),
    next: p.page < total ? p.page + 1 : null });
}

const withBody = (i: In) => i?.content === true;
export const pages = (c: Ctx, cl: string, i?: In) => list(c, cl,
  "/wp/v2/pages", i, (r) => entry(r, withBody(i)));
export const posts = (c: Ctx, cl: string, i?: In) => list(c, cl,
  "/wp/v2/posts", i, (r) => entry(r, withBody(i)));
export const mediaList = (c: Ctx, cl: string, i?: In) => list(c, cl,
  "/wp/v2/media", i, media);

export function checkTarget(t: In): Target | ReturnType<typeof bad> {
  if (!t || !["page", "post", "media"].includes(t.type)
    || !Number.isInteger(t.id) || t.id < 1) {
    return bad("target: { type: page, post or media; id: a whole number }");
  }
  return { type: t.type, id: t.id };
}

/** One record as the site holds it (raw text, meta). */
export async function record(ctx: Ctx, client: string, t: Target) {
  return wp(ctx, client, { method: "GET", route: routeOf(t),
    query: { context: "edit" } });
}

export async function one(ctx: Ctx, client: string, input: In):
Ans<object> {
  const t = checkTarget(input);
  if (!("type" in t)) return t;
  const r = await record(ctx, client, t);
  if (!r.ok) return r;
  return marketingOk({ item: t.type === "media" ? media(r.data)
    : entry(r.data, input?.content === true) });
}

export async function seo(ctx: Ctx, client: string, input: In):
Ans<object> {
  const t = checkTarget(input);
  if (!("type" in t) || t.type === "media") return bad(
    "target: { type: page or post; id }");
  const r = await record(ctx, client, t);
  return r.ok ? marketingOk({ seo: seoOf(r.data) }) : r;
}

/** Every row of a list, page by page; past `MOST` pages it refuses
 * rather than answer with a part. */
const MOST = 100;
async function every(ctx: Ctx, client: string, route: string,
  query: Record<string, number>): Ans<{ rows: Json[] }> {
  const rows: Json[] = [];
  for (let page = 1; page <= MOST; page++) {
    const r = await wp(ctx, client, { method: "GET", route,
      query: { context: "edit", per_page: 100, page, ...query } });
    if (!r.ok) return r;
    if (!Array.isArray(r.data)) return marketingRefuse("platform-error",
      "the site's answer was not a list");
    rows.push(...r.data);
    if (!(page < Number(r.headers["x-wp-totalpages"] ?? 1))) {
      return marketingOk({ rows });
    }
  }
  return marketingRefuse("platform-error", `the site's list is over ${MOST} `
    + "pages long, so it was not read");
}

export async function menus(ctx: Ctx, client: string): Ans<object> {
  const m = await every(ctx, client, "/wp/v2/menus", {});
  if (!m.ok) return m;
  const out = [];
  for (const x of m.rows) {
    const it = await every(ctx, client, "/wp/v2/menu-items",
      { menus: Number(x.id) });
    if (!it.ok) return it;
    out.push({ id: Number(x.id), name: String(x.name ?? "").slice(0, 100),
      items: it.rows.map(menuItem) });
  }
  return marketingOk({ menus: out });
}

/** Free first: who are we, and what does the site offer? */
export async function siteCheck(ctx: Ctx, client: string): Ans<object> {
  const root = await wp(ctx, client, { method: "GET", route: "/" });
  if (!root.ok) return root;
  const me = await wp(ctx, client, { method: "GET",
    route: "/wp/v2/users/me", query: { context: "edit" } });
  if (!me.ok) return me;
  const ns: string[] = Array.isArray(root.data?.namespaces)
    ? root.data.namespaces : [];
  const caps: Json = me.data?.capabilities ?? {};
  return marketingOk({ name: String(root.data?.name ?? "").slice(0, 100),
    user: String(me.data?.slug ?? "").slice(0, 60),
    canEdit: caps.edit_pages === true && caps.edit_posts === true,
    yoast: ns.includes("yoast/v1"), rankMath: ns.includes("rankmath/v1"),
    redirects: ns.includes("redirection/v1") });
}
