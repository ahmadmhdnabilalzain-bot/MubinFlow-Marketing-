// Netlify through its REST API and a personal access token (paths as
// netlify/open-api publishes them). A draft deploy is staging; a
// published deploy is live; rollback restores the deploy that was live
// before.
import { createHash } from "node:crypto";
import type { Backup, HostAdapter, Probe } from "../adapter";
import { HostError } from "../adapter";
import { arr, call, callJson, obj, str } from "../api";
import type { Http } from "../http";

export type NetlifyOptions = {
  facts: Record<string, string>; secret: string; http: Http;
};
const BASE = "https://api.netlify.com/api/v1";
const bare = (h: string) => h.toLowerCase().replace(/^www\./, "");
/** Netlify takes no such name. */
const BARRED = /[#?]/;

export function netlifyAdapter(o: NetlifyOptions): HostAdapter {
  const site = encodeURIComponent(o.facts["siteId"] ?? "");
  const headers = { authorization: `Bearer ${o.secret}`,
    "content-type": "application/json" };
  const get = (p: string) =>
    callJson(o.http, { method: "GET", url: `${BASE}${p}`, headers });
  const post = (p: string) =>
    call(o.http, { method: "POST", url: `${BASE}${p}`, headers });
  return {
    type: "netlify",
    async probe(): Promise<Probe> {
      const s = await get(`/sites/${site}`);
      return { state: "ok", platform: "netlify", missing: [],
        broad: false, why: str(s["name"]) };
    },
    async servesDomain(domain) {
      const s = await get(`/sites/${site}`);
      return [s["custom_domain"], ...arr(s["domain_aliases"])]
        .some((d) => bare(str(d)) === bare(domain));
    },
    async backup(): Promise<Backup> {
      // the published deploy: the newest one may be a draft of staging
      const ref = str(obj((await get(`/sites/${site}`))
        ["published_deploy"])["id"]);
      return { files: [], liveRef: ref, limits: ["Netlify keeps every "
        + "deploy; the restore point is the deploy now live"],
      notes: [ref ? `deploy ${ref} is the restore point`
        : "no earlier deploy: this is a first launch"] };
    },
    async deploy(files, target, created) {
      const barred = files.find((f) => BARRED.test(f.path));
      if (barred) throw new HostError("refused-by-host",
        `Netlify takes no file name with # or ?: ${barred.path}`);
      const sums = new Map(files.map((f) => [f.path, createHash("sha1")
        .update(f.bytes).digest("hex")]));
      const d = await callJson(o.http, { method: "POST", headers,
        url: `${BASE}/sites/${site}/deploys`,
        body: JSON.stringify({ draft: target === "staging",
          files: Object.fromEntries([...sums].map(([p, h]) =>
            [`/${p}`, h])) }) });
      const id = str(d["id"]);
      if (!id) throw new HostError("bad-answer", "no deploy id");
      created?.(id);
      const need = new Set(arr(d["required"]).map(String));
      for (const f of files) {
        if (!need.has(sums.get(f.path) ?? "")) continue;
        const path = f.path.split("/").map(encodeURIComponent).join("/");
        await call(o.http, { method: "PUT", body: f.bytes,
          url: `${BASE}/deploys/${id}/files/${path}`,
          headers: { ...headers,
            "content-type": "application/octet-stream" } });
      }
      return { id, target, created: files.map((f) => f.path),
        url: str(d["deploy_ssl_url"]) || str(d["ssl_url"]) };
    },
    async rollback(r) {
      const id = r.deployed.id;
      const to = r.backup.liveRef;
      // one still waiting to build must not go live after the restore
      try {
        if (id && str((await get(`/deploys/${id}`))["state"]) !== "ready") {
          await post(`/deploys/${id}/cancel`);
        }
      } catch (e) { if (to) throw e; }
      if (!to) throw new HostError("no-earlier-version",
        "a first launch has no earlier deploy");
      await post(`/sites/${site}/deploys/${to}/restore`);
    },
  };
}
