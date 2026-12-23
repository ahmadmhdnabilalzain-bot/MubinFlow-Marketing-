// Redirects, through the Redirection plugin's own REST namespace
// (`redirection/v1`) and only where the site lists it. WordPress core
// has no redirect endpoint; a site without the plugin is told so and
// nothing is guessed. The routes follow the plugin's published REST
// API as we know it and are not yet run against a live site (see the
// README): the re-read after each write is what would show a miss.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { wp, type Code, type Json } from "./call";
import type { Made } from "./changes";
import type { Ctx } from "./ctx";

const CODES = [301, 302, 307, 308];
const PATH = /^\/[^\s\u0000-\u001f]{0,300}$/u;
const base = "/redirection/v1";

export type Found = { id: number; to: string; code: number };

export async function hasPlugin(ctx: Ctx, client: string) {
  const r = await wp(ctx, client, { method: "GET", route: "/" });
  return r.ok ? marketingOk({ has: Array.isArray(r.data?.namespaces)
    && r.data.namespaces.includes("redirection/v1") }) : r;
}

/** The redirect that starts at `from`, if the plugin holds one. */
export async function find(ctx: Ctx, client: string, from: string) {
  const r = await wp(ctx, client, { method: "GET",
    route: `${base}/redirect`, query: { "filterBy[url]": from,
      per_page: 25 } });
  if (!r.ok) return r;
  const items: Json[] = Array.isArray(r.data?.items) ? r.data.items : [];
  const hit = items.find((i) => i.url === from);
  return { ok: true as const, found: hit ? { id: Number(hit.id),
    to: String(hit.action_data?.url ?? ""),
    code: Number(hit.action_code) } as Found : null };
}

export const create = (ctx: Ctx, client: string, a: Json) => wp(ctx,
  client, { method: "POST", route: `${base}/redirect`, body: {
    url: a.from, match_type: "url", action_type: "url",
    action_code: a.code, action_data: { url: a.to }, group_id: 1,
    status: "enabled", regex: false, title: "" } });

export const remove = (ctx: Ctx, client: string, id: number) => wp(ctx,
  client, { method: "POST", route: `${base}/bulk/redirect/delete`,
    body: { items: [id] } });

const bad = (n: number, m: string) => marketingRefuse("invalid-input",
  `change ${n + 1}: ${m}`);
const at = (n: number, r: { code: Code; message: string }) =>
  marketingRefuse(r.code, `change ${n + 1}: ${r.message}`);

/** The change a redirect request makes: nothing now, a redirect then. */
export async function redirectBefore(ctx: Ctx, client: string, q: Json,
  n: number): Promise<Made> {
  const code = q.code ?? 301;
  if (typeof q.from !== "string" || !PATH.test(q.from)
    || typeof q.to !== "string" || !(PATH.test(q.to)
      || /^https:\/\/[^\s]{1,300}$/.test(q.to))
    || !CODES.includes(code) || q.from === q.to) return { err: bad(n,
    "redirect: from as a path (/old), to as a path or https address, "
    + "code 301, 302, 307 or 308") };
  const p = await hasPlugin(ctx, client);
  if (!p.ok) return { err: at(n, p) };
  if (!p.has) return { err: marketingRefuse(
    "no-plugin", `change ${n + 1}: the site does not list the Redirection`
    + " plugin's REST namespace, so no redirect can be set") };
  const f = await find(ctx, client, q.from);
  if (!f.ok) return { err: at(n, f) };
  if (f.found) return { err: marketingRefuse("changed-since",
    `change ${n + 1}: a redirect from ${q.from} already exists`) };
  return { change: { kind: "redirect", target: { type: "redirect",
    id: 0 }, field: "redirect", before: null,
  after: { from: q.from, to: q.to, code },
  diff: `+ ${code} ${q.from} -> ${q.to}` },
  seen: [`redirect:${q.from}`, q.to] };
}
