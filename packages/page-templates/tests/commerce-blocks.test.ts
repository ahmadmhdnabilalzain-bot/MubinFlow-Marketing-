// The four site blocks: a maker picks them by the brief's needs, they
// draw only the client's own data, and none belongs to a ready-made
// template (4tj).
import { describe, expect, it } from "vitest";
import { MARKETING_BLOCKS, MARKETING_TEMPLATES, SITE_BLOCK_IDS,
  marketingBlockById, marketingLayoutFor, marketingSiteBlocksFor,
  marketingTemplateRender } from "../src/index";
import { site } from "./site-kit";
import { clientLine } from "../../../org/client-arabic/lines";

const ALL = { enquiries: true, appointments: true, articles: true,
  selling: true };

describe("attached to the registry", () => {
  it("the four blocks exist with unique ids", () => {
    const have = new Set(MARKETING_BLOCKS.map((b) => b.id));
    expect(have.size).toBe(MARKETING_BLOCKS.length);
    for (const id of SITE_BLOCK_IDS) expect(have.has(id)).toBe(true);
    expect(SITE_BLOCK_IDS).toHaveLength(4);
  });
  it("no ready-made template carries one (4tj)", () => {
    for (const t of MARKETING_TEMPLATES) {
      for (const id of SITE_BLOCK_IDS) {
        expect(t.blocks, t.id).not.toContain(id);
      }
    }
  });
});

describe("picked by the brief's needs", () => {
  it("each need picks its own block and nothing else", () => {
    expect(marketingSiteBlocksFor({})).toEqual([]);
    expect(marketingSiteBlocksFor({ enquiries: true }))
      .toEqual(["site-form"]);
    expect(marketingSiteBlocksFor({ appointments: true }))
      .toEqual(["site-booking"]);
    expect(marketingSiteBlocksFor({ articles: true }))
      .toEqual(["site-blog"]);
    expect(marketingSiteBlocksFor({ selling: true }))
      .toEqual(["site-shop"]);
    expect(marketingSiteBlocksFor(ALL)).toHaveLength(4);
  });
  it("sits before the closing band and keeps the template's rest", () => {
    const l = marketingLayoutFor("clinic-families", ALL);
    const i = l.indexOf("site-shop");
    expect(l.slice(i, i + 4)).toEqual(["site-shop", "site-booking",
      "site-blog", "site-form"]);
    expect(l[i + 4]).toBe("cta");
    expect(l[0]).toBe("nav");
    expect(marketingLayoutFor("clinic-families", {}))
      .toEqual(MARKETING_TEMPLATES.find((t) => t.id === "clinic-families")!
        .blocks);
  });
  it("a site with its own form drops the sample contact block", () => {
    expect(marketingLayoutFor("clinic-calm", { enquiries: true }))
      .not.toContain("contact");
    expect(marketingLayoutFor("clinic-calm", { selling: true }))
      .toContain("contact");
  });
});

describe("no sample, no ready-made site", () => {
  for (const id of SITE_BLOCK_IDS) {
    it(`${id} refuses to render without the client's data`, () => {
      expect(() => marketingTemplateRender("clinic-calm", {
        blocks: [id] })).toThrow(/needs the client's/);
    });
  }
  it("the form refuses a language it does not speak", () => {
    const s = site("en");
    s.form = { ...s.form!, languages: ["en"] };
    expect(() => marketingTemplateRender("clinic-calm", {
      settings: { lang: "ar" }, blocks: ["site-form"], site: s }))
      .toThrow(/does not speak/);
  });
});

describe.each(["en", "ar"] as const)("a built site in %s", (lang) => {
  const layout = marketingLayoutFor("clinic-families", ALL);
  const r = marketingTemplateRender("clinic-families", {
    settings: { lang }, blocks: layout, site: site(lang) });
  it("shows all four blocks, in the right direction", () => {
    for (const id of ["enquiry", "booking", "blog", "shop"]) {
      expect(r.body).toContain(`id="${id}"`);
    }
    expect(r.html).toContain(`dir="${lang === "ar" ? "rtl" : "ltr"}"`);
    expect(r.body).toContain('class="mf-form"');
  });
  it("the shop shows the client's own price and hides sold out", () => {
    expect(r.body).toContain(lang === "en" ? "AED 45.00"
      : `45.00 ${clientLine("site-shop.aed").ar}`);
    expect(r.body).not.toContain("Sold out");
    expect(r.body).toContain(lang === "en"
      ? "Return within 7 days" : "الإرجاع خلال");
  });
  it("the blog lists approved posts only, each in its own direction",
    () => {
      expect(r.body).toContain("/blog/winter-menu/");
      expect(r.body).toContain("/blog/winter-ar/");
      expect(r.body).not.toContain("draft-only");
      expect(r.body).toContain('dir="rtl"');
    });
  it("booking offers the free times and posts to the client's door",
    () => {
      expect(r.body).toContain('action="/api/book"');
      expect(r.body).toContain('type="radio"');
      expect(r.body).toContain("UAE");
    });
  it("holds no card field and no price the client did not give", () => {
    const plain = r.html.replace(/url\(data:[^)]*\)/g, "");
    expect(plain).not.toMatch(/card-number|cvv|cvc/i);
    expect(plain).not.toMatch(/https?:\/\/(?!test-client)/);
  });
});

describe("right to left stays inside the page", () => {
  it("the spam trap is not pushed off the left edge", () => {
    const r = marketingTemplateRender("clinic-families", {
      settings: { lang: "ar" }, blocks: ["site-form"], site: site("ar") });
    expect(r.html).toMatch(/\.mf-trap\{left:auto!important;/);
    expect(r.html).toContain("inset-inline-start:0!important");
  });
});

describe("ids are looked up like any block", () => {
  it("marketingBlockById finds them", () => {
    expect(marketingBlockById("site-shop").name).toMatch(/Shop/);
  });
});
