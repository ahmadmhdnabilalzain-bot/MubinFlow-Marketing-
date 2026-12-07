// Shared by the writing tests: a file store of made-up bytes, a
// scripted Meta that takes writes, and a post built by hand.
import { healthy, json, link, on, rig, CLIENT } from "./kit";
import type { Handler } from "./kit";
import type { HttpRequest } from "../src";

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

/** A handler for one method and path (after the version). */
export const at = (method: string, path: string | RegExp,
  f: (u: URL, r: HttpRequest, form: URLSearchParams) =>
  ReturnType<Handler>): Handler => on(path, (u, r) => r.method === method
  ? f(u, r, new URLSearchParams(r.body && !/multipart/.test(
    r.headers["content-type"] ?? "") ? new TextDecoder().decode(r.body)
    : "")) : undefined);

export const mkPost = (platform: string, kind: string, media: string[],
  words: string | undefined, other: Record<string, string | number
  | boolean> = {}) => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT, platform,
  kind, builtFrom: [{ artifact: "client-brief", version: 1 }], media,
  ...(words ? { words } : {}), dueAt: "2026-12-07T09:00:00.000Z",
  state: "ready", platformFields: Object.keys(other).length
    ? { other } : {} });

const quota = (used = 2, total = 50) => at("GET",
  "2001/content_publishing_limit", () => json(200, { data: [{
    quota_usage: used, config: { quota_total: total,
      quota_duration: 86400 } }] }));

/** A Meta that takes Instagram writes: counts containers, answers
 * the status of each as `statuses` says, then publishes. */
export function igMeta(o: { statuses?: string[]; used?: number } = {}) {
  const seen = { containers: [] as URLSearchParams[], uploads: [] as
    HttpRequest[], published: [] as string[] };
  let looks = 0;
  const handlers: Handler[] = [...healthy(), quota(o.used ?? 2),
    at("POST", "2001/media", (_u, _r, f) => {
      seen.containers.push(f);
      return json(200, { id: String(7000 + seen.containers.length) });
    }),
    at("POST", /^\/ig-api-upload\//, () => json(200, { success: true })),
    on(/^\d+$/, (u, r) => r.method !== "GET" ? undefined : json(200, {
      status_code: (o.statuses ?? ["FINISHED"])[Math.min(looks++,
        (o.statuses ?? ["FINISHED"]).length - 1)] })),
    at("POST", "2001/media_publish", (_u, _r, f) => {
      seen.published.push(f.get("creation_id")!);
      return json(200, { id: "18001" });
    })];
  return { seen, handlers };
}

export { CLIENT, healthy, json, link, on, rig };
