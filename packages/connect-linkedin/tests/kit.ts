// Shared by the tests: a made-up client, an in-memory host, a token
// made at run time (never a real one), and a scripted stand-in for
// LinkedIn. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { createLinkedInConnector } from "../src";
import type {
  Http, HttpRequest, HttpResponse, LiOptions,
} from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-07T09:00:00.000Z";
export const ORG = "urn:li:organization:5515715";
const enc = (s: string) => new TextEncoder().encode(s);
export const dec = (b: Uint8Array | undefined) =>
  b ? new TextDecoder().decode(b) : "";

export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });
export const empty = (status: number,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers, body: new Uint8Array() });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
/** A scripted LinkedIn: the first handler that answers wins. */
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return json(404, { message: "no route", status: 404 });
  };
  return { http, seen };
}
/** A handler for one method and path (after `/rest/`, or the whole
 * path on another host). */
export const at = (method: string, path: string | RegExp,
  f: (u: URL, r: HttpRequest) => HttpResponse | undefined): Handler =>
  (r, u) => {
    const p = decodeURIComponent(u.pathname.replace(/^\/rest\//, ""));
    const hit = typeof path === "string" ? p === path : path.test(p);
    return r.method === method && hit ? f(u, r) : undefined;
  };

/** The routes of a healthy link: one Page administered. */
export const healthy = (): Handler[] => [
  at("GET", "organizationAcls", () => json(200, { elements: [
    { role: "ADMINISTRATOR", organization: ORG, roleAssignee:
      "urn:li:person:abc", state: "APPROVED" }] })),
  at("GET", /^organizations\/\d+$/, () => json(200, { localizedName:
    "Demo Bakery" })),
];

type Host = ReturnType<typeof marketingMemoryHost>;
/** A whole in-memory rig. */
export function rig(handlers: Handler[] = healthy(),
  extra: (h: Host) => Partial<LiOptions> = () => ({})) {
  const host = marketingMemoryHost({ start: START });
  const s = scripted(...handlers);
  const token = "LITOKEN-" + randomUUID();
  const m = createLinkedInConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http: s.http, ...extra(host) });
  return { host, token, seen: s.seen, ...m };
}
export type Rig = ReturnType<typeof rig>;

export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];
/** Links the platform for the client with the rig's token. */
export async function link(r: Rig, extra: object = {}): Promise<any> {
  return r.connector.link(r.host.capabilities.link, CLIENT, {
    platform: "linkedin", wayIn: "operator-app", credential: r.token,
    accountLabelData: "Bakery", consents, ...extra });
}

export const BYTES = new Uint8Array([1, 2, 3, 4, 5, 6]);
/** A Files stand-in: reads from a map. */
export const files = (bytes: Uint8Array | undefined,
  ...refs: string[]) => {
  const m = new Map(refs.map((r) => [r, bytes ?? BYTES]));
  return { read: async (_c: string, ref: string) => m.has(ref)
    ? { ok: true as const, bytes: m.get(ref)! }
    : { ok: false as const, code: "not-found" as const, message: "no" } };
};
export const pass = async () => ({ ok: true as const });

export const mkPost = (kind: string, media: string[],
  words: string | undefined, other: Record<string, string | number
  | boolean> = {}, fields: object = {}) => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
  platform: "linkedin", kind, builtFrom: [{ artifact: "client-brief",
    version: 1 }], media, ...(words ? { words } : {}),
  dueAt: "2026-12-07T09:00:00.000Z", state: "ready",
  platformFields: { ...(Object.keys(other).length ? { other } : {}),
    ...fields } });

export const APP_ID = "424242", APP_SECRET = "s3cret-" + randomUUID();
/** A rig that holds the application's id and secret, sealed. */
export async function appRig(handlers: Handler[] = healthy(),
  extra: (h: Host) => Partial<LiOptions> = () => ({})) {
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  const r = rig(handlers, (h) => ({ app, ...extra(h) }));
  const seal = async (v: string) => ((await r.host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  app.idRef = await seal(APP_ID);
  app.secretRef = await seal(APP_SECRET);
  return r;
}
