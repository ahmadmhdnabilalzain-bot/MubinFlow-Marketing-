// Shared by the tests: a made-up client, an in-memory host, a token
// made at run time (never a real one), and a scripted stand-in for
// Meta's Graph API. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createMetaConnector } from "../src";
import type {
  Http, HttpRequest, HttpResponse, MetaOptions,
} from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-06T09:00:00.000Z";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
/** A scripted Meta: the first handler that answers wins. */
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return json(404, { error: { code: 100, message: "no route" } });
  };
  return { http, seen };
}
/** A handler for one path (after the version). */
export const on = (path: string | RegExp,
  f: (u: URL, r: HttpRequest) => HttpResponse | undefined): Handler =>
  (r, u) => {
    const p = u.pathname.replace(/^\/v[\d.]+\//, "");
    return (typeof path === "string" ? p === path : path.test(p))
      ? f(u, r) : undefined;
  };

export const PAGES = { data: [{ id: "1001", name: "Demo Bakery",
  access_token: "PAGE-" + randomUUID(),
  instagram_business_account: { id: "2001", username: "demobakery" } }] };
export const perms = (...names: string[]) => ({ data: names.map((n) =>
  ({ permission: n, status: "granted" })) });
export const ALL = ["instagram_basic", "instagram_manage_insights",
  "pages_read_engagement", "pages_show_list", "read_insights"];
/** The routes of a healthy link. */
export const healthy = (granted = ALL): Handler[] => [
  on("me/permissions", () => json(200, perms(...granted))),
  on("me/accounts", () => json(200, PAGES)),
];

type Host = ReturnType<typeof marketingMemoryHost>;
/** A whole in-memory rig. */
export function rig(handlers: Handler[] = healthy(),
  start = START, extra: (h: Host) => Partial<MetaOptions> = () => ({})) {
  const host = marketingMemoryHost({ start });
  const s = scripted(...handlers);
  const token = "USER-" + randomUUID();
  const m = createMetaConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http: s.http, ...extra(host) });
  return { host, token, seen: s.seen, ...m };
}
export type Rig = ReturnType<typeof rig>;

export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];
/** Links a platform for the client with the rig's token. */
export async function link(r: Rig, platform = "instagram",
  extra: object = {}): Promise<any> {
  return r.connector.link(r.host.capabilities.link, CLIENT, {
    platform: platform as "instagram", wayIn: "operator-app",
    credential: r.token, accountLabelData: "Bakery", consents,
    ...extra });
}
