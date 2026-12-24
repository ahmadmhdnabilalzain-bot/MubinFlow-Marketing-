// Netlify through its REST API and a personal access token (paths as
// netlify/open-api publishes them). A draft deploy is staging; a
// published deploy is live; rollback restores the deploy that was live
// before.
import { createHash } from "node:crypto";
import type { Backup, HostAdapter, Probe } from "../adapter";
import { HostError } from "../adapter";
import { arr, call, callJson, obj, str } from "../api";
import { restoreRelease, type Releases } from "./releases";
import { type Http, json } from "../http";

export type NetlifyOptions = {
  facts: Record<string, string>; secret: string; http: Http;
  sleep?: (ms: number) => Promise<void>;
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
  const published = async () => {
    const s = await get(`/sites/${site}`);
    // a field that is not there says nothing: it is not "no site"
    if (!("published_deploy" in s)) throw new HostError("bad-answer",
      "Netlify did not say which deploy is published");
    return str(obj(s["published_deploy"])["id"]);
  };
  /** This one answers with a list, not an object. */
  const deploys = async () => arr(json(await call(o.http, { method: "GET",
    headers, url: `${BASE}/sites/${site}/deploys` }))).map(obj);
  const locked = async () => obj((await get(`/sites/${site}`))
    ["published_deploy"])["locked"] === true;
  const releases: Releases = {
    locked, current: published,
    marked: async (id, mark) =>
      str((await get(`/deploys/${id}`))["title"]) === mark,
    async cancelOurs(made, mark) {
      const all = await deploys();
      const waiting = all.filter((d) => (str(d["id"]) === made
        || (mark !== undefined && str(d["title"]) === mark))
        && !["ready", "error"].includes(str(d["state"])));
      for (const d of waiting) await post(`/deploys/${str(d["id"])}/cancel`);
      return waiting.length;
    },
    promote: async (to) => {
      await post(`/sites/${site}/deploys/${to}/restore`);
    },
    // any other publish since this look is theirs, a restore's own
    // effect on the record not being written down anywhere
    async watch(to, ours) {
      const before = new Map((await deploys())
        .map((d) => [str(d["id"]), str(d["published_at"])]));
      return async () => str((await deploys())
        .filter((d) => ![to, ours.id].includes(str(d["id"]))
          && (ours.mark === undefined || str(d["title"]) !== ours.mark)
          && str(d["published_at"]) !== ""
          && str(d["published_at"]) !== before.get(str(d["id"])))
        .sort((a, b) => Date.parse(str(b["published_at"]))
          - Date.parse(str(a["published_at"])))[0]?.["id"]);
    },
  };
  const self: HostAdapter = {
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
      const ref = await published();
      return { files: [], liveRef: ref, limits: ["Netlify keeps every "
        + "deploy; the restore point is the deploy now live"],
      notes: [ref ? `deploy ${ref} is the restore point`
        : "no earlier deploy: this is a first launch"] };
    },
    async deploy(files, target, created, mark) {
      const barred = files.find((f) => BARRED.test(f.path));
      if (barred) throw new HostError("refused-by-host",
        `Netlify takes no file name with # or ?: ${barred.path}`);
      const sums = new Map(files.map((f) => [f.path, createHash("sha1")
        .update(f.bytes).digest("hex")]));
      const d = await callJson(o.http, { method: "POST", headers,
        url: `${BASE}/sites/${site}/deploys${mark
          ? `?title=${encodeURIComponent(mark)}` : ""}`,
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
    rollback: (r) => restoreRelease(releases, r, o.sleep),
  };
  self.releases = {
    upload: (files, mark) => self.deploy(files, "staging", undefined, mark),
    async ready(id) {
      const state = str((await get(`/deploys/${id}`))["state"]);
      return state === "ready" ? "ready" : state === "error" ? "failed"
        : "waiting";
    },
    current: published, marked: releases.marked,
    promote: releases.promote, watch: releases.watch,
    locked,
    // the client stopped auto publishing: a restore would go past that
    async unfit() {
      return await locked()
        ? { code: "locked" as const, why: "publishing is locked in your "
          + "Netlify site, so nothing was published over it. Unlock it "
          + "there to let a new release go live" } : null;
    },
    goLive: async (id) => {
      await releases.promote(id);
      return id;
    },
    async servedAt(id) {
      const at = Date.parse(str((await get(`/deploys/${id}`))
        ["published_at"]));
      return Number.isNaN(at) ? undefined : at;
    },
    // theirs that was published after ours was uploaded; one never
    // published has no `published_at` [unverified on a real account]
    async newer(id, mark, since = id, until) {
      const made = Date.parse(str((await get(`/deploys/${since}`))
        ["created_at"]));
      if (Number.isNaN(made)) throw new HostError("bad-answer",
        "Netlify did not say when our deploy was made");
      // one of theirs published after ours was serving is a later choice
      // of theirs, and so is going back to ours after it
      const end = until ?? (await self.releases!.servedAt!(id)) ?? Infinity;
      return (await deploys())
        .filter((d) => str(d["id"]) !== id && str(d["title"]) !== mark
          && Date.parse(str(d["published_at"])) >= made
          && Date.parse(str(d["published_at"])) <= end)
        .sort((a, b) => Date.parse(str(b["published_at"]))
          - Date.parse(str(a["published_at"])))
        .map((d) => str(d["id"]));
    },
  };
  return self;
}
