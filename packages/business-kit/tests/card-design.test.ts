import { describe, expect, it } from "vitest";
import { cardPage, cardRecOf } from "../src/card-page";
import { INSET } from "../src/card-css";
import { esc } from "../src/signature";
import { cardPageCheck } from "../src/card-check";
import { initials, mapUri, socialLink } from "../src/card-icons";
import { PAIRS, cardPals, ensure, mix } from "../src/card-style";
import { contrast, parseIdentity } from "@payroll/marketing-brand-kit";
import { tokensOf } from "../src/design";
import { viewOf } from "../src/gate";
import { parseSheet } from "../src/types";
import { identity, rawSheet, sheet } from "./fixtures";
import { PLACEHOLDER_PORTRAIT, cafeIdentity, cafeSheet, clinicIdentity,
  clinicSheet } from "./fixtures-more";

// a shop or clinic: only then may the page show its street address
const shop = { ...sheet, store: true };
const en = viewOf(shop, "en"), ar = viewOf(shop, "ar");
const html = cardPage(identity, en, en, ar, 0);
const pa = cardPage(identity, ar, en, ar, 0);
const ok = (h: string, l = "en") => cardPageCheck("x", h, l, []).ok;

describe("portrait and its fallback", () => {
  it("draws a monogram, not an image, when there is no photo", () => {
    expect(html).toContain('<div class="ph mono" role="img"');
    expect(html).toContain(">MH</div>");
    expect(html).not.toContain("<img");
  });
  it("shows the photo, and no monogram, when the sheet has one", () => {
    const v = viewOf(cafeSheet, "en");
    const h = cardPage(cafeIdentity, v, v, undefined, 0);
    expect(h).toContain(`<img class="ph" src="${PLACEHOLDER_PORTRAIT}"`);
    expect(h).not.toContain("ph mono");
    expect(ok(h)).toBe(true);
  });
  it("takes initials from Latin and from Arabic names", () => {
    expect(initials("Mariam Al Hosani")).toBe("MH");
    expect(initials("Cher")).toBe("C");
    expect(initials("مريم الحوسني")).toBe("م\u200Cح");   // article dropped
    expect(pa).toContain("م\u200Cح</div>");
  });
  it("fails when the portrait slot is gone, or both are drawn", () => {
    expect(ok(html.replace('class="ph mono"', 'class="x"'))).toBe(false);
    const both = html.replace('<section class="who">', '<section class="who">' +
      '<img class="ph" src="data:image/png;base64,AA==">');
    expect(ok(both)).toBe(false);
  });
});

describe("contact rows: one list, nothing said twice", () => {
  const list = /<ul class="rows">([\s\S]*?)<\/ul>/.exec(html)![1]!;
  const links = list.match(/<li><a [\s\S]*?<\/a><\/li>/g)!;
  it("has call, WhatsApp, email, website and map as links, with icons", () => {
    expect(links).toHaveLength(5);
    for (const l of links) {
      expect(l).toMatch(/<span class="ico"><svg[^>]*aria-hidden="true"/);
      expect(l).toMatch(/<small>[A-Za-z ]+<\/small>/);
    }
    expect(list).toContain('href="tel:+971501111111"');
    expect(list).toContain('href="https://wa.me/971500000000"');
    expect(list).toContain('href="mailto:mariam@kuthban.example"');
    expect(list).toContain('href="https://kuthban.example"');
    expect(list).toContain("google.com/maps/search/?api=1&amp;query=" +
      "Office%201");
  });
  it("has no icon row repeating the list, and shows each value once", () => {
    expect(html).not.toContain('class="acts');
    const shown = list.match(/<bdi dir="ltr">[^<]*<\/bdi>/g)!;
    expect(new Set(shown).size).toBe(shown.length);
    expect(html.split('<bdi dir="ltr">+971 50 111 1111</bdi>')).toHaveLength(2);
    expect(html.match(/mariam@kuthban\.example</g)).toHaveLength(1);
  });
  it("uses no icon font and no outside image", () => {
    expect(html).not.toMatch(/icomoon|fontawesome/i);
    expect(html).not.toMatch(/(src|href)="https?:\/\/[^"]*\.(png|svg|jpg)/);
  });
  it("links social profiles it knows, and skips what it does not", () => {
    expect(socialLink("Instagram", "@kuthban.example")?.href)
      .toBe("https://instagram.com/kuthban.example");
    expect(socialLink("LinkedIn", "company/kuthban")?.href)
      .toBe("https://www.linkedin.com/company/kuthban");
    expect(socialLink("X", "@k")?.icon).toBe("x");
    expect(socialLink("Myspace", "@k")).toBeUndefined();
    expect(socialLink("Myspace", "https://m.example/k")?.icon).toBe("link");
    expect(socialLink("Instagram", "<script>")?.href).not.toContain("<");
    expect(html).toContain('aria-label="Instagram"');
    expect(mapUri("A & B, Dubai")).toContain("A%20%26%20B%2C%20Dubai");
  });
  it("leaves out rows the sheet cannot back", () => {
    const raw = { ...rawSheet, whatsapp: undefined, web: undefined,
      social: [] };
    const v = viewOf(parseSheet(raw), "en");
    const h = cardPage(identity, v, v, undefined, 0);
    expect(h).not.toContain("wa.me");
    expect(h).not.toContain('class="soc');
    expect(ok(h)).toBe(true);
  });
  it("fails on a lost icon or words, a repeat row, a shown-twice value", () => {
    expect(ok(html.replace(/<li><a ([^>]*)><span class="ico"><svg/,
      '<li><a $1><span class="ico"><i'))).toBe(false);
    expect(ok(html.replace("<small>Email</small>", ""))).toBe(false);
    expect(ok(html.replace('<div class="card',
      '<nav class="acts"></nav><div class="card'))).toBe(false);
    const dup = html.replace("<li>", "<li><b><bdi dir=\"ltr\">" +
      "+971 50 111 1111</bdi></b></li><li>");
    expect(ok(dup)).toBe(false);
    expect(ok(html.replace('<details class="share">', "<details>")))
      .toBe(false);
    expect(ok(html.replace('<div class="bar"><a class="save"',
      '<div class="bar"><a class="x"'))).toBe(false);
  });
});

describe("card bans on the page (LEDGER 4tb)", () => {
  it("shows no street address unless the sheet says it is a store", () => {
    const v = viewOf(sheet, "en");
    const h = cardPage(identity, v, v, undefined, 0);
    expect(h).not.toContain("Office 1");
    expect(h).not.toContain("maps/search");
    expect(html).toContain("Office 1");
  });
  it("shows the web address bare and links the full one", () => {
    expect(html).toContain('<bdi dir="ltr">kuthban.example</bdi>');
    expect(html).not.toContain(">https://kuthban.example<");
    expect(html).toContain('href="https://kuthban.example"');
  });
  it("makes a record that says what the page says", () => {
    for (const [v, page] of [[en, html], [ar, pa]] as const) {
      const r = cardRecOf(identity, v, 0);
      for (const l of r.lines.filter((x) => x.role !== "label")) {
        expect(page).toContain(esc(l.text));
      }
      expect(r.insetPx).toBe(INSET);
      expect(page).toContain(`margin:24px ${INSET}px 0`);
      expect(r.dir).toBe(v.dir);
      for (const h of r.hexes) expect(page.toUpperCase()).toContain(h);
    }
  });
  it("sets no tracking on the Arabic title line", () => {
    const css = /<style>([\s\S]*?)<\/style>/.exec(pa)![1]!;
    expect(css).toContain("[dir=rtl] .role{letter-spacing:0}");
  });
});

describe("Arabic mirror", () => {
  it("is right to left, with Arabic words on every control", () => {
    expect(pa).toContain('<html lang="ar" dir="rtl">');
    for (const w of ["حفظ جهة الاتصال", "الهاتف", "البريد الإلكتروني",
      "الموقع الإلكتروني", "العنوان", "WhatsApp", "مشاركة", "امسح للحفظ"]) {
      expect(pa).toContain(w);
    }
    expect(pa).not.toContain(">Save contact<");
    expect(ok(pa, "ar")).toBe(true);
  });
  it("lays out with logical sides only, so it mirrors by itself", () => {
    const css = /<style>([\s\S]*?)<\/style>/.exec(pa)![1]!;
    expect(css).not.toMatch(/(^|[;{ ])(left|right):/);
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)/);
    expect(css).toContain("inset-inline-start");
  });
  it("keeps numbers, links and addresses in left-to-right islands", () => {
    expect(pa).toContain('<bdi dir="ltr">+971 50 111 1111</bdi>');
    expect(pa).toContain('<bdi dir="ltr">kuthban.example</bdi>');
    expect(pa).toContain("مكتب 1، برج المثال، دبي");
  });
  it("renders mirrored in Chromium: icons sit at the right", async () => {
    const { createRequire } = await import("node:module");
    const { chromium } = createRequire(import.meta.url)("playwright");
    const b = await chromium.launch();
    const pos = async (h: string) => {
      const page = await b.newPage({ viewport: { width: 390, height: 844 } });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setContent(h);
      const r = await page.evaluate(() => {
        const x = (s: string) => document.querySelector(s)!
          .getBoundingClientRect();
        return { act: x(".rows .ico").left, logo: x(".logo").left,
          save: x(".save").left, share: x(".share summary").left,
          over: document.documentElement.scrollWidth > innerWidth };
      });
      await page.close();
      return r;
    };
    const a = await pos(pa), e = await pos(html);
    await b.close();
    expect(a.act).toBeGreaterThan(300);        // icon: right-hand end
    expect(e.act).toBeLessThan(80);            // icon: left-hand end
    expect(a.logo).toBeGreaterThan(e.logo);
    expect(a.save).toBeGreaterThan(a.share);   // share swaps sides
    expect(e.save).toBeLessThan(e.share);
    expect(a.over || e.over).toBe(false);      // no sideways scroll
  }, 60_000);
});

describe("colour and contrast, light and dark", () => {
  const dull = parseIdentity({ ...JSON.parse(JSON.stringify(identity)),
    palette: [
      { id: "blue", name: "Pale", hex: "#F2C230", role: "primary" },
      { id: "gold", name: "Gold", hex: "#F7D66A", role: "accent" },
      { id: "sand", name: "Sand", hex: "#FFFDF4", role: "neutral" },
      { id: "ink", name: "Ink", hex: "#1B2430", role: "neutral" }] });
  const dark = parseIdentity({ ...JSON.parse(JSON.stringify(identity)),
    palette: [
      { id: "blue", name: "Navy", hex: "#050B2E", role: "primary" },
      { id: "gold", name: "Gold", hex: "#C9921B", role: "accent" },
      { id: "sand", name: "Sand", hex: "#F6F2E9", role: "neutral" },
      { id: "ink", name: "Ink", hex: "#1B2430", role: "neutral" }] });
  it("holds 4.5:1 for every text pair, in both modes, for five kits", () => {
    for (const id of [identity, clinicIdentity, cafeIdentity, dull, dark]) {
      const p = cardPals(tokensOf(id));
      for (const m of [p.light, p.dark]) {
        for (const [a, b] of PAIRS) {
          expect(contrast(m[a], m[b]), `${id.slug} ${a}/${b}`)
            .toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
  it("takes its colours from the kit", () => {
    const p = cardPals(tokensOf(clinicIdentity));
    expect(p.light.c1).toBe("#1E7A5C");
    expect(p.light.ac).toBe("#E8735A");
    expect(p.light.bg).toBe("#F4F8F6");
    expect(cardPage(clinicIdentity, viewOf(clinicSheet, "en"),
      viewOf(clinicSheet, "en"), undefined, 0)).toContain("#1E7A5C");
  });
  it("ships a dark set and respects reduced motion", () => {
    expect(html).toContain("@media (prefers-color-scheme:dark)");
    expect(html).toContain("@media (prefers-reduced-motion:reduce)");
    expect(html).toContain("animation:none!important");
    expect(html).not.toMatch(/gsap/i);
  });
  it("fails on low contrast in either mode, and without dark or motion", () => {
    const light = /--tx:(#[0-9A-F]{6})/.exec(html)![1]!;
    const bg = /--bg:(#[0-9A-F]{6})/.exec(html)![1]!;
    expect(ok(html.replace(`--tx:${light}`, `--tx:${bg}`))).toBe(false);
    const k = html.indexOf("@media (prefers-color-scheme:dark)");
    const tail = html.slice(k).replace(/--mu:#[0-9A-F]{6}/,
      "--mu:#000000");
    expect(ok(html.slice(0, k) + tail)).toBe(false);
    expect(ok(html.replace("prefers-reduced-motion:reduce", "x"))).toBe(false);
    expect(ok(html.replace("prefers-color-scheme:dark", "x"))).toBe(false);
  });
  it("derives helpers correctly", () => {
    expect(mix("#000000", "#FFFFFF", 0.5)).toBe("#808080");
    expect(contrast(ensure("#777777", "#FFFFFF", 7, "#000000"),
      "#FFFFFF")).toBeGreaterThanOrEqual(7);
  });
});
