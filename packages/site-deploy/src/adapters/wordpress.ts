// WordPress through its REST API and an application password for one
// named user. It reaches pages and posts, not theme files or the
// database; the limits are told to the client. Staging is a draft copy
// under its own slug (not public, not indexed), so the live page is
// never touched; live is `publish`.
import type { Backup, HostAdapter, Made, Probe, SiteFile, Target }
  from "../adapter";
import { HostError, PartialDeploy } from "../adapter";
import { arr, b64, call, callJson, enc, obj, str } from "../api";
import { type Http, json } from "../http";

export type WpOptions = {
  facts: Record<string, string>; secret: string; http: Http;
};

/** A slug as WordPress keeps it: it splits `slug=` on spaces and commas,
 * so a name holding one is never asked for as it stands. */
const slugOf = (path: string, target: Target) =>
  `${target === "staging" ? "mf-staging-" : ""}`
  + path.replace(/\.html$/, "").replace(/[^\p{L}\p{M}\p{N}_-]+/gu, "-")
    .replace(/^-+|-+$/g, "");

/** WordPress returns a non-Latin slug percent-encoded. */
const sameSlug = (got: string, want: string): boolean => {
  let plain = got;
  try { plain = decodeURIComponent(got); } catch { /* as it came */ }
  return plain.toLowerCase() === want.toLowerCase();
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
    .map(obj).find((r) => r["slug"] === undefined
      || sameSlug(str(r["slug"]), slug));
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
  /** Writes one page and notes what it did, by the page's id. */
  const write = async (f: SiteFile, target: Target, made: Made[]) => {
    const slug = slugOf(f.path, target);
    const have = await bySlug(slug);
    const content = new TextDecoder().decode(f.bytes);
    const status = target === "live" ? "publish" : "draft";
    // a page already there keeps its own title and address
    if (have) {
      const id = String(have["id"]);
      const raw = obj(have["content"])["raw"];
      made.push({ path: f.path, id, was: typeof raw !== "string" ? "kept"
        : { bytes: enc(raw), status: str(have["status"]) || "publish" } });
      const r = await put(`pages/${id}`, "PUT", { content, status });
      return str(r["link"]);
    }
    const r = await put("pages", "POST", { slug, content, status,
      title: f.path.replace(/\.html$/, "") });
    if (typeof r["id"] !== "number") throw new HostError("bad-answer",
      "WordPress did not return a page id");
    made.push({ path: f.path, id: String(r["id"]), was: null });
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
      const done: Made[] = [];
      let last = "";
      const made = () => ({ id: `${target}-${created.length}`, target,
        created, made: done, url: last });
      for (const f of files) {
        created.push(f.path);
        try { last = await write(f, target, done); } catch (e) {
          throw new PartialDeploy(e instanceof HostError ? e.code
            : "host-error", e instanceof Error ? e.message : "fault",
          made());
        }
      }
      return made();
    },
    async rollback(r) {
      // last first: two files may have landed on one page
      for (const m of [...r.deployed.made ?? []].reverse()) {
        if (m.was === null) await call(o.http, { method: "DELETE",
          url: api(`pages/${m.id}?force=true`), headers });
        else if (m.was !== "kept") await put(`pages/${m.id}`, "PUT",
          { content: new TextDecoder().decode(m.was.bytes),
            status: m.was.status });
      }
    },
  };
}
