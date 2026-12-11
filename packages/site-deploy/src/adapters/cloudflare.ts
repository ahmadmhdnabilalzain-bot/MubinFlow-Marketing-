// Cloudflare Pages through the v4 API and a zone- and project-scoped
// token. A preview deployment (branch `staging`) is staging; the
// production branch is live; rollback uses the deployment rollback
// call. [unverified] The multipart shape of a direct upload was not
// read live; the recorded test pins what this sends.
import { createHash } from "node:crypto";
import type { Backup, HostAdapter, Probe } from "../adapter";
import { HostError } from "../adapter";
import { arr, callJson, obj, str } from "../api";
import type { Http } from "../http";

export type CloudflareOptions = {
  facts: Record<string, string>; secret: string; http: Http;
};
const BASE = "https://api.cloudflare.com/client/v4";

export function cloudflareAdapter(o: CloudflareOptions): HostAdapter {
  const acct = encodeURIComponent(o.facts["accountId"] ?? "");
  const proj = encodeURIComponent(o.facts["projectName"] ?? "");
  const auth = { authorization: `Bearer ${o.secret}` };
  const root = `${BASE}/accounts/${acct}/pages/projects/${proj}`;
  const get = async (url: string) => {
    const r = await callJson(o.http, { method: "GET", url, headers: auth });
    if (r["success"] !== true) throw new HostError("refused-by-host",
      "Cloudflare did not accept the request");
    return r;
  };
  return {
    type: "cloudflare",
    async probe(): Promise<Probe> {
      const v = await get(`${BASE}/accounts/${acct}/tokens/verify`);
      if (str(obj(v["result"])["status"]) !== "active") {
        return { state: "failed", platform: "cloudflare", missing: [],
          broad: false, why: "the token is not active" };
      }
      await get(root);
      return { state: "ok", platform: "cloudflare", missing: [],
        broad: false };
    },
    async backup(): Promise<Backup> {
      const r = await get(`${root}/deployments?per_page=1`);
      const ref = str(obj(arr(r["result"])[0])["id"]);
      return { files: [], liveRef: ref, limits: ["Pages keeps every "
        + "deployment; the restore point is the deployment now live"],
      notes: [ref ? `deployment ${ref} is the restore point`
        : "no earlier deployment: this is a first launch"] };
    },
    async deploy(files, target) {
      const manifest = Object.fromEntries(files.map((f) => [`/${f.path}`,
        createHash("sha256").update(f.bytes).digest("hex").slice(0, 32)]));
      const form = new FormData();
      form.set("manifest", JSON.stringify(manifest));
      form.set("branch", target === "live" ? "main" : "staging");
      for (const f of files) {
        form.set(f.path, new Blob([f.bytes as BlobPart]), f.path);
      }
      const r = await callJson(o.http, { method: "POST", headers: auth,
        url: `${root}/deployments`, body: form });
      const d = obj(r["result"]);
      if (!str(d["id"])) throw new HostError("bad-answer", "no id");
      return { id: str(d["id"]), target, url: str(d["url"]),
        created: files.map((f) => f.path) };
    },
    async rollback(r) {
      const to = r.backup.liveRef;
      if (!to) throw new HostError("refused-by-host", "a first launch has "
        + "no earlier deployment; the pre-launch backup is the baseline");
      await callJson(o.http, { method: "POST", headers: auth,
        url: `${root}/deployments/${to}/rollback` });
    },
  };
}
