// Vercel through its REST API and a team-scoped token. A preview
// deployment is staging; a production deployment is live; rollback
// promotes the deployment that was live before.
import type { Backup, HostAdapter, Probe } from "../adapter";
import { HostError } from "../adapter";
import { arr, b64, callJson, obj, str } from "../api";
import type { Http } from "../http";

export type VercelOptions = {
  facts: Record<string, string>; secret: string; http: Http;
};
const BASE = "https://api.vercel.com";

export function vercelAdapter(o: VercelOptions): HostAdapter {
  const team = `teamId=${encodeURIComponent(o.facts["teamId"] ?? "")}`;
  const name = o.facts["projectName"] ?? "";
  const headers = { authorization: `Bearer ${o.secret}`,
    "content-type": "application/json" };
  const get = (p: string) => callJson(o.http, { method: "GET",
    url: `${BASE}${p}${p.includes("?") ? "&" : "?"}${team}`, headers });
  const post = (p: string, b: object = {}) => callJson(o.http,
    { method: "POST", url: `${BASE}${p}${p.includes("?") ? "&" : "?"}${team}`,
      headers, body: JSON.stringify(b) });
  const liveRef = async () => str(obj(arr((await get(
    `/v6/deployments?projectId=${name}&target=production&state=READY`
    + "&limit=1"))["deployments"])[0])["uid"]);
  return {
    type: "vercel",
    async probe(): Promise<Probe> {
      await get("/v2/user");
      await get(`/v9/projects/${encodeURIComponent(name)}`);
      return { state: "ok", platform: "vercel", missing: [], broad: false };
    },
    async backup(): Promise<Backup> {
      const ref = await liveRef();
      return { files: [], liveRef: ref,
        notes: [ref ? `live deployment ${ref} is the restore point`
          : "no earlier deployment: this is a first launch"],
        limits: ["Vercel keeps every deployment; the restore point is the "
          + "deployment now live"] };
    },
    async deploy(files, target) {
      const r = await post("/v13/deployments", { name, project: name,
        ...(target === "live" ? { target: "production" } : {}),
        files: files.map((f) => ({ file: f.path, encoding: "base64",
          data: b64(f.bytes) })),
        projectSettings: { framework: null } });
      const id = str(r["id"]);
      if (!id) throw new HostError("bad-answer", "no deployment id");
      return { id, target, created: files.map((f) => f.path),
        url: `https://${str(r["url"])}` };
    },
    async rollback(r) {
      const to = r.backup.liveRef;
      if (!to) throw new HostError("refused-by-host", "a first launch has "
        + "no earlier deployment; the pre-launch backup is the baseline");
      await post(`/v9/projects/${encodeURIComponent(name)}/promote/${to}`);
    },
  };
}
