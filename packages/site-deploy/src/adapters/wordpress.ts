// WordPress through its REST API and an application password for one
// named user. It reaches pages and posts, not theme files or the
// database; the limits are told to the client. Staging is a draft copy
// under its own slug (not public, not indexed), so the live page is
// never touched; live is `publish`.
import type { Backup, HostAdapter, Probe, SiteFile, Target }
  from "../adapter";
import { HostError, PartialDeploy } from "../adapter";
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
  const slugOf = (path: string, target: Target) =>
    `${target === "staging" ? "mf-staging-" : ""}`
    + path.replace(/\.html$/, "");
  /** Every page, a hundred at a time. */
  const allPages = async () => {
    const rows: Record<string, unknown>[] = [];
    for (let page = 1; ; page += 1) {
      let got: unknown[];
      try {
        got = arr(json(await get(
          `pages?per_page=100&page=${page}&context=edit&status=any`)));
      } catch (e) {
        // the page after the last full one is refused, not empty
        if (page > 1 && e instanceof HostError
          && e.code === "refused-by-host") return rows;
        throw e;
      }
      rows.push(...got.map(obj));
      if (got.length < 100) return rows;
    }
  };
  const write = async (f: SiteFile, target: Target) => {
    const slug = slugOf(f.path, target);
    const have = await bySlug(slug);
    const body = { slug, title: f.path.replace(/\.html$/, ""),
      status: target === "live" ? "publish" : "draft",
      content: new TextDecoder().decode(f.bytes) };
    const r = have
      ? await put(`pages/${String(have["id"])}`, "PUT", body)
      : await put("pages", "POST", body);
    if (typeof r["id"] !== "number") throw new HostError("bad-answer",
      "WordPress did not return a page id");
    return str(r["link"]);
  };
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
      const rows = await allPages();
      const files: SiteFile[] = rows.map((r) => ({
        path: `${str(r["slug"])}.html`,
        bytes: enc(str(obj(r["content"])["raw"])) }));
      return { files, notes: [`${files.length} pages exported`],
        statuses: Object.fromEntries(rows.map((r) =>
          [`${str(r["slug"])}.html`, str(r["status"])])),
        limits: ["theme files, plugins and the database are not reached "
          + "by an application password: use the host's own backup"] };
    },
    async deploy(files, target) {
      const created: string[] = [];
      let last = "";
      const made = () => ({ id: `${target}-${created.length}`, target,
        created, url: last });
      for (const f of files) {
        created.push(f.path);
        try { last = await write(f, target); } catch (e) {
          throw new PartialDeploy(e instanceof HostError ? e.code
            : "host-error", e instanceof Error ? e.message : "fault",
          made());
        }
      }
      return made();
    },
    async rollback(r) {
      const had = new Map(r.backup.files.map((f) => [f.path, f.bytes]));
      const { target } = r.deployed;
      for (const p of r.deployed.created) {
        const have = await bySlug(slugOf(p, target));
        if (!have) continue;
        const old = target === "live" ? had.get(p) : undefined;
        if (old) await put(`pages/${String(have["id"])}`, "PUT",
          { content: new TextDecoder().decode(old),
            status: r.backup.statuses?.[p] || "publish" });
        else await call(o.http, { method: "DELETE",
          url: api(`pages/${String(have["id"])}?force=true`), headers });
      }
    },
  };
}
