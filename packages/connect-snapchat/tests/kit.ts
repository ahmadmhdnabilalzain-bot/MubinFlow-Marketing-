// Shared by the tests: a made-up client, an in-memory host, tokens
// made at run time (never real ones), and a scripted stand-in for
// Snapchat. Nothing here makes a live call.
import { createDecipheriv, randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createSnapchatConnector } from "../src";
import type { Http, HttpRequest, HttpResponse, SnapchatOptions }
  from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-07T09:00:00.000Z";
export const PROFILE = randomUUID();
export const MEDIA = randomUUID();
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
/** A scripted Snapchat: the first handler that answers wins. */
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return json(404, { error_code: "NO_ROUTE", display_message: "none" });
  };
  return { http, seen };
}
export const text = (r: HttpRequest) => r.body
  ? new TextDecoder().decode(r.body) : "";
/** A handler for one method and path. */
export const at = (method: string, path: string | RegExp,
  f: (u: URL, r: HttpRequest) => HttpResponse | undefined): Handler =>
  (r, u) => r.method === method && (typeof path === "string"
    ? u.pathname === path : path.test(u.pathname)) ? f(u, r) : undefined;

export const me = at("GET", "/v1/public_profiles/my_profile", () =>
  json(200, { request_status: "SUCCESS", public_profile: { id: PROFILE,
    display_name: "Demo Bakery", snap_user_name: "demobakery" } }));
export const FILE = "demo-bakery/film.mp4";
export const BYTES = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
/** A Files stand-in: reads from a map. */
export const files = (m: Map<string, Uint8Array>) => ({
  read: async (_c: string, ref: string) => m.has(ref)
    ? { ok: true as const, bytes: m.get(ref)! }
    : { ok: false as const, code: "not-found" as const, message: "no" },
});
export const passes = async () => ({ ok: true as const });
export const fails = async () => ({ ok: false as const,
  differences: ["too short: 3 s, at least 5 s"] });

type Host = ReturnType<typeof marketingMemoryHost>;
/** A whole in-memory rig. */
export function rig(handlers: Handler[] = [me], extra: (h: Host) =>
  Partial<SnapchatOptions> = () => ({})) {
  const host = marketingMemoryHost({ start: START });
  const s = scripted(...handlers);
  const token = "ACCESS-" + randomUUID();
  const refresh = "REFRESH-" + randomUUID();
  const m = createSnapchatConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http: s.http,
    files: files(new Map([[FILE, BYTES], ["demo-bakery/pic.jpg", BYTES]])),
    check: passes, ...extra(host) });
  return { host, token, refresh, seen: s.seen, ...m };
}
export type Rig = ReturnType<typeof rig>;

export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];
/** Links the client with the rig's tokens. */
export async function link(r: Rig, extra: object = {}): Promise<any> {
  return r.connector.link(r.host.capabilities.link, CLIENT, {
    platform: "snapchat", wayIn: "operator-app", credential: r.token,
    accountLabelData: "Bakery", consents, ...extra } as never);
}

/** Decrypts what was uploaded, from the key and iv the container call
 * sent, to show the file was encrypted as the page asks. */
export function decrypt(data: Uint8Array, key: string, iv: string) {
  const d = createDecipheriv("aes-256-cbc", Buffer.from(key, "base64"),
    Buffer.from(iv, "base64"));
  return new Uint8Array(Buffer.concat([d.update(data), d.final()]));
}

export const post = (kind: string, media: string[], words?: string,
  other: Record<string, string | number | boolean> = {},
  dueAt = "2026-12-07T09:00:00.000Z") => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
  platform: "snapchat", kind, builtFrom: [{ artifact: "client-brief",
    version: 1 }], media, ...(words ? { words } : {}), dueAt,
  state: "ready", platformFields: Object.keys(other).length
    ? { other } : {} });

export const upPath = (m = MEDIA) =>
  `/us/v1/public_profiles/${PROFILE}/media/${m}/multipart-upload`;
/** A Snapchat that takes media and posts, counting each. */
export function takes(o: { spotlightId?: string } = {}) {
  const seen = { created: [] as any[], parts: 0, finalised: 0,
    posts: [] as { path: string; body: any }[], deletes: [] as string[],
    uploaded: [] as Uint8Array[] };
  const handlers: Handler[] = [me,
    at("POST", `/v1/public_profiles/${PROFILE}/media`, (_u, r) => {
      seen.created.push(JSON.parse(text(r)));
      return json(200, { request_status: "SUCCESS", media_id: MEDIA,
        add_path: upPath(), finalize_path: upPath() });
    }),
    at("POST", upPath(), (_u, r) => {
      const t = text(r);
      if (t.includes('name="action"\r\n\r\nFINALIZE')) seen.finalised++;
      else { seen.parts++; seen.uploaded.push(r.body!); }
      return json(200, { request_status: "SUCCESS" });
    }),
    at("POST", /\/(spotlights|stories|saved_stories)$/, (u, r) => {
      seen.posts.push({ path: u.pathname.split("/").pop()!,
        body: JSON.parse(text(r)) });
      return json(200, u.pathname.endsWith("spotlights") ? {
        request_status: "SUCCESS", spotlight_id: o.spotlightId
          ?? "W7_EDlXWTBiXAEEniNoMPwAAYaWd5d21yeG92" }
        : u.pathname.endsWith("saved_stories") ? { request_status:
          "SUCCESS", saved_stories: [{ sub_request_status: "SUCCESS",
            saved_story: { id: randomUUID() } }] }
          : { request_status: "SUCCESS" });
    }),
    at("DELETE", /\/(spotlights|saved_stories)\//, (u) => {
      seen.deletes.push(u.pathname);
      return json(200, { request_status: "SUCCESS" });
    })];
  return { seen, handlers };
}

/** The file part of a multipart body (what was uploaded). */
export function filePart(body: Uint8Array): Uint8Array {
  const b = Buffer.from(body);
  const head = b.indexOf("filename=");
  const start = b.indexOf("\r\n\r\n", head) + 4;
  const end = b.lastIndexOf("\r\n--");
  return new Uint8Array(b.subarray(start, end));
}
