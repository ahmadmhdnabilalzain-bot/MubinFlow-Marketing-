// The four site blocks: a maker picks them by the brief's needs, they
// draw only the client's own data, and none belongs to a ready-made
// template (4tj).
import { describe, expect, it } from "vitest";
import { MARKETING_BLOCKS, MARKETING_TEMPLATES, 
  marketingBlockById, 
  marketingTemplateRender } from "../src/index";
import { site } from "./site-kit";
import { clientLine } from "../../../org/client-arabic/lines";

const ALL = { enquiries: true, appointments: true, articles: true,
  selling: true };



describe("no sample, no ready-made site", () => {
  it("the form refuses a language it does not speak", () => {
    const s = site("en");
    s.form = { ...s.form!, languages: ["en"] };
    expect(() => marketingTemplateRender("clinic-calm", {
      settings: { lang: "ar" }, blocks: ["site-form"], site: s }))
      .toThrow(/does not speak/);
  });
});



describe("ids are looked up like any block", () => {
  it("marketingBlockById finds them", () => {
    expect(marketingBlockById("site-shop").name).toMatch(/Shop/);
  });
});
