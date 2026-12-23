// The skip link is parked on the start side, so an Arabic page gains no
// sideways scroll (a link parked far left would add one right to left).
import { describe, expect, it } from "vitest";
import { buildPage } from "../src/page";

const set = { id: "d", manifest: { frames: { count: 2 },
  files: [{ name: "a" }, { name: "b" }] },
  timeline: { total: 2, sectionVh: 200, stops: [] } };

describe("a right to left scroll page", () => {
  it("parks the skip link by logical side, not by left", () => {
    const html = buildPage({ title: "عنوان", posterAlt: "صورة",
      lang: "ar", dir: "rtl", sets: [set as never] });
    expect(html).toContain('dir="rtl"');
    expect(html).toContain(".sk-skip{position:absolute;"
      + "inset-inline-start:-9999px}");
    expect(html).not.toMatch(/left:-\d/);
  });
});
