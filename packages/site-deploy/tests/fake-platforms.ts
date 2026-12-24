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
    dies: false, titles: new Map<string, string>(),
    metas: new Map<string, object>(),
    /** Reads of the project before a promote shows; -1: never. */
    promoteDelay: 0, promoting: undefined as
      { to: string; left: number } | undefined,
    promoteFails: false, refused: [] as string[], n: 0,
    /** Preview addresses answer 401, as behind the host's login. */
    guarded: false, listed: 0, altered: false,
    ready: new Map<string, number>(),
    /** Netlify's `published_at`; Vercel's `readySubstate`. */
    published: new Map<string, number>([["old", 1]]),
    substate: new Map<string, string>([["old", "PROMOTED"]]),
    /** Vercel: off after a rollback there, on again by a promote. */
    autoAssign: true, asked: null as object | null,
    /** Netlify: the client locked the published deploy. */
    locked: false,
    /** Vercel: the team's plan. */
    plan: "pro" as "hobby" | "pro" };
  const when = (n?: number) => n === undefined ? null
    : new Date(n * 1000).toISOString();
  const goes = (id: string) => {
    state.live = id;
    state.published.set(id, 100 + ++state.n);
    state.substate.set(id, "PROMOTED");
  };
  const theirs = new Set<string>();
  const site = (path: string, id?: string): HttpResponse => {
    if (id && state.guarded) return out(401);
    const files = deploys.get(id ?? (state.stale ? "old" : state.live));
    const name = path.endsWith("/") ? `${path}index.html` : path;
    const got = files?.get(decodeURIComponent(name.slice(1)));
    return got ? out(200, got) : out(404, "not here");
  };
  const fresh = () => {
    const id = `dpl${++state.n}`;
    deploys.set(id, new Map());
    state.made.set(id, 100 + state.n);
    state.ready.set(id, 100 + state.n);
    if (state.building) state.queued.add(id);
    return id;
  };
  const netlify = (r: HttpRequest, u: URL): HttpResponse => {
    const p = u.pathname.slice("/api/v1".length).split("/");
    if (r.method === "POST" && p.at(-1) === "deploys") {
      const b = JSON.parse(String(r.body)) as { draft: boolean;
        files: Record<string, string> };
      const id = fresh();
      state.titles.set(id, u.searchParams.get("title") ?? "");
      if (!b.draft && !state.building && !state.locked) goes(id);
      return out(200, { id, deploy_ssl_url: `https://${id}.preview.example`,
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
      state.queued.delete(p[2]!);
      return out(201);
    }
    if (p.at(-1) === "restore") {
      if (state.promoteFails) return out(500);
      goes(p[4]!);
      return out(201);
    }
    if (p.at(-1) === "deploys") return out(200, [...deploys.keys()]
      .map((id) => ({ id, title: state.titles.get(id) ?? "",
        published_at: when(state.published.get(id)),
        state: state.queued.has(id) ? "enqueued" : "ready" })));
    if (p[1] === "deploys") {
      return out(200, { state: state.queued.has(p[2]!) ? "enqueued"
        : "ready", created_at: when(state.made.get(p[2]!)),
        published_at: when(state.published.get(p[2]!)),
        title: state.titles.get(p[2]!) ?? "" });
    }
    return out(200, { name: "s", custom_domain: state.domains[0] ?? null,
      domain_aliases: state.domains.slice(1),
      published_deploy: { id: state.live, locked: state.locked } });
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
        files: { file: string; sha: string }[]; deploymentId?: string };
      const id = fresh();
      state.metas.set(id, (b as { meta?: object }).meta ?? {});
      for (const [k, v] of deploys.get(b.deploymentId ?? "") ?? []) {
        deploys.get(id)!.set(k, v);
      }
      for (const f of b.files ?? []) {
        const got = blobs.get(f.sha);
        if (!got) return out(400, "missing_files");
        deploys.get(id)!.set(f.file, got);
      }
      if (b.target === "production") {
        state.substate.set(id, "STAGED");
        if (!state.building && state.autoAssign) goes(id);
      }
      return out(200, { id, url: `${id}.preview.example` });
    }
    if (p[0] === "deployments" && r.method === "PATCH") {
      state.cancelled.push(p[1]!);
      state.queued.delete(p[1]!);
      return out(200);
    }
    if (p[0] === "deployments" && p[2] === "files") {
      state.listed++;
      // as their file tree: names in folders, each with its sum
      const tree: { name: string; type: string; uid?: string;
        children?: unknown[] }[] = [];
      for (const [path, bytes] of deploys.get(p[1]!) ?? []) {
        let at = tree;
        const parts = path.split("/");
        for (const name of parts.slice(0, -1)) {
          let dir = at.find((x) => x.name === name);
          if (!dir) at.push(dir = { name, type: "directory", children: [] });
          at = dir.children as typeof tree;
        }
        at.push({ name: parts.at(-1)!, type: "file", uid: createHash("sha1")
          .update(state.altered ? "other" : bytes).digest("hex") });
      }
      return out(200, [{ name: "src", type: "directory", children: tree }]);
    }
    if (u.pathname === "/v7/deployments"
      && u.searchParams.get("state") === "READY") {
      return out(200, { deployments: [...deploys.keys()]
        .filter((id) => theirs.has(id) || id.startsWith("dpl"))
        .map((uid) => ({ uid, ready: state.ready.get(uid),
          createdAt: state.made.get(uid),
          readySubstate: state.substate.get(uid) ?? "STAGED",
          meta: state.metas.get(uid) ?? {} })) });
    }
    if (u.pathname === "/v7/deployments") {
      const since = Number(u.searchParams.get("since") ?? 0);
      return out(200, { deployments: [...state.queued]
        .filter((id) => state.made.get(id)! > since)
        .map((uid) => ({ uid, meta: state.metas.get(uid) ?? {} })) });
    }
    if (p[0] === "deployments") return out(200, {
      readyState: state.queued.has(p[1]!) ? "QUEUED" : "READY",
      createdAt: state.made.get(p[1]!), ready: state.ready.get(p[1]!),
      meta: state.metas.get(p[1]!) ?? {} });
    if (p[2] === "promote" || p[2] === "rollback") {
      if (state.promoteFails) return out(500);
      // one that served before is rolled back to, never promoted again
      if (p[2] === "promote" && state.substate.get(p[3]!) === "PROMOTED") {
        return out(409, "already promoted");
      }
      // answered before it is done, as the real one is
      state.promoting = { to: p[3]!, left: state.promoteDelay };
      state.asked = { type: p[2], toDeploymentId: p[3]!,
        fromDeploymentId: state.live, requestedAt: 100 + ++state.n,
        jobStatus: "succeeded" };
      // a promote assigns domains by itself again; a rollback stops it
      state.autoAssign = p[2] === "promote";
      if (state.promoteDelay === 0) goes(p[3]!);
      return out(201, "");
    }
    if (p[2] === "domains") return out(200, { domains: state.domains
      .map((name) => ({ name, verified: true })) });
    const going = state.promoting;
    if (going && going.left > 0 && --going.left === 0) {
      goes(going.to);
    }
    if (u.pathname === "/v2/user") return out(200, { user: {} });
    // only with `rollbackInfo=true`, as the published description says
    return out(200, { id: "prj_1", autoAssignCustomDomains:
      state.autoAssign, targets: { production: { id: state.live,
        plan: state.plan } },
    lastAliasRequest: u.searchParams.get("rollbackInfo") === "true"
      ? state.asked : null });
  };
  const api = kind === "netlify" ? "api.netlify.com" : "api.vercel.com";
  const http: Http = async (r) => {
    const u = new URL(r.url);
    if (u.hostname !== api) return site(u.pathname,
      /^(.*)\.preview\.example$/.exec(u.hostname)?.[1]);
    const bad = outside(kind === "netlify" ? NETLIFY : VERCEL, r.method,
      u, fields(r));
    if (bad) {
      state.refused.push(bad);
      return out(404, bad);
    }
    return (kind === "netlify" ? netlify : vercel)(r, u);
  };
  /** A production release the client makes themselves; `staged`: built
   * for production and deliberately not promoted. */
  const byClient = (words: string, staged = false) => {
    const id = `theirs${++state.n}`;
    deploys.set(id, new Map([["index.html", Buffer.from(words)]]));
    state.made.set(id, 100 + state.n);
    state.ready.set(id, 100 + state.n);
    theirs.add(id);
    if (staged || state.locked
      || (kind === "vercel" && !state.autoAssign)) {
      state.substate.set(id, "STAGED");
    } else goes(id);
    return id;
  };
  /** The client publishes a release that exists: on Vercel a promote,
   * or with `rollback` their way back, which also stops new releases
   * from taking the domain. Netlify has the one act, publishing. */
  const byClientChoice = (id: string,
    type: "promote" | "rollback" = "promote") => {
    state.asked = { type, toDeploymentId: id, fromDeploymentId: state.live,
      requestedAt: 100 + ++state.n, jobStatus: "succeeded" };
    state.autoAssign = type === "promote";
    goes(id);
  };
  return { http, state, deploys, byClient, byClientChoice,
    live: (file = "index.html") => deploys.get(state.live)!.get(file)
      ?.toString() };
}
