import { describe, expect, it } from "vitest";
import { cardPage, tagline } from "../src/card-page";
import { cardPageCheck } from "../src/card-check";
import { cutOf } from "../src/card-art";
import { breakLines, drawn, widthOf } from "../src/card-type";
import { viewOf } from "../src/gate";
import { parseSheet } from "../src/types";
import { identity, rawSheet, sheet } from "./fixtures";
import { PLACEHOLDER_PORTRAIT, cafeIdentity, cafeSheet, clinicIdentity,
  clinicSheet } from "./fixtures-more";

const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");
const page = (id = identity, s = sheet, l: "en" | "ar" = "en") => {
  const a = viewOf(s, "en"), b = s.legalName.ar ? viewOf(s, "ar") : undefined;
  return cardPage(id, l === "en" ? a : b!, a, b, 0);
};
const ok = (h: string, l = "en") => cardPageCheck("x", h, l, []).ok;

describe("name set in the kit's face", () => {
  it("draws outlines, no font file, and names the text for readers", () => {
    const h = page();
    expect(h).toMatch(/<h1 class="dn" aria-label="Mariam Al Hosani"><svg/);
    expect(h.match(/<h1[\s\S]*?<\/h1>/)![0]).toContain("<path fill=");
  });
  it("shapes Arabic and breaks long names between words", () => {
    const a = drawn("noto-sans-arabic-bold", "مريم الحوسني", 44, 330);
    expect(a).toContain('aria-label="مريم الحوسني"');
    const lines = breakLines("inter-bold", "Dr Layla Example Al Mansoori " +
      "Hassan", 44, 330);
    expect(lines.length).toBeGreaterThan(1);
    for (const l of lines) {
      expect(widthOf("inter-bold", l, 44)).toBeLessThanOrEqual(330);
    }
  });
  it("fails when the name is plain text, not the kit's face", () => {
    const bad = page().replace(/<h1 class="dn"[^>]*>[\s\S]*?<\/h1>/,
      "<h1>Mariam Al Hosani</h1>");
    expect(ok(bad)).toBe(false);
  });
});

describe("kit faces embedded, nothing fetched", () => {
  it("embeds the Latin face, plus the Arabic one on Arabic pages", () => {
    const e = page(), a = page(identity, sheet, "ar");
    expect(e.match(/@font-face/g)).toHaveLength(1);
    expect(e).toContain('font-family:"Kit Latin";font-weight:100 900');
    expect(e).toContain("src:url(data:font/woff2;base64,");
    expect(a.match(/@font-face/g)).toHaveLength(2);
    expect(a).toContain('"Kit Arabic","Kit Latin",sans-serif');
    expect(e).toContain("SIL Open Font License 1.1");
  });
  it("fails on a fetched font and on missing faces", () => {
    const h = page();
    expect(ok(h.replace("url(data:font/woff2;base64,",
      "url(https://x.test/f.woff2#"))).toBe(false);
    expect(ok(h.replace(/@font-face\{font-family:/, "@x{font-family:")))
      .toBe(false);
  });
});

describe("cover made from the client's mark", () => {
  it("cuts by the mark: flat line, arc and angle for three kits", () => {
    expect(cutOf(identity)).toBe("flat");
    expect(cutOf(clinicIdentity)).toBe("arc");
    expect(cutOf(cafeIdentity)).toBe("angle");
    const paths = [page(), page(clinicIdentity, clinicSheet),
      page(cafeIdentity, cafeSheet)].map((h) =>
      /<svg class="cut"[^>]*><path d="([^"]+)"/.exec(h)![1]);
    expect(new Set(paths).size).toBe(3);
  });
  it("tiles the mark and uses the kit colours in the cover", () => {
    const h = page(clinicIdentity, clinicSheet);
    expect(h).toContain('<pattern id="mk"');
    expect(h).toContain('fill="#E8735A"');     // the clinic's own accent
    expect(page()).toContain('fill="#C9921B"');
  });
  it("takes a cover picture when the sheet has one, tinted", () => {
    const s = parseSheet({ ...rawSheet, cover: PLACEHOLDER_PORTRAIT });
    const h = page(identity, s);
    expect(h).toContain(`<header class="cover"><img src="` +
      PLACEHOLDER_PORTRAIT);
    expect(h).toContain('class="tint"');
    expect(h).not.toContain('class="art"');
    expect(ok(h)).toBe(true);
  });
  it("fails with no cover art and no cut", () => {
    expect(ok(page().replace(/<svg class="art"/, "<svg class=\"x\"")))
      .toBe(false);
    expect(ok(page().replace('<svg class="cut"', '<svg class="y"')))
      .toBe(false);
  });
});

describe("content beyond a contact list", () => {
  it("leads with the one action the sector wants", () => {
    expect(page()).toMatch(/class="feat[^>]*href="mailto:[^"]*subject=/);
    expect(page()).toContain("Request a quote");
    expect(page(clinicIdentity, clinicSheet)).toContain(
      "Book an appointment");
    expect(page(cafeIdentity, cafeSheet)).toContain("See the menu");
    expect(page(clinicIdentity, clinicSheet, "ar")).toContain("احجز موعداً");
  });
  it("fails without the featured action", () => {
    expect(ok(page().replace('<a class="feat', '<a class="x'))).toBe(false);
  });
  it("shows a tagline cut from the about text, one sentence", () => {
    expect(tagline("We build. And we fit out.")).toBe("We build.");
    expect(tagline("x".repeat(300)).length).toBeLessThanOrEqual(118);
    expect(page()).toContain(`<p class="tag">We build and fit out homes`);
    expect(en.about).toContain("We build");
    expect(ar.about).toContain("نبني");
  });
  it("lists services as chips and fills the work strip", () => {
    const h = page();
    expect(h.match(/<div class="chips[\s\S]*?<\/div>/)![0])
      .toContain("Interior fit-out");
    expect(h.match(/class="wk w\d"/g)).toHaveLength(3);
    const s = parseSheet({ ...rawSheet, work: [PLACEHOLDER_PORTRAIT,
      PLACEHOLDER_PORTRAIT, PLACEHOLDER_PORTRAIT] });
    const w = page(identity, s);
    expect(w.match(/<div class="wk"><img src="data:image/g)).toHaveLength(3);
    expect(ok(w)).toBe(true);
  });
  it("sets the hero start-aligned or centred by sector", () => {
    expect(page()).toContain('<main class="sta cl">');
    expect(page(clinicIdentity, clinicSheet)).toContain('<main class="cen');
    expect(page(cafeIdentity, cafeSheet)).toContain('<main class="cen');
  });
  it("keeps the Arabic page mirrored and ordered with the new parts", () => {
    const a = page(identity, sheet, "ar");
    expect(a).toContain("اطلب عرض سعر");
    expect(a).toContain("أعمالنا");
    expect(ok(a, "ar")).toBe(true);
  });
});

describe("entrance motion", () => {
  it("staggers cover, logo, portrait, name and sections in CSS only", () => {
    const h = page();
    for (const k of ["@keyframes drift", "@keyframes grow", "@keyframes rise",
      "animation-delay:calc(.55s + var(--n)*90ms)"]) {
      expect(h).toContain(k);
    }
    expect(h).not.toMatch(/<script|gsap/i);
    expect(h).toContain("animation:none!important");
  });
});
