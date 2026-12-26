// A rollback takes back what the publish itself made, by the id it
// kept, and nothing else. A host of files is never written over: its
// adapter refuses both, and the switch is the only way there.
import { OWN_SITE_ORDER } from "../src/own-site";
import { describe, expect, it } from "vitest";
import { wordpressAdapter } from "../src/adapters/wordpress";
import { fileHost, type FileOps } from "../src/fileHost";
import { applyPlan, planChanges, planPartHash, snapshot,
  type DnsProvider, type DnsRecord } from "../src/dns";
import type { Http } from "../src/http";

// our own site, with the owner's yes: the one DNS we write
const OWN = { order: OWN_SITE_ORDER, ownerYes: "t" };

const enc = (s: string) => new TextEncoder().encode(s);
type Page = { id: number; slug: string; title: string; status: string;
  content: { raw: string } };

/** WordPress as it treats slugs: asked or given, they are cleaned to
 * small letters and dashes, and a taken one gets a number. */
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9_-]+/g, "-")
  .replace(/^-+|-+$/g, "");
function wordpress(pages: Page[]) {
  let next = 100;
  const json = (status: number, v: unknown) => ({ status, headers: {},
    body: enc(JSON.stringify(v)) });
  const http: Http = async (r) => {
    const u = new URL(r.url);
    const id = Number(u.pathname.split("/pages/")[1] ?? 0);
    const b = typeof r.body === "string" ? JSON.parse(r.body) : {};
    const patch = { ...(b.content !== undefined
      ? { content: { raw: b.content } } : {}),
    ...(b.status ? { status: b.status } : {}),
    ...(b.title ? { title: b.title } : {}) };
    if (r.method === "GET") {
      const slug = u.searchParams.get("slug");
      return json(200, slug === null ? pages
        : pages.filter((p) => p.slug === clean(slug)));
    }
    const at = pages.findIndex((p) => p.id === id);
    if (r.method === "DELETE") { pages.splice(at, 1); return json(200, {}); }
    if (at >= 0) {
      pages[at] = { ...pages[at]!, ...patch };
      return json(200, { id, link: "l" });
    }
    let slug = clean(b.slug);
    while (pages.some((p) => p.slug === slug)) slug += "-2";
    pages.push({ id: next, slug, title: "", status: "draft",
      content: { raw: "" }, ...patch });
    return json(201, { id: next++, link: "l" });
  };
  return { http, pages };
}
const theirs = (): Page => ({ id: 7, slug: "about", title: "About us",
  status: "publish", content: { raw: "<p>theirs</p>" } });

describe("review-wordpress: a file named with capitals", () => {
  it("leaves the client's page as it was after a rollback", async () => {
    const w = wordpress([theirs()]);
    const a = wordpressAdapter({ http: w.http, secret: "s",
      facts: { siteUrl: "https://c.example", wpUser: "u" } });
    const backup = await a.backup();
    const d = await a.deploy([{ path: "About.html", bytes: enc("ours") },
      { path: "News.html", bytes: enc("new") }], "live");
    expect(w.pages.find((p) => p.id === 7)?.title).toBe("About us");
    await a.rollback({ deployed: d, backup });
    expect(w.pages).toEqual([theirs()]);
  });
});

function disk(start: Record<string, string>, foldCase = false) {
  const files = new Map(Object.entries(start));
  const real = (p: string) => !foldCase || files.has(p) ? p
    : [...files.keys()].find((k) => k.toLowerCase() === p.toLowerCase())
      ?? p;
  const ops: FileOps = {
    list: async (dir) => [...new Set([...files.keys()]
      .filter((k) => k.startsWith(`${dir}/`)).map((k) => {
        const [first, ...rest] = k.slice(dir.length + 1).split("/");
        return rest.length ? `${first}/` : first!;
      }))],
    read: async (p) => {
      const v = files.get(real(p));
      if (v === undefined) throw new Error("no file");
      return enc(v);
    },
    write: async (p, b) => {
      files.set(real(p), new TextDecoder().decode(b));
    },
    remove: async (p) => { files.delete(real(p)); },
  };
  const host = fileHost({ type: "sftp", platform: "sftp", root: "/r", ops,
    broad: false });
  return { files, host };
}
const nothing = { files: [], notes: [], limits: [] };

describe("review-files: what the backup did not hold", () => {
  it("is not removed when the server ignores capitals", async () => {
    const d = disk({ "/r/about.html": "theirs" }, true);
    await d.host.backup();
    await expect(d.host.deploy([{ path: "About.html",
      bytes: enc("ours") }], "live")).rejects.toThrow(/by the switch/);
    expect([...d.files]).toEqual([["/r/about.html", "theirs"]]);
  });
  it("is not removed when the client added it after the copy",
    async () => {
      const d = disk({});
      d.files.set("/r/late.html", "theirs");
      await expect(d.host.deploy([{ path: "late.html",
        bytes: enc("ours") }, { path: "a/new.html", bytes: enc("x") }],
      "live")).rejects.toThrow(/by the switch/);
      await expect(d.host.rollback({ backup: nothing, deployed: {
        id: "d", target: "live", url: "", created: ["late.html"] } }))
        .rejects.toThrow(/by the switch/);
      expect([...d.files]).toEqual([["/r/late.html", "theirs"]]);
    });
});

describe("review-dns: a record the client added meanwhile", () => {
  it("survives a change that is put back", async () => {
    let n = 0;
    const rows: DnsRecord[] = [{ id: "c1", type: "A", name: "d.ae",
      content: "1.1.1.1", ttl: 300 }];
    const p: DnsProvider = { name: "x", list: async () => [...rows],
      create: async (_z, r) => {
        if (r.content === "boom") {
          rows.push({ id: "c9", type: "A", name: "shop.d.ae",
            content: "9.9.9.9", ttl: 300 });
          throw new Error("down");
        }
        const made = { ...r, id: `n${++n}` };
        rows.push(made);
        return made;
      },
      update: async (_z, id, r) => {
        rows[rows.findIndex((x) => x.id === id)] = { ...r, id };
      },
      remove: async (_z, id) => {
        rows.splice(rows.findIndex((x) => x.id === id), 1);
      } };
    const snap = await snapshot(p, "d.ae", "now");
    const rec = (name: string, content: string): DnsRecord =>
      ({ type: "A", name, content, ttl: 300 });
    const plan = planChanges(snap, [
      { op: "update", id: "c1", record: rec("d.ae", "2.2.2.2") },
      { op: "create", record: rec("www.d.ae", "3.3.3.3") },
      { op: "create", record: rec("x.d.ae", "boom") }]);
    if (!plan.ok) throw new Error(plan.message);
    await applyPlan(p, { own: OWN, plan: plan.plan, snap, at: "now",
      webRelease: {
      classId: "change-dns-and-mail-records", by: "client-owner",
      at: "now", planHash: planPartHash(plan.plan, "web") } });
    expect(rows.map((r) => `${r.name} ${r.content}`).sort())
      .toEqual(["d.ae 1.1.1.1", "shop.d.ae 9.9.9.9"]);
  });
});
