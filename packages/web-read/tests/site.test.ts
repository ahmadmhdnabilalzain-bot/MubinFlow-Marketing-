import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { crawl, forgetRobots, map } from "../src";
import { site } from "./kit";

const o = { allowLocal: true, gapMs: 0 };
let base = "";
let close = () => {};
beforeAll(async () => {
  const s = await site();
  base = s.base;
  close = () => { s.server.closeAllConnections(); s.server.close(); };
});
afterAll(() => close());

describe("map", () => {
  it("lists a site from its sitemap index and start page", async () => {
    forgetRobots();
    const m = await map(`${base}/article`, o);
    for (const p of ["a", "b", "pricing", "article"]) {
      expect(m.urls).toContain(`${base}/${p}`);
    }
    const s = await map(`${base}/article`, { ...o, search: "pric" });
    expect(s.urls).toEqual([`${base}/pricing`]);
  });
});

describe("map, sitemaps only", () => {
  it("leaves out the links of the start page", async () => {
    forgetRobots();
    const m = await map(`${base}/article`, { ...o, sitemapOnly: true });
    expect(m.urls).toContain(`${base}/pricing`);
    expect(m.urls).not.toContain(`${base}/i.png`);
    expect(m.urls.every((u) => u === `${base}/article`
      || /\/(a|b|pricing)$/.test(u))).toBe(true);
  });
});

describe("crawl", () => {
  it("stops at the limit", async () => {
    forgetRobots();
    const c = await crawl(`${base}/c`, { ...o, limit: 4, depth: 5 });
    expect(c.pages).toHaveLength(4);
  });

  it("stops at the depth, skips robots and acting links", async () => {
    forgetRobots();
    const c = await crawl(`${base}/c`, { ...o, limit: 50, depth: 1 });
    expect(c.pages.map((p) => p.finalUrl).sort()).toEqual(
      [`${base}/`, `${base}/c`, `${base}/c1`, `${base}/c2`].sort());
    const why = c.skipped.map((s) => `${s.url}:${s.why}`).join("\n");
    expect(why).toMatch(/\/logout:a link that acts/);
    expect(why).toMatch(/private:robots.txt disallows/);
  });

  it("keeps to include and exclude patterns and 50 pages", async () => {
    forgetRobots();
    const c = await crawl(`${base}/c`, { ...o, limit: 99, depth: 2,
      exclude: ["/c1*"] });
    expect(c.pages.map((p) => new URL(p.finalUrl).pathname))
      .not.toContain("/c1");
    expect(c.pages.length).toBeLessThanOrEqual(50);
  });
});
