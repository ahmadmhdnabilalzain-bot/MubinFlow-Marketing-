// The words the block carries for the runtime, and the consent line's
// own direction when a page gives its own Arabic.
import { describe, expect, it } from "vitest";
import { FormSpec, renderBlock } from "../src";
import { notice } from "../src/notices";
import { spec } from "./kit";

const own = FormSpec.parse(spec({ consentText: {
  en: "I agree.", ar: "أوافق على الرد على استفساري." } }));

describe("block words", () => {
  it("carries the sent and failed words in the page's language", () => {
    for (const lang of ["en", "ar"] as const) {
      const h = renderBlock(own, lang);
      expect(h).toContain(`data-sent="${notice("received", lang)}"`);
      expect(h).toContain(`data-failed="${notice("held", lang)}"`);
      expect(h).toContain(`data-card="${notice("card", lang)}"`);
    }
  });
  it("sets an Arabic consent line right to left", () => {
    expect(renderBlock(own, "ar")).toContain(
      '<span lang="ar" dir="rtl">أوافق على الرد على استفساري.</span>');
    expect(renderBlock(own, "en")).toContain(
      '<span lang="en" dir="ltr">I agree.</span>');
  });
});
