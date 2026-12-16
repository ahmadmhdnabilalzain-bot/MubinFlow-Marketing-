// GoDaddy as a DNS host: the official Domains API (v1). The secret is
// "key:secret", sent as `sso-key` in a header, never in an address.
// GoDaddy has no record ids: a record is named by its type, its name
// and its data, and the id here is those three.
import { call, str, arr, obj } from "./api";
import { HostError } from "./adapter";
import type { DnsProvider, DnsRecord } from "./dns";
import { type Http, json } from "./http";

const BASE = "https://api.godaddy.com/v1/domains";
/** GoDaddy refuses a time to live under 600 seconds. */
const MIN_TTL = 600;

const rel = (zone: string, name: string) =>
  name === zone ? "@" : name.endsWith(`.${zone}`)
    ? name.slice(0, -zone.length - 1) : name;
const full = (zone: string, name: string) =>
  name === "@" ? zone : `${name}.${zone}`;
const idOf = (type: string, name: string, data: string) =>
  JSON.stringify([type, name, data]);

type Wire = { type: string; name: string; data: string; ttl: number;
  priority?: number };

function toRec(zone: string, v: unknown): DnsRecord {
  const r = obj(v);
  const name = str(r["name"]);
  return { id: idOf(str(r["type"]), name, str(r["data"])),
    type: str(r["type"]), name: full(zone, name),
    content: str(r["data"]), ttl: Number(r["ttl"] ?? MIN_TTL),
    ...(typeof r["priority"] === "number"
      ? { priority: r["priority"] } : {}) };
}

const toWire = (zone: string, r: DnsRecord): Wire => ({ type: r.type,
  name: rel(zone, r.name), data: r.content,
  ttl: Math.max(r.ttl, MIN_TTL),
  ...(r.priority !== undefined ? { priority: r.priority } : {}) });

function parseId(id: string): [string, string, string] {
  try {
    const v = JSON.parse(id) as unknown;
    if (Array.isArray(v) && v.length === 3
      && v.every((x) => typeof x === "string")) {
      return v as [string, string, string];
    }
  } catch { /* falls to the refusal below */ }
  throw new HostError("not-found", "that record id is not a GoDaddy one");
}

/** `zone` is the domain, as `demobakery.example`. */
export function godaddyDns(http: Http, secret: string): DnsProvider {
  const headers = { authorization: `sso-key ${secret}`,
    "content-type": "application/json", accept: "application/json" };
  const base = (z: string) => `${BASE}/${encodeURIComponent(z)}/records`;
  const send = (method: "GET" | "PUT" | "PATCH" | "DELETE", url: string,
    b?: unknown) => call(http, { method, url, headers,
    ...(b !== undefined ? { body: JSON.stringify(b) } : {}) });
  const same = async (zone: string, type: string, name: string) => {
    const r = await send("GET", `${base(zone)}/${type}/${name}`);
    return arr(json(r)).map((x) => toWire(zone, toRec(zone, x)));
  };
  const put = async (zone: string, type: string, name: string,
    rows: Wire[]) => {
    const url = `${base(zone)}/${type}/${name}`;
    await (rows.length ? send("PUT", url, rows) : send("DELETE", url));
  };
  return {
    name: "godaddy",
    async list(zone) {
      const r = await send("GET", base(zone));
      return arr(json(r)).map((x) => toRec(zone, x));
    },
    async create(zone, rec) {
      await send("PATCH", base(zone), [toWire(zone, rec)]);
      const w = toWire(zone, rec);
      return { ...rec, id: idOf(w.type, w.name, w.data) };
    },
    async update(zone, id, rec) {
      const [type, name, data] = parseId(id);
      const rows = await same(zone, type, name);
      if (!rows.some((x) => x.data === data)) {
        throw new HostError("not-found", "no such record to change");
      }
      await put(zone, type, name,
        rows.map((x) => x.data === data ? toWire(zone, rec) : x));
    },
    async remove(zone, id) {
      const [type, name, data] = parseId(id);
      const rows = await same(zone, type, name);
      await put(zone, type, name, rows.filter((x) => x.data !== data));
    },
  };
}
