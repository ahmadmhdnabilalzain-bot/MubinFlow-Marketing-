// Shared by the tests: a made-up client, an in-memory host, tokens made
// at run time (never real ones), and a scripted stand-in for Google's
// servers. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { createYoutubeConnector } from "../src";
import type {
  Http, HttpRequest, HttpResponse, YtOptions,
} from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-07T09:00:00.000Z";
export const CHANNEL = "UCdemobakery0001";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });
export const empty = (status: number,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers, body: new Uint8Array(0) });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
/** A scripted Google: the first handler that answers wins. */
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return json(404, { error: { code: 404, message: "no route",
      errors: [{ reason: "notFound" }] } });
  };
  return { http, seen };
}
/** A handler for one method, host and path. */
export const at = (method: string, host: string, path: string | RegExp,
  f: (u: URL, r: HttpRequest, form: URLSearchParams) =>
  HttpResponse | undefined): Handler => (r, u) => {
  if (r.method !== method || u.host !== host) return undefined;
  if (!(typeof path === "string" ? u.pathname === path
    : path.test(u.pathname))) return undefined;
  const type = r.headers["content-type"] ?? "";
  return f(u, r, new URLSearchParams(r.body && /urlencoded/.test(type)
    ? new TextDecoder().decode(r.body) : ""));
};
const API = "youtube.googleapis.com";
export const data = (method: string, path: string, f: Parameters<
  typeof at>[3]) => at(method, API, `/youtube/v3/${path}`, f);

export const channels = (n = 1): Handler => data("GET", "channels", (u) =>
  u.searchParams.get("part") === "statistics"
    ? json(200, { items: [{ statistics: { viewCount: "900",
      subscriberCount: "120", videoCount: "7" } }] })
    : json(200, { items: Array.from({ length: n }, (_, i) => ({
      id: i === 0 ? CHANNEL : `UCdemoother000${i}`,
      snippet: { title: i === 0 ? "Demo Bakery" : `Other ${i}` },
      contentDetails: { relatedPlaylists: { uploads:
        `UUdemobakery000${i}` } } })) }));

export const ALL = ["youtube.upload", "youtube.force-ssl",
  "youtube.readonly", "yt-analytics.readonly"].map((s) =>
  `https://www.googleapis.com/auth/${s}`);
export const healthy = (): Handler[] => [channels()];

type Host = ReturnType<typeof marketingMemoryHost>;
export const APP_ID = "424242.apps.example", APP_SECRET =
  "gs-" + randomUUID();

/** A whole in-memory rig; the app's id and secret are sealed. */
export async function rig(handlers: Handler[] = healthy(),
  extra: (h: Host) => Partial<YtOptions> = () => ({}),
  start = START) {
  const host = marketingMemoryHost({ start });
  const s = scripted(...handlers);
  const token = "ya29." + randomUUID();
  const refresh = "1//" + randomUUID();
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const seal = async (v: string) => ((await host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  const app = { holder: "operator", idRef: await seal(APP_ID),
    secretRef: await seal(APP_SECRET),
    adapter: minted.capabilities.adapter };
  const m = createYoutubeConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http: s.http, app,
    sleep: async () => undefined, ...extra(host) });
  return { host, token, refresh, seen: s.seen, ...m };
}
export type Rig = Awaited<ReturnType<typeof rig>>;

export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];
/** Links the channel with the rig's tokens. */
export async function link(r: Rig, extra: object = {}): Promise<any> {
  return r.connector.link(r.host.capabilities.link, CLIENT, {
    platform: "youtube", wayIn: "operator-app", credential: r.token,
    accountLabelData: "Bakery", consents, ...extra });
}
