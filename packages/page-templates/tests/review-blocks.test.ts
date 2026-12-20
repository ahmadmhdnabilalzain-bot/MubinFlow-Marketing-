// Review: faults found reading the site blocks cold.
import { describe, expect, it } from "vitest";
import { marketingLayoutFor, marketingTemplateRender } from "../src/index";
import { site } from "./site-kit";

describe("copy override keys (review)", () => {
  it("a key from the object prototype is an unknown copy field", () => {
    for (const k of ["constructor", "toString", "hasOwnProperty"]) {
      expect(() => marketingTemplateRender("clinic-families",
        { copy: { [k]: "x" } as never }), k).toThrow(/unknown copy field/);
    }
  });
});

describe("a template wears the solo class by what is drawn (review)", () => {
  it("a one-block template given more blocks is not solo", () => {
    const blocks = marketingLayoutFor("app-home", { enquiries: true });
    expect(blocks.length).toBeGreaterThan(1);
    const r = marketingTemplateRender("app-home",
      { blocks, site: site("en") });
    expect(r.body.split("\n")[0]).not.toContain("mt-solo");
  });
  it("a one-block template drawn alone keeps it", () => {
    const r = marketingTemplateRender("app-home");
    expect(r.body.split("\n")[0]).toContain("mt-solo");
  });
});
