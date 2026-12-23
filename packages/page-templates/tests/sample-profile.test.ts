// A published app-profile page shows no sample client and no sample
// quote's signature.
import { describe, expect, it } from "vitest";
import { MARKETING_TEMPLATES, marketingTemplateRender } from "../src";
import { formData } from "./forms-kit";

const profiles = MARKETING_TEMPLATES.filter((t) =>
  t.blocks.includes("screen-profile"));
const SAMPLE = /Client name|Example quote|اسم العميل|رأي توضيحي/;

describe.each(["en", "ar"])("an app-profile page (%s)", (lang) => {
  it("shows the sample card in a preview only", () => {
    expect(profiles.length).toBeGreaterThan(0);
    for (const t of profiles) {
      const body = (o: object) => marketingTemplateRender(t.id,
        { settings: { lang }, ...o }).body;
      expect(body({ preview: true }), t.id).toMatch(SAMPLE);
      expect(body({ site: formData() }), t.id).not.toMatch(SAMPLE);
    }
  });
});
