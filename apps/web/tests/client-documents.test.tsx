// LEDGER 4bn, by a real render of the screen a client reads a document
// on: no Author or Sign-off line, no agent id.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MarketingAgentId } from "@payroll/contract";

vi.mock("next-intl/server", () => ({ getTranslations: async () =>
  Object.assign((k: string) => k, { has: () => false }) }));
import { DocView } from "../src/components/doc-view";
import { clientWords } from "../src/lib/client-words";

const DOCS = {
  proposal: { author: "managing-director", signOff: { by:
    "account-manager" }, scope: "A website in two languages.",
    head: "- Author: `managing-director`\n- Sign-off: `account-manager`" },
  report: { summary: "Reach rose. The marketing-analyst checked it.",
    actions: [{ action: "Post twice", owner: "social-media-manager" }] },
  update: { done: ["Pages built"], next: [{ what: "Your approval",
    owner: "copywriter" }], note: "**Author:** project-manager" },
};
const html = async (body: Record<string, unknown>) =>
  renderToStaticMarkup(await DocView({ body }));

describe("the client's copy of a document", () => {
  it.each(Object.entries(DOCS))("%s: no header line, no agent id",
    async (_name, body) => {
      const page = await html(body);
      for (const id of MarketingAgentId.options) {
        expect(page).not.toContain(id);
      }
      expect(page).not.toMatch(/Author|Sign-?[Oo]ff/);
      expect(page).toContain("<article");
    });
  it("keeps the words that are the client's", async () => {
    expect(await html(DOCS.proposal)).toContain("two languages");
    expect(await html(DOCS.update)).toContain("Your approval");
    expect(clientWords("Hire a copywriter.")).toBe("Hire a copywriter.");
  });
});
