// Shared by the tests: a made-up client, a vault that holds a made-up
// key, and a scripted stand-in for each host. Nothing here makes a
// live call.
import { OWN_SITE_ORDER } from "../src/own-site";
import type {
  MarketingAdapterCapability, MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { DeployOptions, HostRef } from "../src";
import type { Http, HttpRequest, HttpResponse } from "../src/http";
import type { HostType } from "../src/hosts";

export const CLIENT = "demo-bakery";
export const KEY = "tok_demo_Z9y8x7w6v5u4t3s2r1q0";
const enc = (s: string) => new TextEncoder().encode(s);
export const reply = (status: number, v: unknown = {},
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers, body: enc(typeof v === "string" ? v : JSON.stringify(v)) });

export const cap = { purposes: ["site-host"] } as unknown as
  MarketingAdapterCapability;

/** A vault that opens one made-up key for the right client. */
export function vault(value = KEY) {
  const forgotten: string[] = [];
  const secrets: MarketingSecrets = {
    seal: async () => ({ ok: true, ref: "secret:site-host:abcd1234" }),
    open: async (client, ref) => ref.includes("site-host")
      && client === CLIENT && !forgotten.includes(ref)
      ? { ok: true, value }
      : { ok: false, code: "not-found", message: "no such secret" },
    forget: async (_c, ref) => { forgotten.push(ref); return { ok: true }; },
  };
  return { secrets, forgotten };
}

export type Route = (r: HttpRequest) => HttpResponse | undefined;
/** A scripted host: the first route that answers wins; no route is a
 * 404, so a stray request cannot pass unseen. */
export function scripted(...routes: Route[]) {
  const seen: HttpRequest[] = [];
  const http: Http = async (r) => {
    seen.push(r);
    for (const route of routes) {
      const a = route(r);
      if (a) return a;
    }
    return reply(404, { error: "no route" });
  };
  return { http, seen };
}

export const on = (method: string, part: string,
  answer: HttpResponse | ((r: HttpRequest) => HttpResponse)): Route =>
  (r) => r.method === method && r.url.includes(part)
    ? (typeof answer === "function" ? answer(r) : answer) : undefined;

/** Vercel's project as it moves: a production deploy and a promote
 * each change what it serves. */
export function vercelHost(first = "dpl_old"): Route[] {
  let live = first;
  return [on("POST", "/v13/deployments", (r) => {
    if (String(r.body).includes("production")) live = "dpl_new";
    return reply(200, { id: "dpl_new", url: "demo.vercel.example" });
  }), on("POST", "/v2/files", reply(200, {})),
  on("GET", "/v13/deployments/", reply(200, { readyState: "READY" })),
  on("GET", "/v7/deployments", reply(200, { deployments: [] })),
  on("GET", "/v9/projects/", () => reply(200, { id: "prj",
    targets: live ? { production: { id: live } } : {} })),
  on("POST", "/rollback/", (r) => {
    live = new URL(r.url).pathname.split("/").pop()!;
    return reply(201, {});
  })];
}

export function opts(http: Http, over: Partial<DeployOptions> = {}):
  DeployOptions & { forgotten: string[] } {
  const v = vault();
  return { secrets: v.secrets, adapter: cap, http, forgotten: v.forgotten,
    review: { user: "reviewer", pass: "review-pass-demo" },
    sleep: async () => {}, ...over };
}

const FACTS: Record<HostType, Record<string, string>> = {
  sftp: { host: "sftp.demo.example", port: "22", username: "bakery",
    folder: "/site" },
  cpanel: { host: "cp.demo.example", cpanelUser: "bakery",
    docroot: "/home/bakery/public_html" },
  wordpress: { siteUrl: "https://demobakery.example", wpUser: "editor" },
  vercel: { teamId: "team_demo", projectName: "demo-bakery" },
  netlify: { siteId: "site-demo" },
  cloudflare: { accountId: "acct1", zoneId: "zone1",
    projectName: "demo-bakery" },
};
export const hostRef = (type: HostType): HostRef => ({ client: CLIENT,
  ref: "secret:site-host:abcd1234", type, facts: FACTS[type] });
export const file = (path: string, s: string) =>
  ({ path, bytes: enc(s) });

/** Our own site's order with the owner's yes: the one that goes live. */
export const OWN = { order: OWN_SITE_ORDER, ownerYes: "t" };
