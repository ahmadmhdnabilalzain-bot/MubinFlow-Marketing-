// A post that waits for a date says so to the client, and shows none.
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl/server", () => ({
  getTranslations: async () => (k: string) => k,
  getLocale: async () => "en" }));

import { PieceFrame } from "../src/components/client/piece-frame";

const post = { id: "p", platform: "instagram", kind: "image", words: "w",
  media: [], dueAt: "2026-12-07T09:00:00Z", state: "ready", version: 1,
  withMaker: false, returned: [] };
const show = async (more: object) => renderToString(await PieceFrame({
  post: { ...post, ...more }, client: "c" }));

describe("a post with no date", () => {
  it("says the date is to be set, and no day", async () => {
    const html = await show({ noDate: "Date to be set" });
    expect(html).toContain("Date to be set");
    expect(html).not.toContain("<time");
    expect(html).not.toContain("2026");
  });

  it("a dated post shows its hour", async () => {
    expect(await show({})).toContain("<time");
  });
});
