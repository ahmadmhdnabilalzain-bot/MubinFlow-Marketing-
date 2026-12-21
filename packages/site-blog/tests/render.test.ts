import { describe, expect, it } from "vitest";
import {
  checkFeed, renderFeed, renderIndex, renderPost, type BlogSite,
} from "../src";
import { AR, approved, EN, SITE } from "./kit";
import { clientGroupShown, clientLine, filedArabic }
  from "../../../org/client-arabic/lines";

const en = approved(EN, "p1");
const ar = approved(AR, "p2");

describe("right to left", () => {
  it("an Arabic post page is Arabic and right to left throughout", () => {
    const h = renderPost(SITE, ar);
    expect(h).toContain('<html lang="ar-AE" dir="rtl">');
    expect(h).toContain('<body dir="rtl">');
    expect(h).toContain("<h1>أوقات العمل في رمضان</h1>");
    expect(h).toContain(clientLine("site-blog.blog").ar);
  });
  it("the words around a post follow the gate, the post its own", () => {
    const shown = clientGroupShown("site-blog.blog");
    const h = renderPost(SITE, ar);
    expect(h).toContain('<html lang="ar-AE" dir="rtl">');
    expect(h).toContain(shown ? '<header lang="ar-AE" dir="rtl">'
      : '<header lang="en-AE" dir="ltr">');
  });
  it("an Arabic index reads English, ltr, until its words are gated", () => {
    const shown = clientGroupShown("site-blog.blog");
    const h = renderIndex({ ...SITE, lang: "ar" }, [ar]);
    expect(h).toContain(shown ? '<html lang="ar-AE" dir="rtl">'
      : '<html lang="en-AE" dir="ltr">');
    expect(h).toContain(shown ? '<body dir="rtl">' : '<body dir="ltr">');
    // each post item keeps its own language and direction
    expect(h).toContain('<li lang="ar-AE" dir="rtl">');
    const none = renderIndex({ ...SITE, lang: "ar" }, []);
    expect(none).toContain(shown ? '<html lang="ar-AE" dir="rtl">'
      : '<html lang="en-AE" dir="ltr">');
  });
  it("an English post stays left to right", () => {
    const h = renderPost(SITE, en);
    expect(h).toContain('<html lang="en-AE" dir="ltr">');
    expect(h).toContain('<body dir="ltr">');
  });
  it("the page uses logical sides, never a fixed left or right", () => {
    expect(renderPost(SITE, ar)).not.toMatch(/margin-(left|right)|float:/);
  });
  it("a mixed list keeps each post's own direction", () => {
    const h = renderIndex(SITE, [en, ar]);
    expect(h).toContain('<li lang="ar-AE" dir="rtl">');
    expect(h).toContain('<li lang="en-AE" dir="ltr">');
    expect(h.indexOf("awqat-ramadan")).toBeLessThan(
      h.indexOf("ramadan-opening-hours"));
  });
  it("an Arabic site's index is itself right to left", () => {
    const site: BlogSite = { ...SITE, lang: "ar", name: "مخبز العينة" };
    const h = renderIndex(site, [ar]);
    const shown = clientGroupShown("site-blog.blog");
    expect(h).toContain(shown ? '<html lang="ar-AE" dir="rtl">'
      : '<html lang="en-AE" dir="ltr">');
    expect(h).toContain(`<h1>${clientLine("site-blog.blog").ar}</h1>`);
  });
  it("the author and site name are isolated so Latin names do not "
    + "flip", () => {
    expect(renderPost(SITE, ar)).toContain("<bdi>");
  });
});

describe("a page cannot be broken by the client's words", () => {
  it("escapes markup in every field", () => {
    const evil = { ...en, title: 'A <script>alert(1)</script> "x"',
      summary: "a & b", author: "<b>me</b>",
      paragraphs: ["<img src=x onerror=alert(1)>"] };
    const h = renderPost(SITE, evil);
    expect(h).not.toContain("<script>");
    expect(h).not.toContain("<img");
    expect(h).toContain("&lt;script&gt;");
    expect(h).toContain("a &amp; b");
  });
});

describe("the feed", () => {
  it("is a valid Atom feed with every post, newest first", () => {
    const xml = renderFeed(SITE, [en, ar]);
    expect(checkFeed(xml, 2)).toEqual([]);
    expect(xml.indexOf("awqat-ramadan")).toBeLessThan(
      xml.indexOf("ramadan-opening-hours"));
    expect(xml).toContain('<entry xml:lang="ar-AE">');
    expect(xml).toContain("<updated>2026-12-19T09:00:00+04:00</updated>");
  });
  it("escapes markup and ampersands in titles", () => {
    const xml = renderFeed(SITE, [{ ...en, title: "Cakes & <pies>" }]);
    expect(checkFeed(xml, 1)).toEqual([]);
    expect(xml).toContain("Cakes &amp; &lt;pies&gt;");
  });
  it("the check catches a feed a reader would reject", () => {
    const good = renderFeed(SITE, [en]);
    const bad = (x: string) => checkFeed(x, 1);
    expect(bad(good.replace("</feed>", ""))).not.toEqual([]);
    expect(bad(good.replace("</summary>", "</title>"))).not.toEqual([]);
    expect(bad(good.replace(/<id>[^<]*<\/id>\n<title>/, "<title>")))
      .not.toEqual([]);
    expect(bad(good.replace("Ramadan opening", "R & D"))).not.toEqual([]);
    expect(bad(good.replace("+04:00</updated>", "</updated>")))
      .not.toEqual([]);
    expect(bad(good.replace('<?xml version="1.0" encoding="utf-8"?>', "")))
      .not.toEqual([]);
    expect(checkFeed(good, 2)).not.toEqual([]);
  });
  it("an empty blog still has a well-formed feed shell", () => {
    expect(checkFeed(renderFeed(SITE, []), 0)).toEqual([]);
    expect(renderFeed(SITE, [])).toContain("<updated>1970-01-01T00:00:00Z");
    const open = renderFeed(SITE, [], "2026-12-20T09:00:00+04:00");
    expect(checkFeed(open, 0)).toEqual([]);
    expect(open).toContain("<updated>2026-12-20T09:00:00+04:00</updated>");
  });
  it("an empty blog says so on its index, in both languages", () => {
    for (const lang of ["en", "ar"] as const) {
      const page = renderIndex({ ...SITE, lang }, []);
      const said = clientLine("site-empty.blogNone")[lang];
      expect(page).toContain(`<p>${said}</p>`);
      expect(page).not.toContain("<ul>");
    }
    expect(clientLine("site-empty.blogNone").en).toMatch(/no posts yet/i);
    expect(filedArabic("site-empty.blogNone")).toMatch(/[\u0600-\u06FF]/);
  });
});

describe("until the gate passes", () => {
  it("the client reads the English where Arabic is not yet gated", () => {
    const l = clientLine("site-blog.blog");
    const shown = clientGroupShown("site-blog.blog");
    expect(l.ar).toBe(shown ? filedArabic("site-blog.blog") : l.en);
  });
});
