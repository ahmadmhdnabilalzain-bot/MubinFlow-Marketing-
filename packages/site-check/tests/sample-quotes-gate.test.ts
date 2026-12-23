// The publish gate turns away a page that still carries a sample
// testimonial, in either language.
import { describe, expect, it } from "vitest";
import { SAMPLE_LABEL } from "../../page-templates/src/sample-quotes";
import { SAMPLE_EN } from "../../ui-library/src/samples";
import { SAMPLE_AR } from "../../ui-library/src/samples-ar";
// @ts-expect-error plain module without types
import { placeholderResult } from "../src/bar/checks.mjs";
// @ts-expect-error plain module without types
import * as rules from "../src/bar/rules.mjs";

const found = (line: string): string[] => rules.findPlaceholders(line);

describe("the publish gate and sample testimonials", () => {
  it.each(Object.entries(SAMPLE_LABEL))("stops the %s label",
    (_l, label) => expect(found(label)).toHaveLength(1));

  it.each([...SAMPLE_EN.quotes, ...SAMPLE_AR.quotes])(
    "stops the sample quote $quote", (q) => {
      expect(found(`“${q.quote}”`)).toHaveLength(1);
      expect(found(q.role)).toHaveLength(1);
    });

  it("lets a client's own review through", () => {
    for (const line of ["They fixed our cold room the same day.",
      "أصلحوا غرفة التبريد في اليوم نفسه، شكرا.", "Manager", "مدير",
      "نقدّم لكل عميل عينة قبل الطلب"]) {
      expect(found(line), line).toEqual([]);
    }
  });

  it("fails the placeholders check on an Arabic page", () => {
    const r = placeholderResult({ phone: { text: { text:
      `مرحبا\n${SAMPLE_LABEL.ar}` } } });
    expect(r.status).toBe("FAIL");
  });
});
