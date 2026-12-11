// Shared by the tests: a made-up client, an in-memory host, tokens
// made at run time (never real ones), a file store of made-up bytes
// and a scripted stand-in for Threads' API. No live call is made.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createThreadsConnector } from "../src";
import type {
  Http, HttpRequest, HttpResponse, ThreadsOptions,
} from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-10T09:00:00.000Z";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers: { "content-type": "application/json", ...headers },
  body: enc(JSON.stringify(v)) });

export type Handler = (r: HttpRequest, u: URL) => HttpResponse | undefined;
export function scripted(...hs: Handler[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const u = new URL(r.url);
    for (const h of hs) { const a = h(r, u); if (a) return a; }
    return json(404, { error: { message: "no route", code: 100 } });
  };
  return { http, seen };
}
export const at = (method: string, path: string | RegExp,
  f: (u: URL, r: HttpRequest) => HttpResponse | undefined): Handler =>
  (r, u) => {
    const p = u.pathname.replace(/^\/v1\.0\//, "");
    return r.method === method
      && (typeof path === "string" ? p === path : path.test(p))
      ? f(u, r) : undefined;
  };
export const form = (r: HttpRequest): Record<string, string> =>
  Object.fromEntries(new URLSearchParams(new TextDecoder()
    .decode(r.body ?? new Uint8Array())));

export const ME = { id: "4242", username: "demobakery" };
export const healthy = (): Handler[] => [at("GET", "me", () =>
  json(200, ME))];

export const BYTES = new Uint8Array([1, 2, 3, 4, 5, 6]);
export const files = (m: Record<string, Uint8Array> = {}) => ({
  read: async (_c: string, ref: string) => m[ref]
    ? { ok: true as const, bytes: m[ref]! }
    : { ok: false as const, code: "not-found" as const, message: "no" },
  publicAddress: async (_c: string, ref: string) => ({ ok: true as const,
    url: `https://files.example.test/${ref}` }),
}) as unknown as NonNullable<ThreadsOptions["files"]>;
export const passing: NonNullable<ThreadsOptions["check"]> = async () =>
  ({ ok: true });

type Host = ReturnType<typeof marketingMemoryHost>;
export function rig(handlers: Handler[] = healthy(),
  extra: (h: Host) => Partial<ThreadsOptions> = () => ({})) {
  const host = marketingMemoryHost({ start: START });
  const s = scripted(...handlers);
  const token = "USER-" + randomUUID();
  const t = createThreadsConnector({ store: host.ports.store,
    secrets: host.ports.secrets, adapter: host.capabilities.adapter,
    clock: host.ports.clock, http: s.http, sleep: async () => {},
    ...extra(host) });
  return { host, token, seen: s.seen, ...t };
}
export type Rig = ReturnType<typeof rig>;

export const consents = [{ wording: "Allow reading my figures.",
  givenAt: START }];
export const link = async (r: Rig, extra: object = {}): Promise<any> =>
  r.connector.link(r.host.capabilities.link, CLIENT, { platform:
    "threads", wayIn: "operator-app", credential: r.token,
  accountLabelData: "Bakery", consents, ...extra } as never);

export const mkPost = (kind: string, media: string[],
  words: string | undefined, other: Record<string, string | number
  | boolean> = {}, fields: object = {}, dueAt = START) => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
  platform: "threads", kind, builtFrom: [{ artifact: "client-brief",
    version: 1 }], media, ...(words ? { words } : {}), dueAt,
  state: "ready", platformFields: { ...fields,
    ...(Object.keys(other).length ? { other } : {}) } });

/** A scripted Threads that takes writes and records what it got. */
export function writer(o: { status?: string[]; used?: number } = {}) {
  const n = { containers: [] as Record<string, string>[],
    publishes: [] as string[], looks: 0, limit: 0 };
  const handlers: Handler[] = [...healthy(),
    at("GET", /^\d+\/threads_publishing_limit$/, () => {
      n.limit += 1;
      return json(200, { data: [{ quota_usage: o.used ?? 3,
        config: { quota_total: 250, quota_duration: 86400 } }] });
    }),
    at("POST", /^\d+\/threads$/, (_u, r) => {
      n.containers.push(form(r));
      return json(200, { id: String(700 + n.containers.length) });
    }),
    at("GET", /^7\d+$/, () => {
      const s = o.status ?? ["FINISHED"];
      return json(200, { status: s[Math.min(n.looks++, s.length - 1)],
        id: "7" });
    }),
    at("POST", /^\d+\/threads_publish$/, (_u, r) => {
      n.publishes.push(form(r).creation_id!);
      return json(200, { id: String(5000 + n.publishes.length) });
    })];
  return { n, handlers };
}
