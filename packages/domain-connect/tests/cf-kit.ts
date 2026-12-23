// A scripted Cloudflare API for the tests: it answers the six calls
// the adapter makes, in Cloudflare's `{ success, errors, result }` form,
// keeps the zone's records in memory, and remembers every request so a
// test can say what was and was not sent.
import type { Http } from "@payroll/marketing-site-deploy";

export type Rec = { id: string; type: string; name: string;
  content: string; ttl?: number; proxied?: boolean };
export type Sent = { method: string; path: string; body?: Rec;
  auth: string };
export type CfWorld = {
  http: Http; sent: Sent[]; records: Rec[];
  writes: () => Sent[];
};
type Opts = { token: string; zone?: string; zoneId?: string;
  status?: string; records?: Rec[] };

const enc = (o: object) => new TextEncoder().encode(JSON.stringify(o));
const ok = (result: unknown) => ({ status: 200, headers: {},
  body: enc({ success: true, errors: [], result }) });
const no = (status: number, message: string) => ({ status, headers: {},
  body: enc({ success: false, errors: [{ code: 1, message }],
    result: null }) });

export function cfWorld(o: Opts): CfWorld {
  const records = [...(o.records ?? [])];
  const sent: Sent[] = [];
  let n = 100;
  const http: Http = async (r) => {
    const u = new URL(r.url);
    const path = u.pathname.replace("/client/v4", "");
    const auth = r.headers["Authorization"] ?? "";
    const body = r.body ? JSON.parse(String(r.body)) as Rec : undefined;
    sent.push({ method: r.method, path, auth, ...(body ? { body } : {}) });
    if (auth !== `Bearer ${o.token}`) return no(401, "Invalid API Token");
    if (path === "/user/tokens/verify") {
      return ok({ id: "t1", status: o.status ?? "active" });
    }
    if (path === "/zones") {
      return ok(o.zone && u.searchParams.get("name") === o.zone
        ? [{ id: o.zoneId ?? "z1", name: o.zone, status: "active" }] : []);
    }
    const m = /^\/zones\/([^/]+)\/dns_records(?:\/(.+))?$/.exec(path);
    if (!m || m[1] !== (o.zoneId ?? "z1")) return no(404, "no such route");
    if (r.method === "GET") {
      const t = u.searchParams.get("type");
      const name = u.searchParams.get("name.exact");
      return ok(records.filter((x) => x.type === t && x.name === name));
    }
    if (!body && r.method !== "DELETE") return no(400, "no body");
    if (r.method === "POST") {
      const x = { ...body!, id: `r${n++}` };
      records.push(x);
      return ok(x);
    }
    const at = records.findIndex((x) => x.id === m[2]);
    if (at < 0) return no(404, "no such record");
    if (r.method === "DELETE") {
      records.splice(at, 1);
      return ok({ id: m[2] });
    }
    records[at] = { ...body!, id: m[2] as string };
    return ok(records[at]);
  };
  return { http, sent, records,
    writes: () => sent.filter((s) => s.method !== "GET") };
}
