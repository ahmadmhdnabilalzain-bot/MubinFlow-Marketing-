// The Cloudflare adapter (LEDGER 4mb): the calls the agent makes with
// the token the client made from our link. Read on 17 Dec 2026, from
// Cloudflare's own API pages (developers.cloudflare.com/api):
//   Verify Token   GET  /user/tokens/verify
//   List Zones     GET  /zones?name=
//   List Records   GET  /zones/{zone_id}/dns_records?type=&name.exact=
//   Create Record  POST /zones/{zone_id}/dns_records
//   Update Record  PUT  /zones/{zone_id}/dns_records/{record_id}
//   Delete Record  DELETE /zones/{zone_id}/dns_records/{record_id}
// Every answer is `{ success, errors, result }`. This file only talks
// to Cloudflare. WHICH change may be made is decided by the grant gate
// (grant.ts) in connect-cloudflare.ts, the only caller of `cfPut`.
// The token is sent in the Authorization header and is scrubbed from
// every message that leaves this file.
import type { Http } from "@payroll/marketing-site-deploy";

export const MARKETING_CF_API = "https://api.cloudflare.com/client/v4";
const TTL = 3600;

export type Cf = { http: Http; token: string };
export type CfAnswer<T> = { ok: true; value: T }
  | { ok: false; reason: string };
export type CfRecord = {
  id: string; type: string; name: string; content: string;
  ttl?: number; proxied?: boolean;
};
/** What a record said, enough to write it again. */
export type CfBefore = { content: string; ttl: number; proxied: boolean };
export type CfWrite = { type: "A" | "CNAME"; name: string;
  content: string };
export type CfAction = "created" | "updated" | "unchanged";

const scrub = (s: string, token: string) =>
  token ? s.split(token).join("[token]") : s;

type Body = { success?: boolean; result?: unknown;
  errors?: { message?: string }[] };

type Method = "GET" | "POST" | "PUT" | "DELETE";
async function call(cf: Cf, method: Method, path: string,
  body?: object): Promise<CfAnswer<unknown>> {
  try {
    const r = await cf.http({ method, url: `${MARKETING_CF_API}${path}`,
      headers: { Authorization: `Bearer ${cf.token}`,
        "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}) });
    const j = JSON.parse(new TextDecoder().decode(r.body)) as Body;
    if (r.status >= 200 && r.status < 300 && j.success === true) {
      return { ok: true, value: j.result };
    }
    const why = (j.errors ?? []).map((e) => e.message ?? "").join("; ");
    return { ok: false, reason: scrub(
      `Cloudflare answered ${r.status}: ${why || "no reason given"}`,
      cf.token) };
  } catch (e) {
    return { ok: false, reason: scrub(
      `could not read Cloudflare's answer: ${(e as Error).message}`,
      cf.token) };
  }
}

/** Is the token one Cloudflare accepts and still active? */
export async function marketingCfVerify(cf: Cf): Promise<CfAnswer<true>> {
  const r = await call(cf, "GET", "/user/tokens/verify");
  if (!r.ok) return r;
  const status = (r.value as { status?: string } | null)?.status;
  return status === "active" ? { ok: true, value: true }
    : { ok: false, reason: `the token is ${status ?? "not active"}` };
}

/** The zone for exactly this domain, when the token reaches it. */
export async function marketingCfZone(cf: Cf, domain: string):
Promise<CfAnswer<{ id: string }>> {
  const r = await call(cf, "GET",
    `/zones?name=${encodeURIComponent(domain)}&per_page=5`);
  if (!r.ok) return r;
  const zones = Array.isArray(r.value) ? r.value as
    { id?: string; name?: string }[] : [];
  const hit = zones.find((z) => z.name?.toLowerCase() === domain && z.id);
  return hit?.id ? { ok: true, value: { id: hit.id } }
    : { ok: false, reason: `the token does not reach ${domain}` };
}

/** The records of one type at one exact name. */
export async function marketingCfList(cf: Cf, zone: string,
  type: string, name: string): Promise<CfAnswer<CfRecord[]>> {
  const q = `type=${type}&name.exact=${encodeURIComponent(name)}`;
  const r = await call(cf, "GET", `/zones/${zone}/dns_records?${q}`);
  if (!r.ok) return r;
  const rows = Array.isArray(r.value) ? r.value as CfRecord[] : [];
  return { ok: true, value: rows.filter((x) => x.type === type
    && x.name.toLowerCase() === name.toLowerCase()) };
}

/** The one record there, or null; more than one is not guessed at. */
export async function marketingCfOne(cf: Cf, zone: string, type: string,
  name: string): Promise<CfAnswer<CfRecord | null>> {
  const had = await marketingCfList(cf, zone, type, name);
  if (!had.ok) return had;
  if (had.value.length > 1) return { ok: false, reason:
    `more than one ${type} record is at ${name}: we do not guess` };
  return { ok: true, value: had.value[0] ?? null };
}

export const marketingCfBefore = (r: CfRecord | null): CfBefore | null =>
  r && { content: r.content, ttl: r.ttl ?? TTL,
    proxied: r.proxied ?? false };

/** Writes one authorised record over the one read before, or creates
 * it. Not exported from the package: the gate is the only way in. */
export async function cfPut(cf: Cf, zone: string, w: CfWrite,
  one: CfRecord | null, keep = { ttl: TTL, proxied: false }):
Promise<CfAnswer<CfAction>> {
  if (one?.content === w.content) return { ok: true, value: "unchanged" };
  const body = { type: w.type, name: w.name, content: w.content,
    ttl: keep.ttl, proxied: keep.proxied };
  const r = one
    ? await call(cf, "PUT", `/zones/${zone}/dns_records/${one.id}`, body)
    : await call(cf, "POST", `/zones/${zone}/dns_records`, body);
  return r.ok ? { ok: true, value: one ? "updated" : "created" } : r;
}

/** Removes a record we created. The gate is the only way in. */
export async function cfRemove(cf: Cf, zone: string, id: string):
Promise<CfAnswer<true>> {
  const r = await call(cf, "DELETE", `/zones/${zone}/dns_records/${id}`);
  return r.ok ? { ok: true, value: true } : r;
}
