import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../src/chromium";
import { createSiteLook } from "../src/look";
import { files, serve, type Site } from "./kit";

const have = findChromium() !== null;
const d = have ? describe : describe.skip;

let site: Site;
beforeAll(async () => { site = await serve(); });
afterAll(async () => { await site.close(); });

const port = () => createSiteLook({ files: files(), allowLocal: true,
  seconds: 20 });

d("the cheap read of pages", () => {
  it("reads text, links by place, forms and metadata, with no picture",
    async () => {
      const r: any = await port().read("c1", { allowed: [site.host],
        addresses: [`${site.url}/cheap`, `${site.url}/ar`] });
      expect(r.ok, r.message).toBe(true);
      const [a, b] = r.reads;
      expect(a.read).toMatchObject({ title: "Cheap page",
        description: "Plain", language: "en", forms: 1, status: 200,
        wall: false });
      expect(a.read.headings[0]).toEqual({ level: 1, text: "Cheap" });
      // the page's words, so that the study can read them
      expect(a.read.text).toContain("Cheap");
      expect(a.read.text.length).toBeLessThanOrEqual(8000);
      const place = (t: string) => a.read.links.find((l: any) =>
        l.text === t)?.place;
      expect(place("Home")).toBe("header");
      expect(place("Instagram")).toBe("footer");
      expect(place("WhatsApp")).toBe("footer");
      expect(place("Deep")).toBe("body");
      // header and footer links come before the body's
      expect(a.read.links.at(-1).text).toBe("Deep");
      expect(a.read.posts).toEqual([{
        address: "https://www.instagram.example/p/AAA/",
        date: "2026-11-30T08:00:00Z" }]);
      expect(a.read.dates).toEqual(["2026-11-30T08:00:00Z"]);
      expect(b.read).toMatchObject({ language: "ar" });
      expect(Object.keys(a.read)).not.toContain("pictures");
    });

  it("finds the logo hints of a page: header image, icon, og:image; "
    + "an empty list when it looked and found none", async () => {
    const r: any = await port().read("c1", { allowed: [site.host],
      addresses: [`${site.url}/logo`, `${site.url}/cheap`] });
    expect(r.ok, r.message).toBe(true);
    const hints = r.reads[0].read.logos.map((l: any) =>
      [l.hint, l.address.replace(site.url, "")]);
    expect(hints).toEqual(expect.arrayContaining([
      ["header-image", "/logo.svg"], ["icon", "/fav.png"],
      ["og-image", "/share.png"]]));
    expect(r.reads[1].read.logos).toEqual([]);
  });

  it("names the real file behind a Next.js image address", async () => {
    const r: any = await port().read("c1", { allowed: [site.host],
      addresses: [`${site.url}/next`] });
    expect(r.reads[0].read.logos).toEqual([{ hint: "header-image",
      address: `${site.url}/media/logo-blue.svg` }]);
  });

  it("finds a brand link holding an svg, and not a plain text link",
    async () => {
      const r: any = await port().read("c1", { allowed: [site.host],
        addresses: [`${site.url}/brand`, `${site.url}/plain`] });
      expect(r.reads[0].read.logos).toEqual([{ hint: "header-svg",
        address: `${site.url}/brand#inline-svg-logo` }]);
      expect(r.reads[1].read.logos).toEqual([]);
    });

  it("finds a logo drawn as a CSS background in the brand link",
    async () => {
      const r: any = await port().read("c1", { allowed: [site.host],
        addresses: [`${site.url}/bg`] });
      expect(r.reads[0].read.logos).toEqual([{ hint: "header-background",
        address: `${site.url}/media/mark.png` }]);
    });

  it("refuses a page off the client's own site, and marks a wall",
    async () => {
      const r: any = await port().read("c1", { allowed: [site.host],
        addresses: [`${site.url}/out`, `${site.url}/profile`] });
      expect(r.ok).toBe(true);
      expect(r.reads[0].refused).toMatch(/left the client's own site/);
      expect(r.reads[1].read?.wall, JSON.stringify(r.reads[1])).toBe(true);
    });

  it("reads a file of the site as text", async () => {
    const t: any = await port().text("c1", { allowed: [site.host],
      address: `${site.url}/sitemap.xml` });
    expect(t.ok, t.message).toBe(true);
    expect(t).toMatchObject({ status: 200 });
    expect(t.text).toContain("<urlset>");
    const m: any = await port().text("c1", { allowed: [site.host],
      address: `${site.url}/nothing` });
    expect(m.status).toBe(404);
  });
});
