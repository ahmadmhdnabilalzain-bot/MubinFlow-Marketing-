// Shared by the tests: a made-up client, an in-memory host, tokens
// made at run time (never real ones), a file store of made-up bytes
// and a scripted stand-in for Pinterest's API. No live call is made.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createPinterestConnector } from "../src";
import type { Http, HttpRequest, HttpResponse, PinOptions } from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-10T09:00:00.000Z";
export const BUCKET = "pinterest-media-upload.s3-accelerate.amazonaws.com";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });
export const empty = (status: number): HttpResponse => ({ status,
  headers: {}, body: new Uint8Array() });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
/** A scripted Pinterest: the first handler that answers wins. */
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return json(404, { code: 404, message: "no route" });
  };
  return { http, seen };
}
/** A handler for one method and path (the part after /v5/). */
export const at = (method: string, path: string | RegExp,
  f: (u: URL, r: HttpRequest) => HttpResponse | undefined): Handler =>
  (r, u) => {
    const p = u.pathname.replace(/^\/v5\//, "");
    return u.hostname === "api.pinterest.com" && r.method === method
      && (typeof path === "string" ? p === path : path.test(p))
      ? f(u, r) : undefined;
  };
export const text = (r: HttpRequest) => new TextDecoder()
  .decode(r.body ?? new Uint8Array());
export const body = (r: HttpRequest) => JSON.parse(text(r));

export const ME = { id: "7777", username: "demobakery",
  account_type: "BUSINESS" };
export const healthy = (): Handler[] => [at("GET", "user_account", () =>
  json(200, ME))];

export const BYTES = new Uint8Array([1, 2, 3, 4, 5, 6]);
export const store = (m: Record<string, Uint8Array> = {}) => ({
  read: async (_c: string, ref: string) => m[ref]
    ? { ok: true as const, bytes: m[ref]! }
    : { ok: false as const, code: "not-found" as const, message: "no" },
});
export const passing: NonNullable<PinOptions["check"]> = async () =>
  ({ ok: true });

type Host = ReturnType<typeof marketingMemoryHost>;
export function rig(handlers: Handler[] = healthy(),
  extra: (h: Host) => Partial<PinOptions> = () => ({})) {
  const host = marketingMemoryHost({ start: START });
  const s = scripted(...handlers);
  const token = "USER-" + randomUUID();
  const p = createPinterestConnector({ secrets: host.ports.secrets,
    adapter: host.capabilities.adapter, clock: host.ports.clock,
    http: s.http, sleep: async () => {}, ...extra(host) });
  return { host, token, seen: s.seen, connector: p };
}
export type Rig = ReturnType<typeof rig>;

export const consents = [{ wording: "Allow publishing my Pins.",
  givenAt: START }];
export const link = async (r: Rig, extra: object = {}): Promise<any> =>
  r.connector.link(r.host.capabilities.link, CLIENT, { platform:
    "pinterest", wayIn: "operator-app", credential: r.token,
  accountLabelData: "Bakery", consents, ...extra });

export const mkPost = (kind: string, media: string[],
  words: string | undefined, other: Record<string, string | number
  | boolean> = {}, fields: object = {}, extra: object = {}) => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
  platform: "pinterest", kind, builtFrom: [{ artifact: "client-brief",
    version: 1 }], media, ...(words ? { words } : {}),
  dueAt: START, state: "ready", ...extra,
  platformFields: { ...fields, ...(Object.keys(other).length
    ? { other } : {}) } });

/** A scripted Pinterest that takes writes and counts what it was given. */
export function writer(o: { status?: string[]; bucket?: string } = {}) {
  const n = { pins: [] as any[], registered: 0, sent: 0, looks: 0,
    sentAuth: [] as (string | undefined)[], deleted: [] as string[],
    boards: [] as any[] };
  const handlers: Handler[] = [...healthy(),
    at("POST", "media", () => {
      n.registered += 1;
      return json(201, { media_id: "800", media_type: "video",
        upload_url: `https://${o.bucket ?? BUCKET}/`,
        upload_parameters: { key: "uploads/1", policy: "pol",
          "x-amz-signature": "sig" } });
    }),
    (r, u) => {
      if (u.hostname !== (o.bucket ?? BUCKET) || r.method !== "POST") {
        return undefined;
      }
      n.sent += 1; n.sentAuth.push(r.headers.authorization);
      return empty(204);
    },
    at("GET", "media/800", () => {
      const s = o.status ?? ["succeeded"];
      return json(200, { media_id: "800", media_type: "video",
        status: s[Math.min(n.looks++, s.length - 1)] });
    }),
    at("POST", "pins", (_u, r) => {
      n.pins.push(body(r));
      return json(201, { id: String(5000 + n.pins.length) });
    }),
    at("DELETE", /^pins\/\d+$/, (u) => {
      n.deleted.push(u.pathname); return empty(204);
    }),
    at("POST", "boards", (_u, r) => {
      n.boards.push(body(r));
      return json(201, { id: String(300 + n.boards.length),
        name: body(r).name });
    })];
  return { n, handlers };
}
