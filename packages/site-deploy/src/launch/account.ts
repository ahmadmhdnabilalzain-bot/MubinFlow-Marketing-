// The calls on a Cloudflare account that a launch makes beyond a file
// upload. Each `ensure` looks first, so a repeat creates nothing.
// [unverified] Not read against a real account; a fake API stands in.
import { HostError } from "../adapter";
import { arr, callJson, obj, str, type Call } from "../api";
import type { Http } from "../http";

export function account(http: Http, accountId: string) {
  const root = "https://api.cloudflare.com/client/v4/accounts/"
    + encodeURIComponent(accountId);
  const call = async (method: Call["method"], path: string,
    body?: unknown) => {
    const r = await callJson(http, { method, url: root + path,
      headers: { "content-type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}) });
    if (r["success"] !== true) throw new HostError("refused-by-host",
      `Cloudflare did not accept ${method} ${path.split("?")[0]}`);
    return r["result"];
  };
  const find = async (path: string) => {
    try { return await call("GET", path); } catch (e) {
      if (e instanceof HostError && e.code === "not-found") return undefined;
      throw e;
    }
  };
  return { call, find };
}
type Account = ReturnType<typeof account>;

export async function ensureDatabase(a: Account, name: string) {
  const had = arr(await a.call("GET", `/d1/database?name=${name}`))
    .map(obj).find((d) => d["name"] === name);
  return str((had ?? obj(await a.call("POST", "/d1/database",
    { name })))["uuid"]);
}

export async function ensureKeys(a: Account, title: string) {
  // the host lists 100 a page and refuses a title twice
  for (let page = 1; ; page += 1) {
    const list = arr(await a.call("GET",
      `/storage/kv/namespaces?per_page=100&page=${page}`)).map(obj);
    const had = list.find((n) => n["title"] === title);
    if (had) return str(had["id"]);
    if (list.length < 100) break;
  }
  return str(obj(await a.call("POST", "/storage/kv/namespaces",
    { title }))["id"]);
}

/** The project and the address the host gave it. */
export async function ensureProject(a: Account, name: string) {
  const had = await a.find(`/pages/projects/${name}`);
  const p = obj(had ?? await a.call("POST", "/pages/projects",
    { name, production_branch: "main" }));
  return str(p["subdomain"]) || `${name}.pages.dev`;
}

/** The site's /api/* reaches the form Worker on the site's own address. */
export const bindForm = (a: Account, project: string, script: string) =>
  a.call("PATCH", `/pages/projects/${project}`, { deployment_configs: {
    production: { compatibility_date: "2026-07-01",
      services: { FORM: { service: script,
        environment: "production" } } } } });

/** The Worker's address before the site is switched. */
export async function workerUrl(a: Account, script: string) {
  const sub = str(obj(await a.call("GET", "/workers/subdomain"))
    ["subdomain"]);
  await a.call("POST", `/workers/scripts/${script}/subdomain`,
    { enabled: true });
  return `https://${script}.${sub}.workers.dev`;
}

export async function workerVersion(a: Account, script: string) {
  const r = await a.find(`/workers/scripts/${script}/deployments`);
  const top = obj(arr(obj(r)["deployments"])[0]);
  return str(obj(arr(top["versions"])[0])["version_id"]) || undefined;
}

export const restoreWorker = (a: Account, script: string, version: string) =>
  a.call("POST", `/workers/scripts/${script}/deployments`, {
    strategy: "percentage",
    versions: [{ version_id: version, percentage: 100 }] });

/** Attaches the domain once; the host says when its DNS is right. */
export async function ensureDomain(a: Account, project: string,
  name: string) {
  const path = `/pages/projects/${project}/domains`;
  const had = arr(await a.call("GET", path)).map(obj)
    .find((d) => d["name"] === name);
  return str(obj(had ?? await a.call("POST", path, { name }))["status"]);
}
