// Stand-ins for Netlify and Vercel on this machine, as their published
// specifications have them; anything else is refused.
import { createHash } from "node:crypto";
import type { Http, HttpRequest, HttpResponse } from "../src/http";
import { NETLIFY, outside, VERCEL } from "./provider-specs";

const out = (status: number, v: unknown = {},
  headers: Record<string, string> = {}): HttpResponse => ({ status,
  headers, body: typeof v === "string" || v instanceof Uint8Array
    ? Buffer.from(v as string) : Buffer.from(JSON.stringify(v)) });
const fields = (r: HttpRequest) => typeof r.body === "string"
  && r.body.startsWith("{") ? Object.keys(JSON.parse(r.body)) : [];

type Files = Map<string, Buffer>;
export function fakePlatform(kind: "netlify" | "vercel", domain: string) {
  const deploys = new Map<string, Files>([["old",
    new Map([["index.html", Buffer.from("<html>OLD")]])]]);
  const blobs = new Map<string, Buffer>();
  const state = { live: "old" as string, domains: [domain],
    building: false, stale: false, cancelled: [] as string[],
    queued: new Set<string>(), made: new Map<string, number>([["old", 1]]),
    dies: false,
    promoteFails: false, refused: [] as string[], n: 0 };
  const site = (path: string): HttpResponse => {
    const files = deploys.get(state.stale ? "old" : state.live);
    const name = path.endsWith("/") ? `${path}index.html` : path;
    const got = files?.get(decodeURIComponent(name.slice(1)));
    return got ? out(200, got) : out(404, "not here");
  };
  const fresh = () => {
    const id = `dpl${++state.n}`;
    deploys.set(id, new Map());
    state.made.set(id, 100 + state.n);
    if (state.building) state.queued.add(id);
    return id;
  };
  const netlify = (r: HttpRequest, u: URL): HttpResponse => {
    const p = u.pathname.slice("/api/v1".length).split("/");
    if (r.method === "POST" && p.at(-1) === "deploys") {
      const b = JSON.parse(String(r.body)) as { draft: boolean;
        files: Record<string, string> };
      const id = fresh();
      if (!b.draft && !state.building) state.live = id;
      return out(200, { id, deploy_ssl_url: "https://draft.example",
        required: Object.values(b.files) });
    }
    if (r.method === "PUT") {
      const name = u.pathname.split("/files/")[1]!.split("/")
        .map(decodeURIComponent).join("/");
      deploys.get(p[2]!)!.set(name, Buffer.from(r.body as Uint8Array));
      return out(200);
    }
    if (p.at(-1) === "cancel") {
      state.cancelled.push(p[2]!);
      return out(201);
    }
    if (p.at(-1) === "restore") {
      if (state.promoteFails) return out(500);
      state.live = p[4]!;
      return out(201);
    }
    if (p[1] === "deploys") {
      return out(200, { state: state.building ? "enqueued" : "ready" });
    }
    return out(200, { name: "s", custom_domain: state.domains[0] ?? null,
      domain_aliases: state.domains.slice(1),
      published_deploy: { id: state.live } });
  };
  const vercel = (r: HttpRequest, u: URL): HttpResponse => {
    const p = u.pathname.split("/").slice(2);
    if (u.pathname === "/v2/files") {
      const sha = r.headers["x-vercel-digest"]!;
      const bytes = Buffer.from(r.body as Uint8Array);
      if (createHash("sha1").update(bytes).digest("hex") !== sha) {
        return out(400);
      }
      blobs.set(sha, bytes);
      return out(200);
    }
    if (r.method === "POST" && u.pathname === "/v13/deployments") {
      const b = JSON.parse(String(r.body)) as { target?: string;
        files: { file: string; sha: string }[] };
      const id = fresh();
      for (const f of b.files) {
        const got = blobs.get(f.sha);
        if (!got) return out(400, "missing_files");
        deploys.get(id)!.set(f.file, got);
      }
      if (b.target === "production" && !state.building) state.live = id;
      return out(200, { id, url: "x.vercel.example" });
    }
    if (p[0] === "deployments" && r.method === "PATCH") {
      state.cancelled.push(p[1]!);
      state.queued.delete(p[1]!);
      return out(200);
    }
    if (u.pathname === "/v7/deployments") {
      const since = Number(u.searchParams.get("since") ?? 0);
      return out(200, { deployments: [...state.queued]
        .filter((id) => state.made.get(id)! > since)
        .map((uid) => ({ uid })) });
    }
    if (p[0] === "deployments") return out(200, {
      readyState: state.queued.has(p[1]!) ? "QUEUED" : "READY",
      createdAt: state.made.get(p[1]!) });
    if (p[2] === "promote") {
      if (state.promoteFails) return out(500);
      state.live = p[3]!;
      return out(201, "");
    }
    if (p[2] === "domains") return out(200, { domains: state.domains
      .map((name) => ({ name, verified: true })) });
    return u.pathname === "/v2/user" ? out(200, { user: {} })
      : out(200, { id: "prj_1", targets: { production:
        { id: state.live } } });
  };
  const api = kind === "netlify" ? "api.netlify.com" : "api.vercel.com";
  const http: Http = async (r) => {
    const u = new URL(r.url);
    if (u.hostname !== api) return site(u.pathname);
    const bad = outside(kind === "netlify" ? NETLIFY : VERCEL, r.method,
      u, fields(r));
    if (bad) {
      state.refused.push(bad);
      return out(404, bad);
    }
    return (kind === "netlify" ? netlify : vercel)(r, u);
  };
  return { http, state, deploys,
    live: (file = "index.html") => deploys.get(state.live)!.get(file)
      ?.toString() };
}
