// Cloudflare as a DNS host: the zone's records through the v4 API.
// The token is limited to DNS edit on one zone.
import { arr, callJson, obj, str } from "./api";
import { HostError } from "./adapter";
import type { DnsProvider, DnsRecord } from "./dns";
import type { Http } from "./http";

const BASE = "https://api.cloudflare.com/client/v4";

const toRec = (v: unknown): DnsRecord => {
  const r = obj(v);
  return { id: str(r["id"]), type: str(r["type"]),
    name: str(r["name"]), content: str(r["content"]),
    ttl: Number(r["ttl"] ?? 1),
    ...(typeof r["proxied"] === "boolean" ? { proxied: r["proxied"] } : {}),
    ...(typeof r["priority"] === "number" ? { priority: r["priority"] }
      : {}) };
};
const body = ({ id: _id, ...r }: DnsRecord) => JSON.stringify(r);

/** `zone` is the Cloudflare zone id. */
export function cloudflareDns(http: Http, secret: string): DnsProvider {
  const headers = { authorization: `Bearer ${secret}`,
    "content-type": "application/json" };
  const base = (z: string) => `${BASE}/zones/${encodeURIComponent(z)}`;
  const send = async (method: "GET" | "POST" | "PUT" | "DELETE",
    url: string, b?: string) => {
    const r = await callJson(http, { method, url, headers,
      ...(b ? { body: b } : {}) });
    if (r["success"] !== true) throw new HostError("refused-by-host",
      "Cloudflare did not accept the DNS request");
    return r;
  };
  return {
    name: "cloudflare",
    async list(zone) {
      const out: DnsRecord[] = [];
      for (let page = 1; page < 50; page++) {
        const r = await send("GET",
          `${base(zone)}/dns_records?per_page=100&page=${page}`);
        const rows = arr(r["result"]);
        out.push(...rows.map(toRec));
        if (rows.length < 100) break;
      }
      return out;
    },
    async create(zone, rec) {
      const r = await send("POST", `${base(zone)}/dns_records`, body(rec));
      return toRec(r["result"]);
    },
    async update(zone, id, rec) {
      await send("PUT", `${base(zone)}/dns_records/${id}`, body(rec));
    },
    async remove(zone, id) {
      await send("DELETE", `${base(zone)}/dns_records/${id}`);
    },
  };
}
