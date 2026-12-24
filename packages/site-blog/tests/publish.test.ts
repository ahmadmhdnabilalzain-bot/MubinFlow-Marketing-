import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readBuildOf, writeBuild } from "@payroll/marketing-site-deploy";
import {
  planBlog, planHashOf, publishBlog, rtlProblems, showToClient, type Post,
} from "../src";
import {
  AR, approved, draft, EN, live, options, scripted, SITE, SITE_FILES,
} from "./kit";

const posts = () => [approved(EN, "p1"), approved(AR, "p2")];
const plan = (p: Post[]) => {
  const r = planBlog(SITE, p, SITE_FILES);
  if (!r.ok) throw new Error(r.message);
  return r.plan;
};
const run = async (p: Post[], released = true, serve = true) => {
  const host = scripted(serve);
  const hash = released ? plan(posts()).planHash : undefined;
  const r = await publishBlog(options(host.http), { site: SITE, posts: p,
    siteFiles: SITE_FILES, live: live(hash) });
  return { r, host };
};

describe("nothing publishes without the client's approval", () => {
  it("a draft, a shown post and a forged status are not planned", () => {
    const shown = showToClient(SITE, draft(EN, "p3"));
    const forged = { ...draft(AR, "p4"), status: "approved" as const };
    for (const p of [draft(EN, "p1"), shown.ok ? shown.post : draft(EN, "x"),
      forged]) {
      expect(planBlog(SITE, [p], SITE_FILES)).toMatchObject({ ok: false,
        code: "post-not-approved", next: "client" });
    }
  });
  it("one unapproved post stops the whole publish, nothing is sent",
    async () => {
      const extra = draft({ ...EN, slug: "other" }, "p9");
      const { r, host } = await run([...posts(), extra], false);
      expect(r).toMatchObject({ ok: false, code: "post-not-approved" });
      expect(host.seen).toHaveLength(0);
    });
  it("an approved post edited afterwards is no longer approved",
    async () => {
      const edited = { ...approved(EN, "p1"), title: "Edited after" };
      const { r, host } = await run([edited]);
      expect(r).toMatchObject({ ok: false, code: "post-not-approved" });
      expect(host.seen).toHaveLength(0);
    });
  it("another client's post and a repeated address are refused", () => {
    const other = { ...approved(EN, "p1"), client: "someone-else" };
    expect(planBlog(SITE, [other], SITE_FILES)).toMatchObject({ ok: false });
    expect(planBlog(SITE, [approved(EN, "a"), approved(EN, "b")],
      SITE_FILES)).toMatchObject({ ok: false, code: "blog-plan-invalid" });
    expect(planBlog(SITE, [], SITE_FILES)).toMatchObject({ ok: false });
  });
});

describe("the plan", () => {
  it("keeps the whole site and lays the blog over it", () => {
    const old = [...SITE_FILES, { path: "blog/old/index.html",
      bytes: new Uint8Array([1]) }];
    const r = planBlog(SITE, posts(), old);
    expect(r.ok && r.plan.files.map((f) => f.path).sort()).toEqual([
      "blog/awqat-ramadan/index.html", "blog/feed.xml", "blog/index.html",
      "blog/ramadan-opening-hours/index.html", "index.html",
      "menu/index.html"]);
  });
  it("hashes the files the way the deploy checks the release", () => {
    const p = plan(posts());
    expect(p.planHash).toBe(planHashOf(p.files));
    expect(p.pages).toEqual(["/blog/", "/blog/ramadan-opening-hours/",
      "/blog/awqat-ramadan/", "/blog/feed.xml"]);
  });
  it("finds a page whose direction is wrong", () => {
    const p = plan(posts());
    expect(rtlProblems(SITE, posts(), p.files)).toEqual([]);
    const broken = p.files.map((f) => f.path.includes("awqat")
      ? { ...f, bytes: new TextEncoder().encode(
        new TextDecoder().decode(f.bytes).replace(/dir="rtl"/g,
          'dir="ltr"')) } : f);
    expect(rtlProblems(SITE, posts(), broken).join()).toMatch(/awqat-ramadan/);
  });
});

describe("published through the site deploy", () => {
  it("goes live with approval and the client owner's release", async () => {
    const { r, host } = await run(posts());
    expect(r).toMatchObject({ ok: true, url: "https://demo.vercel.example" });
    if (!r.ok) return;
    expect(r.posts.map((p) => p.status)).toEqual(["published", "published"]);
    expect(host.deployed().map((f) => f.path)).toContain("blog/feed.xml");
    expect(host.deployed().map((f) => f.path)).toContain("menu/index.html");
  });
  it("an approved post without the owner's release does not go live",
    async () => {
      const { r, host } = await run(posts(), false);
      expect(r).toMatchObject({ ok: false, code: "release-missing" });
      expect(host.seen.filter((q) => q.method === "POST")).toHaveLength(0);
    });
  it("a release for another plan does not go live", async () => {
    const host = scripted();
    const r = await publishBlog(options(host.http), { site: SITE,
      posts: posts(), siteFiles: SITE_FILES, live: live("0".repeat(64)) });
    expect(r).toMatchObject({ ok: false, code: "release-stale" });
  });
  it("a smoke failure puts the site back and publishes nothing",
    async () => {
      const { r, host } = await run(posts(), true, false);
      expect(r).toMatchObject({ ok: false, code: "rolled-back" });
      expect(host.seen.some((q) => q.url.includes("/rollback/dpl_old")))
        .toBe(true);
    });
  it("the built pages are what the live check reads", async () => {
    const dir = path.join(mkdtempSync(path.join(tmpdir(), "blog-")));
    const host = scripted();
    const l = live(plan(posts()).planHash);
    const r = await publishBlog(options(host.http), { site: SITE,
      posts: posts(), siteFiles: SITE_FILES,
      live: { ...l, build: { root: dir, name: "demo-bakery" } } });
    expect(r.ok).toBe(true);
    const built = readBuildOf({ root: dir, name: "demo-bakery" });
    expect(built.map((b) => b.path)).toContain("/blog/awqat-ramadan/");
    expect(writeBuild).toBeTypeOf("function");
  });
});

describe("a client's blog", () => {
  it("is never put live by us; nothing is sent to their host", async () => {
    const host = scripted(true);
    const { own: _ours, ...theirs } = live(plan(posts()).planHash);
    const r = await publishBlog(options(host.http), { site: SITE,
      posts: posts(), siteFiles: SITE_FILES, live: theirs });
    expect(r).toMatchObject({ ok: false, code: "client-site" });
    expect(host.seen).toHaveLength(0);
  });
});
