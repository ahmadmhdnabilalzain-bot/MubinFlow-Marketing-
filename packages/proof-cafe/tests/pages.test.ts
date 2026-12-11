import { describe, expect, it } from "vitest";
import { COPY, type Lang } from "../src/content";
import { FILE, PAGE_LIST } from "../src/files";
import { renderPage } from "../src/pages";
import { BASE } from "../src/styles";
import { PAGES } from "../src/styles-pages";

const LANGS: Lang[] = ["en", "ar"];
const count = (s: string, re: RegExp): number => (s.match(re) ?? []).length;

describe("every page, both languages", () => {
  for (const lang of LANGS) {
    for (const page of PAGE_LIST) {
      const html = renderPage(lang, page);
      const t = COPY[lang];
      describe(`${lang} ${page}`, () => {
        it("sets language, direction and title", () => {
          expect(html).toContain(`<html lang="${lang}" dir="${t.dir}">`);
          expect(html).toContain(`<title>${t.titles[page]}</title>`);
          expect(html).toContain('name="viewport"');
          expect(html).toContain('name="description"');
        });
        it("has one h1, one main, a skip link and a nav", () => {
          expect(count(html, /<h1[ >]/g)).toBe(1);
          expect(count(html, /<main /g)).toBe(1);
          expect(html).toContain('class="skip" href="#main"');
          expect(html).toContain("<nav ");
        });
        it("has one primary action", () => {
          expect(count(html, /btn-primary" /g)).toBe(1);
        });
        it("gives every picture a text alternative", () => {
          expect(count(html, /<img(?![^>]*alt=)/g)).toBe(0);
          const svgs = count(html, /<svg /g);
          const aria = count(html, /<svg[^>]*(aria-hidden="true"|role="img")/g);
          expect(aria).toBe(svgs);
        });
        it("links only to pages and files that exist", () => {
          const hrefs = [...html.matchAll(/href="([^"#]+)"/g)]
            .map((m) => m[1]!)
            .filter((h) => !/^(https?:|data:)/.test(h));
          const known = new Set<string>(Object.values(FILE));
          for (const h of hrefs) {
            const name = h.replace(/^(\.\.\/|ar\/)/, "");
            expect(known.has(name) || name.startsWith("fonts/"),
              h).toBe(true);
          }
        });
        it("loads assets from the right depth", () => {
          const up = lang === "ar" ? "../" : "";
          expect(html).toContain(`src="${up}client.js"`);
          expect(html).toContain(`href="${up}fonts/`);
        });
      });
    }
  }
  it("slides between pages on view transitions, both directions", () => {
    expect(renderPage("en", "menu")).toContain("@view-transition");
    expect(renderPage("ar", "menu")).toContain("--mf-vt-x:4rem");
    expect(renderPage("en", "menu")).toContain("--mf-vt-x:-4rem");
  });
  it("links the languages to each other", () => {
    expect(renderPage("en", "menu")).toContain('href="ar/menu.html"');
    expect(renderPage("ar", "menu")).toContain('href="../menu.html"');
  });
  it("sends ?lang=ar from an English page to the Arabic page", () => {
    expect(renderPage("en", "visit")).toContain('"ar/visit.html"');
    expect(renderPage("ar", "visit")).not.toContain("location.replace");
  });
  it("puts a poster in the home page HTML for the first paint", () => {
    const home = renderPage("en", "home");
    expect(home).toContain('data-stage');
    expect(home).toContain('class="poster"');
    expect(home).toContain(COPY.en.home.posterAlt);
  });
});

describe("the stylesheet is direction-neutral", () => {
  const css = BASE + PAGES;
  it("uses no left or right properties", () => {
    expect(css).not.toMatch(
      /(margin|padding|border)-(left|right)|[^-]\b(left|right):/);
    expect(css).not.toMatch(/text-align:\s*(left|right)/);
  });
  it("shows a focus ring and honours reduced motion", () => {
    expect(css).toContain(":focus-visible");
    expect(css).toContain("prefers-reduced-motion:reduce");
  });
});
