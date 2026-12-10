// Shared by the tests: a made-up client, an in-memory host, keys made at
// run time (never a real one) and a scripted stand-in for the three
// providers. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { createCrmConnector } from "../src";
import type { CrmOptions, Http, HttpRequest, HttpResponse, Provider }
  from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-07T07:00:00.000Z";
const enc = (s: string) => new TextEncoder().encode(s);
export const json = (status: number, v: unknown): HttpResponse => ({
  status, headers: { "content-type": "application/json" },
  body: enc(JSON.stringify(v)) });
export const bodyOf = (r: HttpRequest): any =>
  JSON.parse(new TextDecoder().decode(r.body ?? enc("{}")));

/** What the stand-in does for a request: by host and path prefix. */
export type Route = (r: HttpRequest, u: URL) => HttpResponse | "throw"
  | undefined;
export function provider(route: Route) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    const a = route(r, new URL(r.url));
    if (a === "throw") throw new Error("socket closed");
    return a ?? json(404, { message: "no route" });
  };
  return { http, seen, posts: () => seen.filter((r) =>
    r.method === "POST") };
}

export async function rig(route: Route, extra: Partial<CrmOptions> = {},
  providers: Provider[] = ["hubspot", "zoho", "klaviyo"]) {
  const host = marketingMemoryHost({ start: START });
  const keys: Record<string, string> = {};
  const refs: Record<string, string> = {};
  for (const p of providers) {
    keys[p] = `K-${p}-` + randomUUID();
    const s = await host.ports.secrets.seal(CLIENT,
      { purpose: "platform-token", value: keys[p] as string });
    if (!s.ok) throw new Error("seal");
    refs[p] = s.ref;
  }
  const w = provider(route);
  const crm = createCrmConnector({ secrets: host.ports.secrets,
    adapter: host.capabilities.adapter, clock: host.ports.clock,
    keyRef: (c, p) => c === CLIENT ? refs[p] : undefined, http: w.http,
    ...extra });
  return { host, keys, crm, ...w, cap: host.capabilities.worker };
}
export type Rig = Awaited<ReturnType<typeof rig>>;

export const lead = (over: object = {}) => ({
  idempotencyKey: "lead-" + randomUUID(), provider: "hubspot",
  person: { email: "amal@customers.example", lastName: "Haddad",
    firstName: "Amal", phone: "+971501234567" },
  source: "website-form", sourceDetail: "eid-box-landing",
  consent: { basis: "consent", givenAt: "2026-12-06T08:00:00.000Z",
    how: "form" }, ...over });
