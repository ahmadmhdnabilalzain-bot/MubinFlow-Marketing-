// Vercel through its REST API and a team-scoped token (paths as
// openapi.vercel.sh publishes them). A preview deployment is staging; a
// production deployment is live; rollback promotes the deployment that
// was the project's current production one before.
import { createHash } from "node:crypto";
import type { Backup, HostAdapter, Probe } from "../adapter";
import { HostError } from "../adapter";
import { arr, call, callJson, obj, str } from "../api";
import type { Http } from "../http";

export type VercelOptions = {
  facts: Record<string, string>; secret: string; http: Http;
};
const BASE = "https://api.vercel.com";
const bare = (h: string) => h.toLowerCase().replace(/^www\./, "");
const WAITING = ["QUEUED", "BUILDING", "INITIALIZING"];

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
  return {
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
      const ref = str(obj(obj((await project())["targets"])
        ["production"])["id"]);
      return { files: [], liveRef: ref,
        notes: [ref ? `deployment ${ref} is the restore point`
          : "no earlier deployment: this is a first launch"],
        limits: ["Vercel keeps every deployment; the restore point is the "
          + "deployment now live"] };
    },
    async deploy(files, target) {
      const sent = [];
      for (const f of files) {
        sent.push({ file: f.path, ...await upload(f.bytes) });
      }
      const r = await callJson(o.http, { method: "POST", headers,
        url: url("/v13/deployments"), body: JSON.stringify({ name,
          project: name, files: sent,
          ...(target === "live" ? { target: "production" } : {}),
          projectSettings: { framework: null } }) });
      const id = str(r["id"]);
      if (!id) throw new HostError("bad-answer", "no deployment id");
      return { id, target, created: files.map((f) => f.path),
        url: `https://${str(r["url"])}` };
    },
    async rollback(r) {
      const id = r.deployed.id;
      const to = r.backup.liveRef;
      // one still waiting to build must not go live after the restore
      try {
        if (id && WAITING.includes(str(
          (await get(`/v13/deployments/${id}`))["readyState"]))) {
          await call(o.http, { method: "PATCH", headers,
            url: url(`/v12/deployments/${id}/cancel`) });
        }
      } catch (e) { if (to) throw e; }
      if (!to) throw new HostError("no-earlier-version",
        "a first launch has no earlier deployment");
      const p = await project();
      if (str(obj(obj(p["targets"])["production"])["id"]) === to) return;
      const projectId = str(p["id"]);
      await call(o.http, { method: "POST", headers,
        url: url(`/v10/projects/${projectId}/promote/${to}`) });
    },
  };
}
