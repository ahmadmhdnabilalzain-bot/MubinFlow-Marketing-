import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, normalize } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { buildSite } from "../scripts/build";
import { ARTICLE } from "../src/content-article";
import { AREAS, HOME } from "../src/content-home";
import { LANGS, pathFor, relLink } from "../src/i18n";
import { PAGE_IDS, buildPages } from "../src/site";

const pages = buildPages();
const ARABIC = /[؀-ۿ]/;

describe("two languages from one source", () => {
  it("builds 3 pages in each language", () => {
    expect(PAGE_IDS).toHaveLength(3);
    expect(Object.keys(pages)).toHaveLength(6);
  });
  for (const [path, html] of Object.entries(pages)) {
    const ar = path.startsWith("ar/");
    it(`${path}: lang, dir, one h1, unique ids`, () => {
      expect(html).toContain(ar ? '<html lang="ar" dir="rtl">' :
        '<html lang="en" dir="ltr">');
      expect(html.match(/<h1[ >]/g)).toHaveLength(1);
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size).toBe(ids.length);
    });
    it(`${path}: Arabic text only in the Arabic page`, () => {
      const body = html.replace(/<style>[\s\S]*?<\/style>/, "")
        .replace(/<a class="lang"[\s\S]*?<\/a>/, "");
      expect(ARABIC.test(body)).toBe(ar);
    });
    it(`${path}: no inline physical direction, alt text kept`, () => {
      expect(html).not.toMatch(/style="[^"]*(left|right)/);
      expect(html).not.toMatch(/<img(?![^>]*alt=)/);
    });
    it(`${path}: hreflang pair and links resolve`, () => {
      expect(html).toContain('hreflang="en"');
      expect(html).toContain('hreflang="ar"');
      for (const m of html.matchAll(/ href="([^"#:]+)(#[^"]*)?"/g)) {
        const target = normalize(join(dirname(path), m[1]!));
        const file = target.endsWith("/") || target === "." ?
          join(target, "index.html") : target;
        if (m[1]!.endsWith(".woff2")) continue;
        expect(Object.keys(pages), `${path} -> ${m[1]}`).toContain(file);
      }
    });
  }
  it("every string exists in both languages", () => {
    const walk = (v: unknown, at: string): void => {
      if (v && typeof v === "object") {
        const o = v as Record<string, unknown>;
        if ("en" in o && "ar" in o) {
          expect(String(o.en).length, at).toBeGreaterThan(0);
          expect(String(o.ar).length, at).toBeGreaterThan(0);
          return;
        }
        for (const [k, x] of Object.entries(o)) walk(x, `${at}.${k}`);
      }
    };
    walk(HOME, "home"); walk(AREAS, "areas"); walk(ARTICLE, "article");
  });
  it("the home page carries the redline clause in both languages", () => {
    for (const path of ["index.html", "ar/index.html"]) {
      const html = pages[path]!;
      expect(html).toContain('class="redline"');
      expect(html.match(/class="cut"/g)!.length).toBeGreaterThanOrEqual(3);
      expect(html).toContain('class="plain h2"');
    }
  });
  it("link helper crosses folders and languages", () => {
    expect(relLink("home", "en", "article", "en"))
      .toBe("insights/supply-agreements.html");
    expect(relLink("article", "ar", "home", "ar")).toBe("../");
    expect(relLink("home", "en", "home", "ar")).toBe("ar/");
    expect(relLink("home", "ar", "home", "en")).toBe("../");
    expect(pathFor("expertise", "ar")).toBe("ar/expertise.html");
    expect(LANGS).toEqual(["en", "ar"]);
  });
});

describe("build", () => {
  let out = "";
  beforeAll(async () => {
    out = await buildSite(join(mkdtempSync(join(tmpdir(), "law-")), "s"));
  });
  it("writes pages, script and fonts", () => {
    for (const p of Object.keys(pages)) {
      expect(existsSync(join(out, p))).toBe(true);
    }
    for (const f of ["app.js", "fonts/newsreader-latin-wght-normal.woff2",
      "fonts/naskh-arabic-wght-normal.woff2"]) {
      expect(existsSync(join(out, f))).toBe(true);
    }
  });
  it("keeps the script small and the page free of third parties", () => {
    expect(readFileSync(join(out, "app.js")).length).toBeLessThan(4000);
    for (const html of Object.values(pages)) {
      expect(html).not.toMatch(/https?:\/\/(?!harbourwynne\.example)/);
    }
  });
});
