// WordPress through its REST API and an application password for one
// named user. It reaches pages and posts, not theme files or the
// database; the limits are told to the client. Staging is a draft
// (not public, not indexed); live is `publish`.
import type { Backup, HostAdapter, Probe, SiteFile } from "../adapter";
import { HostError } from "../adapter";
import { arr, b64, call, callJson, enc, obj, str } from "../api";
import { type Http, json } from "../http";

export type WpOptions = {
  facts: Record<string, string>; secret: string; http: Http;
};

export function wordpressAdapter(o: WpOptions): HostAdapter {
  const site = (o.facts["siteUrl"] ?? "").replace(/\/$/, "");
  const headers = { authorization:
    `Basic ${b64(enc(`${o.facts["wpUser"]}:${o.secret}`))}`,
  "content-type": "application/json" };
  const api = (p: string) => `${site}/wp-json/wp/v2/${p}`;
  const get = (p: string) =>
    call(o.http, { method: "GET", url: api(p), headers });
  const put = (p: string, method: "POST" | "PUT", b: object) =>
    callJson(o.http, { method, url: api(p), headers,
      body: JSON.stringify(b) });
  const bySlug = async (slug: string) => arr(json(await get(
    `pages?slug=${encodeURIComponent(slug)}&context=edit&status=any`)))
    .map(obj)[0];
  return {
    type: "wordpress",
    async probe(): Promise<Probe> {
      const me = obj(json(await get("users/me?context=edit")));
      const caps = obj(me["capabilities"]);
      const missing = ["edit_pages", "publish_pages"]
        .filter((c) => caps[c] !== true);
      const roles = arr(me["roles"]).map(String);
      return { state: missing.length ? "limited" : "ok",
        platform: "wordpress", missing,
        broad: roles.includes("administrator"),
        ...(missing.length ? { why: `the user lacks ${missing.join(", ")}` }
          : {}) };
    },
    async backup(): Promise<Backup> {
      const rows = arr(json(await get(
        "pages?per_page=100&context=edit&status=any"))).map(obj);
      const files: SiteFile[] = rows.map((r) => ({
        path: `${str(r["slug"])}.html`,
        bytes: enc(str(obj(r["content"])["raw"])) }));
      return { files, notes: [`${files.length} pages exported`],
        limits: ["theme files, plugins and the database are not reached "
          + "by an application password: use the host's own backup"] };
    },
    async deploy(files, target) {
      const status = target === "live" ? "publish" : "draft";
      const created: string[] = [];
      let last = "";
      for (const f of files) {
        const slug = f.path.replace(/\.html$/, "");
        const have = await bySlug(slug);
        const body = { slug, title: slug, status,
          content: new TextDecoder().decode(f.bytes) };
        const r = have
          ? await put(`pages/${str(have["id"]) || String(have["id"])}`,
            "PUT", body)
          : await put("pages", "POST", body);
        if (typeof r["id"] !== "number") throw new HostError("bad-answer",
          "WordPress did not return a page id");
        last = str(r["link"]);
        created.push(f.path);
      }
      return { id: `${target}-${created.length}`, target, created,
        url: last };
    },
    async rollback(r) {
      const had = new Map(r.backup.files.map((f) => [f.path, f.bytes]));
      for (const p of r.deployed.created) {
        const slug = p.replace(/\.html$/, "");
        const have = await bySlug(slug);
        if (!have) continue;
        const old = r.deployed.target === "live" ? had.get(p) : undefined;
        if (old) await put(`pages/${String(have["id"])}`, "PUT",
          { content: new TextDecoder().decode(old), status: "publish" });
        else await call(o.http, { method: "DELETE",
          url: api(`pages/${String(have["id"])}?force=true`), headers });
      }
    },
  };
}
