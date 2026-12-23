import { describe, expect, it } from "vitest";
import { backUp } from "../src/backup";
import { withHost } from "../src/credential";
import { goLive, PRE_LAUNCH } from "../src/golive";
import { fingerprintOf } from "../src/release";
import { protectedStagingFiles } from "../src/staging";
import { fileHost } from "../src/fileHost";
import { file, hostRef, on, opts, reply, scripted } from "./kit";

type Page = { id: number; slug: string; status: string;
  content: { raw: string } };

/** A made-up WordPress holding `n` pages, the last one a draft. */
function wordpress(n: number, failOn?: string) {
  const pages: Page[] = Array.from({ length: n }, (_, i) => ({ id: i + 1,
    slug: `p${i}`, status: i === n - 1 ? "draft" : "publish",
    content: { raw: `old ${i}` } }));
  let next = n + 1;
  const site = scripted(
    on("GET", "pages?slug=", (r) => {
      const slug = new URL(r.url).searchParams.get("slug");
      return reply(200, pages.filter((p) => p.slug === slug));
    }),
    on("GET", "pages?per_page", (r) => {
      const at = Number(new URL(r.url).searchParams.get("page") ?? 1);
      const rows = pages.slice((at - 1) * 100, at * 100);
      return rows.length || at === 1 ? reply(200, rows) : reply(400);
    }),
    on("POST", "/pages", (r) => {
      const b = JSON.parse(String(r.body));
      if (b.slug === failOn) return reply(500);
      pages.push({ id: next, slug: b.slug, status: b.status,
        content: { raw: b.content } });
      return reply(201, { id: next++, link: "x" });
    }),
    on("PUT", "/pages/", (r) => {
      const id = Number(r.url.split("/").pop());
      const p = pages.find((x) => x.id === id)!;
      const b = JSON.parse(String(r.body));
      p.status = b.status ?? p.status;
      p.content.raw = b.content ?? p.content.raw;
      return reply(200, { id, link: "x" });
    }),
    on("DELETE", "/pages/", (r) => {
      const id = Number(/pages\/(\d+)/.exec(r.url)![1]);
      pages.splice(pages.findIndex((x) => x.id === id), 1);
      return reply(200, {});
    }),
  );
  return { ...site, pages };
}

const state = (p: Page[]) =>
  p.map((x) => `${x.slug}:${x.status}:${x.content.raw}`);
const store = { put: async () => {} };

describe("WordPress keeps the client's pages", () => {
  it("leaves every page as it was after the rehearsal", async () => {
    const wp = wordpress(100);
    const was = state(wp.pages);
    const r = await backUp(opts(wp.http), hostRef("wordpress"), store,
      { now: () => 0 });
    expect(r.ok).toBe(true);
    expect(state(wp.pages)).toEqual(was);
  });
  it("backs up past the first hundred and keeps drafts drafts", async () => {
    const wp = wordpress(150);
    const was = state(wp.pages);
    const r = await withHost(opts(wp.http), hostRef("wordpress"),
      async (a) => {
        const backup = await a.backup();
        const deployed = await a.deploy([file("p120.html", "new"),
          file("p149.html", "new"), file("extra.html", "new")], "live");
        await a.rollback({ deployed, backup });
        return { n: backup.files.length };
      });
    expect(r).toMatchObject({ ok: true, n: 150 });
    expect(state(wp.pages)).toEqual(was);
  });
});

const PASSED = Object.fromEntries(PRE_LAUNCH.map((c) =>
  [c, { pass: true, evidence: "read" }]));

describe("a deploy that stops part way is put back", () => {
  it("restores what was written", async () => {
    const wp = wordpress(2, "third");
    const was = state(wp.pages);
    const files = [file("p0.html", "new"), file("third.html", "new")];
    const r = await goLive(opts(wp.http), { host: hostRef("wordpress"),
      files, config: null, backup: { files: [file("p0.html", "old 0"),
        file("p1.html", "old 1")], notes: [], limits: [],
      statuses: { "p0.html": "publish" } },
      record: { takenAt: new Date(0).toISOString(), hash: "h",
        fileCount: 2, limits: [], rehearsal: { state: "done", ms: 1 } },
      release: { classId: "publish-page-or-site-change", by: "client-owner",
        at: "x", planHash: fingerprintOf(files, null, null) },
      preLaunch: PASSED, stagingProved: true, now: 1,
      smoke: { base: "https://demo.example", pages: ["/"], marker: "m" } });
    expect(r).toMatchObject({ ok: false, code: "rolled-back" });
    expect(state(wp.pages)).toEqual(was);
  });
});

describe("the staging password files", () => {
  it("are not replaced by a file of the site", async () => {
    const disk = new Map<string, string>();
    const guard = protectedStagingFiles("u", "p", "/r/_staging/.htpasswd");
    const host = fileHost({ type: "sftp", platform: "sftp", root: "/r",
      stagingDir: "_staging", stagingGuard: guard, broad: false,
      ops: { list: async () => [], read: async () => new Uint8Array(),
        write: async (p, b) => {
          disk.set(p, new TextDecoder().decode(b));
        }, remove: async () => {} } });
    await host.deploy([file(".htaccess", "Allow from all")], "staging");
    expect(disk.get("/r/_staging/.htaccess")).toContain("Require valid-user");
  });
});

describe("Netlify's restore point", () => {
  it("is the published deploy, not a newer draft", async () => {
    const n = scripted(
      on("GET", "/deploys", reply(200, [{ id: "draft-9" }])),
      on("GET", "/sites/site-demo",
        reply(200, { published_deploy: { id: "live-1" } })));
    const r = await withHost(opts(n.http), hostRef("netlify"),
      async (a) => ({ ref: (await a.backup()).liveRef }));
    expect(r).toMatchObject({ ok: true, ref: "live-1" });
  });
});
