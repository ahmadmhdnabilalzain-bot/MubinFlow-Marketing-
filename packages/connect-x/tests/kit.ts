// Shared by the tests: a made-up client, an in-memory host, tokens
// made at run time (never real ones), a file store of made-up bytes
// and a scripted stand-in for X's API. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createXConnector } from "../src";
import type { Http, HttpRequest, HttpResponse, XOptions } from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-07T09:00:00.000Z";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
/** A scripted X: the first handler that answers wins. */
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return json(404, { title: "Not Found", detail: "no route" });
  };
  return { http, seen };
}
/** A handler for one method and path (the part after the host). */
export const at = (method: string, path: string | RegExp,
  f: (u: URL, r: HttpRequest) => HttpResponse | undefined): Handler =>
  (r, u) => {
    const p = u.pathname.replace(/^\//, "");
    return r.method === method
      && (typeof path === "string" ? p === path : path.test(p))
      ? f(u, r) : undefined;
  };
export const text = (r: HttpRequest) => new TextDecoder()
  .decode(r.body ?? new Uint8Array());
export const body = (r: HttpRequest) => JSON.parse(text(r));

export const ME = { id: "4242", username: "demobakery", name: "Demo" };
export const healthy = (): Handler[] => [at("GET", "2/users/me", () =>
  json(200, { data: { ...ME, public_metrics: { followers_count: 120,
    following_count: 30, post_count: 77, listed_count: 2 } } }))];

export const BYTES = new Uint8Array([1, 2, 3, 4, 5, 6]);
export const store = (m: Record<string, Uint8Array> = {}) => ({
  read: async (_c: string, ref: string) => m[ref]
    ? { ok: true as const, bytes: m[ref]! }
    : { ok: false as const, code: "not-found" as const, message: "no" },
});
export const passing: NonNullable<XOptions["check"]> = async () =>
  ({ ok: true });

type Host = ReturnType<typeof marketingMemoryHost>;
export function rig(handlers: Handler[] = healthy(),
  extra: (h: Host) => Partial<XOptions> = () => ({})) {
  const host = marketingMemoryHost({ start: START });
  const s = scripted(...handlers);
  const token = "USER-" + randomUUID();
  const x = createXConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http: s.http, sleep: async () => {},
    ...extra(host) });
  return { host, token, seen: s.seen, ...x };
}
export type Rig = ReturnType<typeof rig>;

export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];
export const link = async (r: Rig, extra: object = {}): Promise<any> =>
  r.connector.link(r.host.capabilities.link, CLIENT, { platform: "x",
    wayIn: "operator-app", credential: r.token, accountLabelData: "Bakery",
    consents, ...extra });

export const mkPost = (kind: string, media: string[],
  words: string | undefined, other: Record<string, string | number
  | boolean> = {}, fields: object = {}) => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
  platform: "x", kind, builtFrom: [{ artifact: "client-brief",
    version: 1 }], media, ...(words ? { words } : {}),
  dueAt: "2026-12-07T09:00:00.000Z", state: "ready",
  platformFields: { ...fields, ...(Object.keys(other).length
    ? { other } : {}) } });

/** A scripted X that takes writes and counts what it was given. */
export function writer(o: { status?: string[] } = {}) {
  const n = { posts: [] as any[], uploads: 0, init: 0, append: 0,
    finalize: 0, alt: [] as any[], looks: 0 };
  const handlers: Handler[] = [...healthy(),
    at("POST", "2/media/upload", () => {
      n.uploads += 1;
      return json(200, { data: { id: String(900 + n.uploads) } });
    }),
    at("POST", "2/media/upload/initialize", () => {
      n.init += 1;
      return json(200, { data: { id: "9100" } });
    }),
    at("POST", /^2\/media\/upload\/\d+\/append$/, () => {
      n.append += 1;
      return json(200, { data: { expires_at: 1 } });
    }),
    at("POST", /^2\/media\/upload\/\d+\/finalize$/, () => {
      n.finalize += 1;
      return json(200, { data: { id: "9100", processing_info: {
        state: "pending", check_after_secs: 1 } } });
    }),
    at("GET", "2/media/upload", (u) => {
      const s = o.status ?? ["succeeded"];
      return json(200, { data: { id: u.searchParams.get("media_id"),
        processing_info: { state: s[Math.min(n.looks++, s.length - 1)] } } });
    }),
    at("POST", "2/media/metadata", (_u, r) => {
      n.alt.push(body(r));
      return json(200, { data: { id: "x" } });
    }),
    at("POST", "2/tweets", (_u, r) => {
      n.posts.push(body(r));
      return json(201, { data: { id: String(5000 + n.posts.length),
        text: "t" } });
    })];
  return { n, handlers };
}
