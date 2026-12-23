import { afterEach, describe, expect, it, vi } from "vitest";
import { crawl } from "../src/crawl";
import { map } from "../src/map";
import { forgetRobots, robotsCheck } from "../src/robots";

afterEach(() => { vi.unstubAllGlobals(); forgetRobots(); });

const words = "cold room repair in Sharjah ".repeat(60);
const html = (body: string) => new Response(
  `<html><body><main><p>${words}</p>${body}</main></body></html>`,
  { headers: { "content-type": "text/html" } });
const to = (location: string) =>
  new Response(null, { status: 301, headers: { location } });
const none = () => new Response("", { status: 404 });

const site = () => vi.stubGlobal("fetch", async (u: string) => {
  const a = new URL(u);
  if (a.pathname === "/robots.txt") return none();
  if (a.hostname === "shop.test") return to(`http://www.shop.test${
    a.pathname}`);
  if (a.pathname === "/sitemap.xml") return new Response(
    "<urlset><url><loc>http://www.shop.test/about</loc></url></urlset>");
  return html(a.pathname === "/" ? '<a href="/prices">Prices</a>' : "");
});

const o = { allowLocal: true, gapMs: 0 };

describe("a site that moves to its www host", () => {
  it("is crawled past the first page", async () => {
    site();
    const r = await crawl("http://shop.test/", o);
    expect(r.pages.map((p) => new URL(p.finalUrl).pathname))
      .toEqual(["/", "/prices"]);
  });

  it("is mapped from its sitemap and links", async () => {
    site();
    const r = await map("http://shop.test/", o);
    expect(r.urls.map((u) => new URL(u).pathname).sort())
      .toEqual(["/", "/about", "/prices"]);
  });
});

describe("a robots.txt that could not be fetched once", () => {
  it("is asked for again, not remembered as open", async () => {
    let down = true;
    vi.stubGlobal("fetch", async () => {
      if (down) { down = false; throw new Error("reset"); }
      return new Response("User-agent: *\nDisallow: /");
    });
    await robotsCheck("http://a.test/x", o);
    expect((await robotsCheck("http://a.test/x", o)).ok).toBe(false);
  });
});
