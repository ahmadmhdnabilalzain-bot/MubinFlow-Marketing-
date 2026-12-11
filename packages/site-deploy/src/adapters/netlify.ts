// Netlify through its REST API and a personal access token. A draft
// deploy is staging; a published deploy is live; rollback restores
// the deploy that was live before.
import { createHash } from "node:crypto";
import type { Backup, HostAdapter, Probe } from "../adapter";
import { HostError } from "../adapter";
import { arr, call, callJson, obj, str } from "../api";
import type { Http } from "../http";

export type NetlifyOptions = {
  facts: Record<string, string>; secret: string; http: Http;
};
const BASE = "https://api.netlify.com/api/v1";

export function netlifyAdapter(o: NetlifyOptions): HostAdapter {
  const site = encodeURIComponent(o.facts["siteId"] ?? "");
  const headers = { authorization: `Bearer ${o.secret}`,
    "content-type": "application/json" };
  const get = (p: string) =>
    callJson(o.http, { method: "GET", url: `${BASE}${p}`, headers });
  return {
    type: "netlify",
    async probe(): Promise<Probe> {
      const s = await get(`/sites/${site}`);
      return { state: "ok", platform: "netlify", missing: [],
        broad: false, why: str(s["name"]) };
    },
    async backup(): Promise<Backup> {
      const rows = await call(o.http, { method: "GET", headers,
        url: `${BASE}/sites/${site}/deploys?per_page=1` });
      const first = obj(arr(JSON.parse(new TextDecoder()
        .decode(rows.body)))[0]);
      const ref = str(first["id"]);
      return { files: [], liveRef: ref, limits: ["Netlify keeps every "
        + "deploy; the restore point is the deploy now live"],
      notes: [ref ? `deploy ${ref} is the restore point`
        : "no earlier deploy: this is a first launch"] };
    },
    async deploy(files, target) {
      const sums = new Map(files.map((f) => [f.path, createHash("sha1")
        .update(f.bytes).digest("hex")]));
      const d = await callJson(o.http, { method: "POST", headers,
        url: `${BASE}/sites/${site}/deploys`,
        body: JSON.stringify({ draft: target === "staging",
          files: Object.fromEntries([...sums].map(([p, h]) =>
            [`/${p}`, h])) }) });
      const id = str(d["id"]);
      if (!id) throw new HostError("bad-answer", "no deploy id");
      const need = new Set(arr(d["required"]).map(String));
      for (const f of files) {
        if (!need.has(sums.get(f.path) ?? "")) continue;
        await call(o.http, { method: "PUT", body: f.bytes,
          url: `${BASE}/deploys/${id}/files/${f.path}`,
          headers: { ...headers,
            "content-type": "application/octet-stream" } });
      }
      return { id, target, created: files.map((f) => f.path),
        url: str(d["deploy_ssl_url"]) || str(d["ssl_url"]) };
    },
    async rollback(r) {
      const to = r.backup.liveRef;
      if (!to) throw new HostError("refused-by-host", "a first launch has "
        + "no earlier deploy; the pre-launch backup is the baseline");
      await callJson(o.http, { method: "POST", headers,
        url: `${BASE}/sites/${site}/deploys/${to}/restore` });
    },
  };
}
