// Shared by the tests: a made-up client, an in-memory host, tokens made
// at run time (never a real one), and a scripted stand-in for TikTok.
// Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { createTikTokConnector } from "../src";
import type { FileCheck, Http, HttpRequest, HttpResponse, TikTokOptions } from
  "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-07T09:00:00.000Z";
export const REDIRECT = "https://app.example.com/connect/tiktok";
export const KEY = "ck" + randomUUID().slice(0, 8);
export const SECRET = "cs-" + randomUUID();
export const OPEN_ID = "open-id-demo-1";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(typeof v === "string" ? v : JSON.stringify(v)) });
export const ok = (data: unknown, extra: object = {}) => json(200,
  { data, error: { code: "ok", message: "", log_id: "L1" }, ...extra });
export const fail = (status: number, code: string, message = "m") =>
  json(status, { error: { code, message, log_id: "L2" } });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return fail(404, "invalid_params", "no route " + u.pathname);
  };
  return { http, seen };
}
/** A handler for one method and path. */
export const at = (method: string, path: string | RegExp,
  f: (r: HttpRequest, u: URL, body: any) => HttpResponse | undefined):
Handler => (r, u) => (r.method === method && (typeof path === "string"
  ? u.pathname === path : path.test(u.pathname)))
  ? f(r, u, bodyOf(r)) : undefined;

export function bodyOf(r: HttpRequest): any {
  if (!r.body) return undefined;
  const t = new TextDecoder().decode(r.body);
  if ((r.headers["content-type"] ?? "").startsWith("application/json")) {
    return JSON.parse(t);
  }
  return Object.fromEntries(new URLSearchParams(t));
}

export const ALL = ["user.info.basic", "user.info.profile",
  "user.info.stats", "video.list", "video.publish", "video.upload"];
export let counter = 0;
/** A token endpoint: codes in, tokens out; every refresh rotates. */
export function tokens(o: { scope?: string[]; expiresIn?: number } = {}) {
  const log = { forms: [] as Record<string, string>[], n: 0 };
  const h = at("POST", "/v2/oauth/token/", (_r, _u, f) => {
    log.forms.push(f);
    log.n += 1;
    if (f.grant_type === "refresh_token" && !f.refresh_token
      .startsWith("rft-")) return json(400, { error: "invalid_grant",
      error_description: "refresh token is invalid" });
    return json(200, { access_token: `act-${log.n}-${randomUUID()}`,
      refresh_token: `rft-${log.n}-${randomUUID()}`, open_id: OPEN_ID,
      expires_in: o.expiresIn ?? 7200, refresh_expires_in: 15_552_000,
      scope: (o.scope ?? ALL).join(","), token_type: "Bearer" });
  });
  return { h, log };
}
export const user = (extra: object = {}) => at("GET", "/v2/user/info/",
  (_r, u) => ok({ user: { open_id: OPEN_ID, display_name: "Demo Bakery",
    username: "demobakery", is_verified: false, follower_count: 1200,
    following_count: 30, likes_count: 9000, video_count: 41,
    ...extra } }));

export const BYTES = new Uint8Array([1, 2, 3, 4, 5, 6]);
export const files = (m: Map<string, Uint8Array>) => ({
  read: async (_c: string, ref: string) => m.has(ref)
    ? { ok: true as const, bytes: m.get(ref)! }
    : { ok: false as const, code: "not-found" as const, message: "no" },
  publicAddress: async (_c: string, ref: string, ttl: number) => ({
    ok: true as const, url: `https://files.example.com/${ref}?ttl=${ttl}`,
    expiresAt: "2026-12-07T10:00:00.000Z" }),
});
export const passing: FileCheck = async () => ({ ok: true });

type Host = ReturnType<typeof marketingMemoryHost>;
export async function rig(handlers: Handler[], o: {
  extra?: (h: Host) => Partial<TikTokOptions>; app?: boolean } = {}) {
  const host = marketingMemoryHost({ start: START });
  const business = { id: "biz-app-1", scope: ["4"] as string[],
    advertisers: ["7001", "123456"] };
  const s = scripted(...handlers, at("POST",
    "/open_api/v2.0/oauth2/access_token/", () => json(200, { code: 0,
      message: "OK", data: { access_token: `ads-${randomUUID()}`,
        advertiser_ids: business.advertisers,
        scope: business.scope.map(Number) } })));
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const seal = async (v: string) => ((await host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  const app = { holder: "operator", keyRef: await seal(KEY),
    secretRef: await seal(SECRET), adapter: minted.capabilities.adapter };
  const m = createTikTokConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http: s.http, sleep: async () => {},
    polls: { max: 3, everyMs: 0 }, redirectUris: [REDIRECT],
    businessApp: { holder: "operator", idRef: await seal(business.id),
      secretRef: await seal(`biz-${randomUUID()}`),
      adapter: minted.capabilities.adapter },
    ...(o.app === false ? {}
      : { app }), ...(o.extra?.(host) ?? {}) });
  return { host, seen: s.seen, business, ...m };
}
export type Rig = Awaited<ReturnType<typeof rig>>;
export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];
/** Signs the client in through the whole flow. */
export async function signedIn(r: Rig, extra: object = {}) {
  const a: any = await r.signIn.address(CLIENT, { redirectUri: REDIRECT,
    seat: SEAT });
  const out: any = await r.signIn.complete(r.host.capabilities.link,
    CLIENT, { state: a.state, code: "CODE-123456", seat: SEAT,
      accountLabelData: "Bakery", consents,
      expectedHandle: "demobakery", ...extra });
  return { a, out };
}
export const SEAT = "seat-1";
/** Links advertising through its own sign-in, with these scope ids. */
export async function adsSignedIn(r: Rig, advertiserId = "7001",
  scope: string[] = r.business.scope, extra: object = {}) {
  r.business.scope = scope;
  const a: any = await r.signIn.ads.address(CLIENT, {
    redirectUri: REDIRECT, seat: SEAT });
  const out: any = await r.signIn.ads.complete(r.host.capabilities.link,
    CLIENT, { state: a.state, authCode: "AUTH-CODE-1", seat: SEAT,
      advertiserId, accountLabelData: "Bakery ads", consents, ...extra });
  if (!out.ok) throw new Error(out.message);
  return { a, out };
}
