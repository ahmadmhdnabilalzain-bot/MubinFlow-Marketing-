// A stand-in for the Cloudflare API and for the addresses it serves:
// accounts, Pages projects and deployments, Worker scripts with their
// versions, D1 (real SQL), KV and custom domains. The form Worker that
// answers is the package's own, built from the uploaded configuration.
import { createSiteWorker, type Env } from "../src/adapters/cloudflare-site";
import type { Http, HttpRequest, HttpResponse } from "../src/http";
import { headerRules } from "../src/launch/pages-worker";
import { emptyD1, fakeKv } from "./fake-d1";

type Script = { code: string; bindings: Record<string, any>;
  version: string };
type Project = { deployments: Map<string, Map<string, Uint8Array>>;
  live?: string | undefined; services: Record<string, string>;
  domains: string[] };

const enc = (s: string) => new TextEncoder().encode(s);
const text = (b?: Uint8Array) => new TextDecoder().decode(b);
const out = (status: number, body: string | Uint8Array,
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers, body: typeof body === "string" ? enc(body) : body });
const good = (result: unknown) =>
  out(200, JSON.stringify({ success: true, result }));
const missing = () => out(404, JSON.stringify({ success: false }));
const blob = async (f: FormData, k: string) =>
  new Uint8Array(await (f.get(k) as Blob).arrayBuffer());
const host = (u: URL) => u.host;

export function fakeCloudflare() {
  const calls: string[] = [], mailed: unknown[] = [];
  const dbs = new Map<string, { name: string;
    db: Awaited<ReturnType<typeof emptyD1>> }>();
  const kv = new Map<string, ReturnType<typeof fakeKv>>();
  const scripts = new Map<string, Script>();
  const versions = new Map<string, Script>();
  const crons = new Set<string>();
  const projects = new Map<string, Project>();
  const notes = new Map<string, string>();
  const previews = new Set<string>();
  const assets = new Map<string, Uint8Array>();
  const dns = new Set<string>();
  const fail: { on?: ((r: HttpRequest) => boolean) | undefined } = {};
  /** What an account key may not open: API paths, and dead tokens. */
  const deny = { paths: new Set<string>(), tokens: new Set<string>() };
  let n = 0;
  const id = (p: string) => `${p}-${++n}`;

  const envOf = (s: Script): Env => {
    const b = s.bindings;
    const env: Record<string, unknown> = {};
    for (const x of Object.values(b)) {
      if (x.type === "d1") env[x.name] = dbs.get(x.id)!.db;
      else if (x.type === "kv_namespace") env[x.name] =
        kv.get(x.namespace_id);
      else if (x.type === "ratelimit") env[x.name] = {
        limit: async () => ({ success: true }) };
      else if (x.type === "send_email") env[x.name] = {
        send: async (m: unknown) => { mailed.push(m); return {}; } };
      else env[x.name] = x.text;
    }
    return env as unknown as Env;
  };
  const workerOf = (s: Script) => createSiteWorker(
    JSON.parse(s.code.split("//CONFIG:")[1]!));
  const toResponse = async (r: Response) => {
    const headers: Record<string, string> = {};
    r.headers.forEach((v, k) => { headers[k] = v; });
    return out(r.status, new Uint8Array(await r.arrayBuffer()), headers);
  };

  async function asset(files: Map<string, Uint8Array>, path: string) {
    const at = path.endsWith("/") ? `${path}index.html` : path;
    const body = files.get(at.slice(1));
    const headers: Record<string, string> = {};
    for (const [p, list] of headerRules(text(files.get("_headers")))) {
      const re = new RegExp(`^${p.replace(/[.]/g, "\\.")
        .replace(/\*/g, ".*")}$`);
      if (re.test(path)) for (const [k, v] of list) {
        headers[k!.toLowerCase()] = v!;
      }
    }
    return body ? new Response(body as BodyInit, { headers })
      : new Response("not found", { status: 404 });
  }

  async function page(p: Project, r: HttpRequest) {
    const files = p.live ? p.deployments.get(p.live)! : undefined;
    if (!files) return missing();
    const url = new URL(r.url);
    const req = new Request(r.url, { method: r.method, headers: r.headers,
      ...(r.body ? { body: r.body as BodyInit } : {}) });
    const routes = JSON.parse(text(files.get("_routes.json")) || "{}");
    const all = routes.include?.[0] === "/*";
    if (!files.has("_worker.js")
      || (!all && !url.pathname.startsWith("/api/"))) {
      return toResponse(await asset(files, url.pathname));
    }
    const mod = await import("data:text/javascript;base64," + Buffer.from(
      `${text(files.get("_worker.js"))}//${p.live}`).toString("base64"));
    const form = p.services["FORM"];
    return toResponse(await mod.default.fetch(req, {
      ASSETS: { fetch: (q: Request) => asset(files,
        new URL(q.url).pathname) },
      ...(form ? { FORM: { fetch: (q: Request) => {
        const s = scripts.get(form)!;
        return workerOf(s).fetch(q, envOf(s));
      } } } : {}) }));
  }

  async function served(r: HttpRequest) {
    const url = new URL(r.url);
    if (host(url).endsWith(".team.workers.dev")) {
      const s = scripts.get(host(url).split(".")[0]!);
      if (!s) return missing();
      return toResponse(await workerOf(s).fetch(new Request(r.url,
        { method: r.method, headers: r.headers }), envOf(s)));
    }
    for (const [name, p] of projects) {
      if (host(url) === `${name}.pages.dev`
        || (dns.has(host(url)) && p.domains.includes(host(url)))) {
        return page(p, r);
      }
    }
    throw new Error(`no such host: ${host(url)}`);
  }

  async function workers(r: HttpRequest, path: string) {
    const [, , , name = "", tail] = path.split("/");
    if (path === "/workers/subdomain") return good({ subdomain: "team" });
    if (tail === "schedules") { crons.add(name); return good({}); }
    if (tail === "subdomain") return good({});
    if (tail === "deployments") {
      const s = scripts.get(name);
      if (!s) return missing();
      if (r.method === "POST") scripts.set(name, versions.get(
        JSON.parse(r.body as string).versions[0].version_id)!);
      return good({ deployments: [{ versions: [
        { version_id: scripts.get(name)!.version }] }] });
    }
    const form = r.body as FormData;
    const meta = JSON.parse(text(await blob(form, "metadata")));
    const s = { code: text(await blob(form, "worker.js")),
      version: id("v"), bindings: Object.fromEntries(meta.bindings.map(
        (b: { name: string }) => [b.name, b])) };
    scripts.set(name, s);
    versions.set(s.version, s);
    return good({});
  }

  async function pages(r: HttpRequest, path: string) {
    const [, , , name = "", tail, dep, verb] = path.split("/");
    if (!name && r.method === "GET") return good(
      [...projects.keys()].map((n) => ({ name: n })));
    if (!name) {
      const b = JSON.parse(r.body as string);
      projects.set(b.name, { deployments: new Map(), services: {},
        domains: [] });
      return good({ subdomain: `${b.name}.pages.dev` });
    }
    const p = projects.get(name);
    if (!p) return missing();
    if (!tail) {
      if (r.method === "PATCH") for (const [k, v] of Object.entries<any>(
        JSON.parse(r.body as string).deployment_configs.production
          .services)) p.services[k] = v.service;
      return good({ subdomain: `${name}.pages.dev`,
        canonical_deployment: p.live ? { id: p.live, deployment_trigger:
          { metadata: { commit_message: notes.get(p.live) } } } : null });
    }
    if (tail === "upload-token") return good({ jwt: "upload-jwt" });
    if (tail === "domains") {
      if (r.method === "POST") p.domains.push(
        JSON.parse(r.body as string).name);
      return good(p.domains.map((d) => ({ name: d,
        status: dns.has(d) ? "active" : "pending" })));
    }
    if (verb === "rollback") { p.live = dep; return good({ id: dep }); }
    if (r.method === "GET") return good([...p.deployments.keys()]
      .filter((d) => !previews.has(d)).reverse().map((id) => ({ id,
        environment: "production", deployment_trigger:
          { metadata: { commit_message: notes.get(id) } } })));
    const form = r.body as FormData;
    const files = new Map<string, Uint8Array>();
    for (const [at, key] of Object.entries<string>(
      JSON.parse(form.get("manifest") as string))) {
      files.set(at.slice(1), assets.get(key)!);
    }
    for (const k of ["_headers", "_worker.js", "_routes.json"]) {
      if (form.has(k)) files.set(k, await blob(form, k));
    }
    const d = id("dep");
    p.deployments.set(d, files);
    notes.set(d, String(form.get("commit_message") ?? ""));
    if (form.get("branch") === "staging") previews.add(d);
    p.live = d;
    return good({ id: d, url: `https://${d}.${name}.pages.dev` });
  }

  function refusal(r: HttpRequest, path: string) {
    const auth = r.headers?.["authorization"]
      ?? r.headers?.["Authorization"] ?? "";
    if (deny.tokens.has(auth.replace(/^Bearer /, ""))) {
      return out(401, JSON.stringify({ success: false }));
    }
    return [...deny.paths].some((p) => path.startsWith(p))
      ? out(403, JSON.stringify({ success: false })) : undefined;
  }

  async function api(r: HttpRequest): Promise<HttpResponse> {
    const url = new URL(r.url);
    const body = typeof r.body === "string" ? JSON.parse(r.body) : {};
    if (url.pathname.includes("/pages/assets/")) {
      if (url.pathname.endsWith("check-missing")) return good(
        body.hashes.filter((h: string) => !assets.has(h)));
      if (url.pathname.endsWith("upload")) for (const f of body) {
        assets.set(f.key, new Uint8Array(Buffer.from(f.value, "base64")));
      }
      return good(true);
    }
    const path = url.pathname.replace(/^\/client\/v4\/accounts\/[^/]+/, "");
    const refused = refusal(r, path);
    if (refused) return refused;
    if (path === "/workers/scripts" && r.method === "GET") return good(
      [...scripts.keys()].map((id) => ({ id })));
    if (path.startsWith("/workers/")) return workers(r, path);
    if (path.startsWith("/pages/")) return pages(r, path);
    if (path === "/storage/kv/namespaces") {
      if (r.method === "GET") return good([...kv.keys()].map((k) => ({
        id: k, title: k.split("#")[0] })));
      const key = `${body.title}#${id("kv")}`;
      kv.set(key, fakeKv());
      return good({ id: key });
    }
    if (path === "/d1/database") {
      if (r.method === "GET") return good([...dbs].map(([uuid, d]) =>
        ({ uuid, name: d.name })));
      const uuid = id("db");
      dbs.set(uuid, { name: body.name, db: await emptyD1() });
      return good({ uuid });
    }
    const q = /^\/d1\/database\/([^/]+)\/query$/.exec(path);
    if (q) { dbs.get(q[1]!)!.db.sql(body.sql); return good([]); }
    return missing();
  }

  const http: Http = async (r) => {
    calls.push(`${r.method} ${r.url}`);
    if (fail.on?.(r)) return out(500, JSON.stringify({ success: false }));
    return r.url.startsWith("https://api.cloudflare.com/") ? api(r)
      : served(r);
  };
  /** The hourly job of every script that has one. */
  const tick = async () => {
    for (const name of crons) {
      const s = scripts.get(name)!;
      await workerOf(s).scheduled({}, envOf(s));
    }
  };
  /** A release the client publishes to their own project. */
  const byClient = (project: string, words: string) => {
    const p = projects.get(project)!, d = id("dep");
    p.deployments.set(d, new Map([["index.html", enc(words)]]));
    p.live = d;
    return d;
  };
  return { byClient, http, calls, mailed,
    dns, deny, fail, tick, scripts, projects, dbs };
}
