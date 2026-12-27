// A change the team did not make: the client reads that the post stands as
// it was, with their own words and the reason beneath.
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MARKETING_AS_IT_WAS_LINE } from "@payroll/contract";

vi.mock("next-intl/server", () => ({
  getTranslations: async () => (k: string) => k,
  getLocale: async () => "en" }));

import { Versions } from "../src/components/client/versions";

const post = { id: "p", platform: "x", kind: "text", words: "w", media: [],
  dueAt: "2026-12-07T09:00:00Z", state: "ready", version: 2,
  withMaker: false, returned: [{ words: "say oat milk",
    at: "2026-12-07T09:00:00Z", asItWas: "The menu says plant milk." }] };

describe("a post given back as it was", () => {
  it("shows the line and the reason under their words", async () => {
    const html = renderToString(await Versions({ post }));
    const at = (x: string) => html.indexOf(x);
    expect(at(MARKETING_AS_IT_WAS_LINE.en)).toBeGreaterThan(at("oat milk"));
    expect(at("The menu says plant milk."))
      .toBeGreaterThan(at(MARKETING_AS_IT_WAS_LINE.en));
    // not a new version: it is the one they had
    expect(html).not.toContain("isNew");
  });
});
