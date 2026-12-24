// Vercel through its REST API and a team-scoped token (paths as
// openapi.vercel.sh publishes them). A preview deployment is staging; a
// production deployment is live; rollback is Vercel's own rollback to
// the deployment that was the current production one before.
import { createHash } from "node:crypto";
import type { Backup, HostAdapter, Probe } from "../adapter";
import { HostError } from "../adapter";
import { arr, call, callJson, obj, str } from "../api";
import { restoreRelease, type Releases } from "./releases";
import { type Http, json } from "../http";

export type VercelOptions = {
  facts: Record<string, string>; secret: string; http: Http;
  sleep?: (ms: number) => Promise<void>;
};
const BASE = "https://api.vercel.com";
const bare = (h: string) => h.toLowerCase().replace(/^www\./, "");
const WAITING = ["QUEUED", "BUILDING", "INITIALIZING"];

/** Whether a ready production deployment ever served production, by the
 * published `readySubstate`: STAGED never did; PROMOTED did, and keeps
 * the value after a newer one takes over; ROLLING serves a part. */
function served(d: Record<string, unknown>): boolean {
  const s = str(d["readySubstate"]);
  if (!["STAGED", "ROLLING", "PROMOTED"].includes(s)) throw new HostError(
    "bad-answer", "Vercel did not say whether a release of yours was live");
  return s !== "STAGED";
}

export function vercelAdapter(o: VercelOptions): HostAdapter {
  const team = `?teamId=${encodeURIComponent(o.facts["teamId"] ?? "")}`;
  const name = o.facts["projectName"] ?? "";
  const headers = { authorization: `Bearer ${o.secret}`,
    "content-type": "application/json" };
  const url = (p: string) => `${BASE}${p}${team}`;
  const get = (p: string) =>
    callJson(o.http, { method: "GET", url: url(p), headers });
  const project = () => get(`/v9/projects/${encodeURIComponent(name)}`);
  /** Files go up by digest, so no file is too large for the call. */
  const upload = async (bytes: Uint8Array) => {
    const sha = createHash("sha1").update(bytes).digest("hex");
    await call(o.http, { method: "POST", url: url("/v2/files"),
      body: bytes, headers: { ...headers, "x-vercel-digest": sha,
        "content-type": "application/octet-stream",
        "content-length": String(bytes.length) } });
    return { sha, size: bytes.length };
  };
  const current = async () => {
    const p = await project();
    // a field that is not there says nothing: it is not "no site"
    if (!("targets" in p)) throw new HostError("bad-answer",
      "Vercel did not say which deployment serves production");
    return str(obj(obj(p["targets"])["production"])["id"]);
  };
  const deployment = (id: string) => get(`/v13/deployments/${id}`);
  const marked = async (id: string, mark: string) =>
    str(obj((await deployment(id))["meta"])["mfMark"]) === mark;
  const asRolled = () => callJson(o.http, { method: "GET", headers,
    url: `${url(`/v9/projects/${encodeURIComponent(name)}`)
    }&rollbackInfo=true` });
  const releases: Releases = {
    current, marked,
    // on Hobby only the release just before the live one: a live one that
    // was itself rolled back to has an older one than that behind it
    async beyond(to) {
      const p = await asRolled();
      const live = obj(obj(p["targets"])["production"]);
      const asked = obj(p["lastAliasRequest"]);
      return live["plan"] === "hobby" && asked["type"] === "rollback"
        && asked["toDeploymentId"] === live["id"] && to !== live["id"];
    },
    /** Our own waiting production builds, whether or not we were told
     * their id: a stop may have left one we never heard of. */
    async cancelOurs(made, mark, keptRef) {
      const since = keptRef
        ? Number((await deployment(keptRef))["createdAt"] ?? 0) : 0;
      const projectId = str((await project())["id"]);
      const listed = arr((await callJson(o.http, { method: "GET", headers,
        url: `${url("/v7/deployments")}&${new URLSearchParams({ projectId,
          target: "production", state: WAITING.join(","),
          since: String(since) })}` }))["deployments"]).map(obj);
      const ours = listed.filter((d) => mark !== undefined
        && str(obj(d["meta"])["mfMark"]) === mark).map((d) => str(d["uid"]));
      const told = made && WAITING.includes(str(
        (await deployment(made))["readyState"]));
      const waiting = new Set([...ours, ...(told ? [made] : [])]);
      for (const id of waiting) {
        await call(o.http, { method: "PATCH", headers,
          url: url(`/v12/deployments/${id}/cancel`) });
      }
      return waiting.size;
    },
    // `to` served production before: Vercel does not promote such a one
    // again, it is rolled back to (which stops auto-assignment there)
    async promote(to) {
      const projectId = str((await project())["id"]);
      await call(o.http, { method: "POST", headers,
        url: url(`/v1/projects/${projectId}/rollback/${to}`) });
    },
    // the host says what served when our call was taken
    async watch(to, ours) {
      return async () => {
        const p = await asRolled();
        const asked = obj(p["lastAliasRequest"]);
        const from = str(asked["fromDeploymentId"]);
        if (str(asked["toDeploymentId"]) !== to || !from || from === ours.id
          || (ours.mark && await marked(from, ours.mark))) return "";
        return from;
      };
    },
  };
  const self: HostAdapter = {
    type: "vercel",
    async probe(): Promise<Probe> {
      await get("/v2/user");
      await project();
      return { state: "ok", platform: "vercel", missing: [], broad: false };
    },
    async servesDomain(domain) {
      const d = await get(
        `/v9/projects/${encodeURIComponent(name)}/domains`);
      return arr(d["domains"]).map(obj).some((x) => x["verified"] !== false
        && bare(str(x["name"])) === bare(domain));
    },
    async backup(): Promise<Backup> {
      // what serves production now, not the newest build that is ready
      const ref = await current();
      return { files: [], liveRef: ref,
        notes: [ref ? `deployment ${ref} is the restore point`
          : "no earlier deployment: this is a first launch"],
        limits: ["Vercel keeps every deployment; the restore point is the "
          + "deployment now live"] };
    },
    async deploy(files, target, created, mark) {
      const sent = [];
      for (const f of files) {
        sent.push({ file: f.path, ...await upload(f.bytes) });
      }
      const r = await callJson(o.http, { method: "POST", headers,
        url: url("/v13/deployments"), body: JSON.stringify({ name,
          project: name, files: sent,
          ...(target === "live" ? { target: "production" } : {}),
          projectSettings: { framework: null },
          ...(mark ? { meta: { mfMark: mark } } : {}) }) });
      const id = str(r["id"]);
      if (!id) throw new HostError("bad-answer", "no deployment id");
      created?.(id);
      return { id, target, created: files.map((f) => f.path),
        url: `https://${str(r["url"])}` };
    },
    rollback: (r) => restoreRelease(releases, r, o.sleep),
  };
  type Node = { name?: unknown; type?: unknown; uid?: unknown;
    children?: unknown };
  const flat = (nodes: unknown, dir: string): { path: string;
    sha1: string }[] => arr(nodes).flatMap((n) => {
    const x = obj(n) as Node, path = `${dir}${str(x.name)}`;
    return x.type === "directory" ? flat(x.children, `${path}/`)
      : [{ path, sha1: str(x.uid) }];
  });
  self.releases = {
    upload: (files, mark) => self.deploy(files, "staging", undefined, mark),
    async ready(id) {
      const state = str((await deployment(id))["readyState"]);
      return state === "READY" ? "ready"
        : WAITING.includes(state) ? "waiting" : "failed";
    },
    current, marked, promote: releases.promote, watch: releases.watch,
    // this one answers with a list, not an object
    files: async (id) => flat(json(await call(o.http, { method: "GET",
      headers, url: url(`/v6/deployments/${id}/files`) })), ""),
    // counted from our upload: theirs may become live after our last
    // read and before our one call, so before ours was made
    async newer(id, mark, since = id) {
      const ours = Number((await deployment(since))["createdAt"] ?? 0);
      // what became theirs to choose after ours was ready is left as it is
      const end = Number((await deployment(id))["ready"] ?? Infinity);
      const p = await asRolled();
      const projectId = str(p["id"]);
      // an older one they promoted or rolled back to while ours was built
      const asked = obj(p["lastAliasRequest"]);
      const at = Number(asked["requestedAt"] ?? 0);
      const to = str(asked["toDeploymentId"]);
      const chosen = to && to !== id && at >= ours && at <= end
        && !["failed", "skipped"].includes(str(asked["jobStatus"]))
        ? [{ uid: to, at }] : [];
      const listed = arr((await callJson(o.http, { method: "GET", headers,
        url: `${url("/v7/deployments")}&${new URLSearchParams({ projectId,
          target: "production", state: "READY" })}` }))["deployments"]);
      const built = listed.map(obj).filter((d) => str(d["uid"]) !== id
        && str(obj(d["meta"])["mfMark"]) !== mark
        && Number(d["ready"] ?? 0) >= ours && Number(d["ready"] ?? 0) <= end
        && served(d))
        .map((d) => ({ uid: str(d["uid"]), at: Number(d["ready"]) }));
      return [...new Set([...chosen, ...built]
        .sort((a, b) => b.at - a.at).map((d) => d.uid))];
    },
    // as after a rollback there: a new one is built and never served
    async unfit() {
      return (await project())["autoAssignCustomDomains"] === false
        ? { code: "domains-not-assigned" as const, why: "Vercel no longer "
          + "puts a new release on your domain by itself, as happens after "
          + "a rollback there. It is turned on again in your Vercel project "
          + "by promoting a release" } : null;
    },
    /** The published promote call takes only a production deployment,
     * so the preview we checked is built again as one: one call. */
    async goLive(id, mark) {
      const r = await callJson(o.http, { method: "POST", headers,
        url: url("/v13/deployments"), body: JSON.stringify({ name,
          project: name, deploymentId: id, target: "production",
          meta: { mfMark: mark } }) });
      if (!str(r["id"])) throw new HostError("bad-answer",
        "no deployment id");
      return str(r["id"]);
    },
  };
  return self;
}
