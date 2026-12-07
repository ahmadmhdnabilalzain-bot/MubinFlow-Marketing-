// Shared by the tests: a made-up client, an in-memory host, secrets
// made at run time (never real ones), and a scripted stand-in for
// Google's interfaces. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { createGbpConnector } from "../src";
import type {
  FileCheck, GbpOptions, Http, HttpRequest, HttpResponse,
} from "../src";
import type { Entry, GbpLedger } from "../src/ledger";

export const CLIENT = "demo-bakery";
export const START = "2026-12-07T09:00:00.000Z";
export const SCOPE = "https://www.googleapis.com/auth/business.manage";
export const APP_ID = "424242.apps.example";
export const APP_SECRET = "cs-" + randomUUID();
export const REFRESH = "REF-" + randomUUID();
export const ACCESS = "ACC-" + randomUUID();
export const CODE = "CODE-" + randomUUID();
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
/** A scripted Google: the first handler that answers wins. */
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return json(404, { error: { code: 404, status: "NOT_FOUND",
      message: "no route" } });
  };
  return { http, seen };
}
/** A handler for one method, host and path (after the version). */
export const at = (method: string, host: string, path: string | RegExp,
  f: (u: URL, r: HttpRequest, form: URLSearchParams) =>
  HttpResponse | undefined): Handler => (r, u) => {
  const p = u.pathname.replace(/^\/((v\d+|upload\/v\d+)\/)?/, "");
  const hit = typeof path === "string" ? p === path : path.test(p);
  const body = r.body ? new TextDecoder().decode(r.body) : "";
  return r.method === method && u.host === host && hit
    ? f(u, r, new URLSearchParams(body)) : undefined;
};
export const body = (r: HttpRequest) =>
  JSON.parse(new TextDecoder().decode(r.body)) as any;

export const V4 = "mybusiness.googleapis.com";
export const LOC = "accounts/111/locations/222";
/** The routes of a healthy link: tokens, one account, one location. */
export const healthy = (scope = SCOPE): Handler[] => [
  at("POST", "oauth2.googleapis.com", "token", (_u, _r, f) =>
    f.get("grant_type") === "authorization_code"
      ? json(200, { access_token: ACCESS, expires_in: 3600,
        refresh_token: REFRESH, scope })
      : f.get("refresh_token") === REFRESH
        ? json(200, { access_token: ACCESS, expires_in: 3600, scope })
        : json(400, { error: "invalid_grant", error_description:
          `Token ${f.get("refresh_token")} has been revoked` })),
  at("GET", "mybusinessaccountmanagement.googleapis.com", "accounts", () =>
    json(200, { accounts: [{ name: "accounts/111", accountName: "Demo",
      type: "PERSONAL" }] })),
  at("GET", "mybusinessbusinessinformation.googleapis.com",
    "accounts/111/locations", () => json(200, { locations: [
      { name: "locations/222", title: "Demo Bakery" }] })),
];

/** A ledger that also remembers everything it was given. */
export function spyLedger(): GbpLedger & { puts: string[] } {
  const m = new Map<string, string>(), puts: string[] = [];
  return { puts,
    get: async (c, k) => { const v = m.get(`${c}\n${k}`);
      return v ? JSON.parse(v) as Entry : undefined; },
    put: async (c, k, e) => { puts.push(JSON.stringify(e));
      m.set(`${c}\n${k}`, JSON.stringify(e)); } };
}

export const BYTES = new Uint8Array([1, 2, 3, 4, 5, 6]);
export const store = (...refs: string[]) => new Map(refs.map((r) =>
  [r, BYTES]));
/** A Files stand-in: reads from a map, gives an address that expires. */
export const files = (m: Map<string, Uint8Array>) => ({
  read: async (_c: string, ref: string) => m.has(ref)
    ? { ok: true as const, bytes: m.get(ref)! }
    : { ok: false as const, code: "not-found" as const, message: "no" },
  publicAddress: async (_c: string, ref: string, ttl: number) => ({
    ok: true as const, url: `https://files.example/${ref}?ttl=${ttl}`,
    expiresAt: "2026-12-07T10:00:00.000Z" }),
});
export const passing: FileCheck = async () => ({ ok: true });

/** A whole in-memory rig. */
export function rig(handlers: Handler[] = healthy(),
  extra: Partial<GbpOptions> = {}) {
  const host = marketingMemoryHost({ start: START });
  const s = scripted(...handlers);
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const ledger = spyLedger();
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  const g = createGbpConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http: s.http, ledger, app,
    files: files(store("a.jpg", "b.mp4", "c.jpg")), check: passing,
    ...extra });
  const ready = (async () => {
    const seal = async (v: string) => ((await host.ports.secrets.seal(
      "operator", { purpose: "platform-app", value: v })) as any).ref;
    app.idRef = await seal(APP_ID);
    app.secretRef = await seal(APP_SECRET);
  })();
  return { host, seen: s.seen, ledger, ready, ...g };
}
export type Rig = Awaited<ReturnType<typeof rig>>;

export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];
/** Links the client's profile with the made-up refresh token. */
export async function link(r: Rig, extra: object = {}): Promise<any> {
  await r.ready;
  return r.connector.link(r.host.capabilities.link, CLIENT, {
    platform: "google-business-profile", wayIn: "operator-app",
    credential: REFRESH, accountLabelData: "Bakery", consents, ...extra });
}

export const mkPost = (kind: string, media: string[],
  words: string | undefined, other: Record<string, string | number
  | boolean> = {}, dueAt = "2026-12-07T09:00:00.000Z") => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
  platform: "google-business-profile", kind, builtFrom: [{
    artifact: "client-brief", version: 1 }], media,
  ...(words ? { words } : {}), dueAt, state: "ready",
  platformFields: Object.keys(other).length ? { other } : {} });

/** Links, then runs `f` with a worker capability helper. */
export async function linked(handlers: Handler[], extra:
Partial<GbpOptions> = {}) {
  const r = rig([...handlers, ...healthy()], extra);
  const l = await link(r);
  if (!l.ok) throw new Error("link: " + l.message);
  const worker = r.host.capabilities.worker;
  const publish = (post: unknown, key = "key-0001-aaaa") =>
    r.connector.publish(worker, CLIENT, { idempotencyKey: key,
      post: post as never }) as Promise<any>;
  return { r, worker, publish, calls: (re: RegExp) => r.seen.filter((x) =>
    re.test(x.url) && x.method !== "GET") };
}
