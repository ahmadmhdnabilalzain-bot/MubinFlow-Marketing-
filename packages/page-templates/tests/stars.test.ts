import { describe, expect, it } from "vitest";
import { MARKETING_TEMPLATES, marketingTemplateRender } from "../src";

const id = MARKETING_TEMPLATES.find((t) =>
  t.blocks.includes("quotes-wall"))!.id;
const own = { text: "They fixed our cold room the same day.",
  name: "H. S.", role: "Manager" };
const body = (rating?: number) => marketingTemplateRender(id, {
  preview: true, copy: { quotes: [
    { ...own, ...(rating === undefined ? {} : { rating }) }] } }).body;

describe("stars on a client's testimonial", () => {
  it("are not shown when no rating is on file", () => {
    expect(body()).not.toContain("★");
  });
  it("show the rating the client gave", () => {
    expect(body(4).match(/★/g)).toHaveLength(4);
    expect(body(4)).toContain('aria-label="4 / 5"');
  });
  it.each([0, 6, 4.5])("refuse a rating of %s", (n) => {
    expect(() => body(n)).toThrow(/rating/);
  });
});
