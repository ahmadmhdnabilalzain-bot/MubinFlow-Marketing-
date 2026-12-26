// A refusal line with no approved Arabic is shown in English on the
// Arabic page too, and says so: lang="en", read left to right.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import en from "../src/messages/en.json";
import { Refusal } from "../src/components/refusal";

const shown = vi.hoisted(() => ({ lines: {} as Record<string, string> }));
vi.mock("next-intl/server", () => ({
  getTranslations: async () => Object.assign(
    (k: string) => shown.lines[k], { has: (k: string) => k in shown.lines }),
}));

const draw = async (lines: Record<string, string>) => {
  shown.lines = lines;
  return renderToStaticMarkup(
    await Refusal({ code: "not-offered", message: "" }));
};

describe("a held refusal line", () => {
  it("is marked as English", async () => {
    const html = await draw({ "not-offered": en.refusal["not-offered"] });
    expect(html).toContain('lang="en" dir="ltr"');
  });
  it("an Arabic line is not marked", async () => {
    const html = await draw({ "not-offered": "سطر" });
    expect(html).not.toContain('lang="en"');
  });
});
