// Headline emphasis runs (T11): the parser, the HTML it makes, the
// limits on what a reader sees, and pictures with every run drawn.
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { familyOf } from "../src/families";
import { pageOf } from "../src/page";
import { chromiumReady, launch, renderSlide } from "../src/render";
import { runsHtml, runsOf, visibleOf, widthFactor } from "../src/runs";
import { MARKETING_LIMITS, type FamilyDef, type MarketingRole }
  from "../src/types";
import { AR, EN, input, tmp } from "./kit";

const cls = (s: string, l: "en" | "ar" = "en") => runsHtml(s, l)
  .replace(/<span class="rn (r-\w)">/g, "[$1:").replace(/<\/span>/g, "]");

describe("the parser", () => {
  const table: [string, string][] = [
    ["plain words", "plain words"],
    ["less *booze* all", "less [r-i:booze] all"],
    ["a **heavy** one", "a [r-b:heavy] one"],
    ["the ==marker== bar", "the [r-m:marker] bar"],
    ["a ~glow~ here", "a [r-g:glow] here"],
    ["**a *b* c**", "[r-b:a [r-i:b] c]"],
    ["==**x**==", "[r-m:[r-b:x]]"],
    ["a *b ~c~ d*", "a [r-i:b [r-g:c] d]"],
  ];
  for (const [src, html] of table) {
    it(`reads ${JSON.stringify(src)}`, () => {
      expect(cls(src)).toBe(html);
    });
  }

  it("leaves unbalanced marks as text", () => {
    for (const s of ["*open", "close*", "==half", "a ~ b", "**x*",
      "2 * 3 * 4", "~5 km", "a == b", "****"]) {
      expect(cls(s), s).not.toMatch(/\[r-/);
      expect(visibleOf(s), s).toBe(s);
    }
    expect(visibleOf("**x* y")).toBe("**x* y");
  });

  it("keeps the words when a mark crosses another", () => {
    expect(visibleOf("*a ~b* c~")).toBe("a ~b c~");
  });

  it("escapes markup and never makes a tag of it", () => {
    const h = runsHtml("<img src=x onerror=1> *<b>x</b>* &", "en");
    expect(h).not.toMatch(/<img|<b>/);
    expect(h).toContain("&lt;img");
    expect(h).toContain("&amp;");
    expect(h).toContain('<span class="rn r-i">&lt;b&gt;x&lt;/b&gt;</span>');
  });

  it("sets Arabic digits and draws no italic or glow in Arabic", () => {
    const h = runsHtml("شاي *العصر* ~٤٩~ ==2026== **ب**", "ar");
    expect(h).not.toMatch(/r-i|r-g/);
    expect(h).toContain("r-m");
    expect(h).toContain("r-b");
    expect(h).toContain("٢٠٢٦");
    expect(h).toContain("العصر");
    expect(visibleOf("شاي *العصر*")).toBe("شاي العصر");
  });

  it("measures heavy letters and markers as wider", () => {
    expect(widthFactor("plain words", "en")).toBe(1);
    expect(widthFactor("**heavy** words", "en")).toBeGreaterThan(1);
    expect(widthFactor("==mark== words", "en"))
      .toBeGreaterThan(widthFactor("**mark** words", "en"));
    expect(widthFactor("==ab==", "ar")).toBeGreaterThan(1);
    expect(widthFactor("*a* ~b~", "ar")).toBe(1);
  });

  it("is a tree of runs", () => {
    expect(runsOf("a *b*")).toEqual([{ text: "a " },
      { kind: "italic", kids: [{ text: "b" }] }]);
  });
});

describe("the page", () => {
  const long = (n: number) => "x".repeat(n);

  it("counts the characters a reader sees against the limit", () => {
    const max = MARKETING_LIMITS.headline;
    const ok = `**${long(max - 4)}** ==ab==`;       // raw is over, seen is 70
    expect(ok.length).toBeGreaterThan(max);
    expect(() => pageOf(input({ copy: { headline: ok } }))).not.toThrow();
    expect(() => pageOf(input({ copy: { headline: `${long(max)} y` } })))
      .toThrow(/headline is 72 characters/);
  });

  it("puts the spans in the headline and the css in the page", () => {
    const html = pageOf(input({ copy: { headline: "A ==SUPER== *power*" } }));
    expect(html).toContain('<h1 data-fit>A <span class="rn r-m">SUPER');
    expect(html).toContain(".r-m{background:var(--a)");
    expect(html).toContain("html[dir=rtl] .r-m{background:linear-gradient");
  });

  it("refuses a headline that is only marks", () => {
    expect(() => pageOf(input({ copy: { headline: "  " } })))
      .toThrow(/headline is empty/);
  });

  it("leaves an unmarked headline exactly as before", () => {
    const html = pageOf(input({ copy: EN }));
    expect(html).toContain(">Afternoon tea, the slow way<");
    expect(html).not.toContain('class="rn');
  });

  it("sets a marked headline smaller than the same words plain", () => {
    const px = (h: string) => Number(/--hs:(\d+)px/.exec(pageOf(input({
      family: "poster", copy: { headline: h } })))![1]);
    const plain = "Fresh luqaimat every Friday in Dubai Marina";
    expect(px("**Fresh luqaimat** every ==Friday== in Dubai Marina"))
      .toBeLessThanOrEqual(px(plain));
  });
});

// The pictures need a Chromium; without one they are skipped.
const describe2 = chromiumReady() ? describe : describe.skip;
let b: Browser;
beforeAll(async () => { if (chromiumReady()) b = await launch(); });
afterAll(async () => { await b?.close(); });

const EN_ALL = { headline: "A *slow* **warm** ==welcome== ~tonight~",
  kicker: "Now open", body: "Brass pots and fresh mint.", cta: "Book" };
const AR_ALL = { headline: "شاي *العصر* **الدافئ** ==الليلة== ~هنا~",
  kicker: "افتتحنا", body: "إبريق نحاسي ونعناع طازج.", cta: "احجز" };

describe2("pictures with the runs drawn", () => {
  const roles: [MarketingRole, "4:5" | "9:16"][] = [["post", "4:5"],
    ["cover", "4:5"], ["story", "9:16"]];
  for (const fam of ["hearth", "poster", "statement"]) {
    for (const lang of ["en", "ar"] as const) {
      it(`${fam} ${lang}: post, cover and story, nothing spills`,
        async () => {
          const dir = tmp(`runs-${fam}-${lang}`);
          const bad: string[] = [];
          for (const [role, shape] of roles) {
            const i = input({ family: fam, role, shape, lang,
              copy: lang === "en" ? EN_ALL : AR_ALL });
            // The runs must be real spans, else "no spill" proves nothing.
            expect(pageOf(i), `${fam} ${role}`).toContain('class="rn r-m"');
            const r = await renderSlide(i, path.join(dir, `${role}.png`), b);
            if (r.overflow.length) bad.push(`${role}: ${r.overflow}`);
          }
          expect(bad).toEqual([]);
        });
    }
  }

  it("fits the Arabic marker to the glyph run, clear of everything",
    async () => {
      const i = input({ family: "poster", role: "cover", shape: "4:5",
        lang: "ar", copy: { headline:
          "شاي ==العصر الدافئ== على مهل الليلة هنا", kicker: "افتتحنا",
        body: "إبريق نحاسي", cta: "احجز" } });
      const r = await renderSlide(i, path.join(tmp("runs-ar-marker"),
        "x.png"), b);
      expect(r.overflow.filter((x) => /marker/.test(x))).toEqual([]);
      expect(pageOf(i)).toContain("1.15em no-repeat");
    });

  it("flags a marker box that touches a picture", async () => {
    const hearth = familyOf("hearth", true);
    const fam: FamilyDef = { ...hearth, html: { ...hearth.html,
      post: `<div class="s"><h1 data-fit>{headline}</h1><div class="ph"
        style="position:absolute;left:300px;top:90px;width:600px;
        height:900px;background:#888"></div></div>` } };
    const r = await renderSlide(input({ role: "post", lang: "ar",
      copy: { headline: "شاي ==العصر الدافئ== على مهل" } }),
    path.join(tmp("runs-ar-fault"), "x.png"), b, fam);
    expect(r.overflow.join()).toMatch(/marker box overlaps/);
  });

  it("still finds a marked headline that outgrows its box", async () => {
    const hearth = familyOf("hearth", true);
    const fam: FamilyDef = { ...hearth, html: { ...hearth.html,
      post: `<div class="s"><h1 data-fit style="height:60px;overflow:hidden;
        font-size:120px">{headline}</h1></div>` } };
    const r = await renderSlide(input({ role: "post", copy: { headline:
      "Two **long lines** of ==words== that will not fit" } }),
    path.join(tmp("runs-fault"), "x.png"), b, fam);
    expect(r.overflow.join()).toMatch(/spills/);
  });
});
