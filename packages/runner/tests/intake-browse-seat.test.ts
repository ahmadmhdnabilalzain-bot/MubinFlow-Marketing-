// The chat agent's web tools (LEDGER 5dq): a long page is read in
// parts, by where the next one starts. No model and no page.
import { describe, expect, it } from "vitest";
import { browseTools } from "../src/intake-browse-seat";

describe("the browsing tools", () => {
  it("passes on where the next part of a page starts", async () => {
    const asked: unknown[] = [];
    const none = { text: "{}", images: [] };
    const extra = browseTools({
      open: async (a, from) => { asked.push([a, from]); return none; },
      look: async () => none });
    await extra.call("web_open", { address: "https://a.example/" });
    await extra.call("web_open",
      { address: "https://a.example/", from: 30000 });
    expect(asked).toEqual([["https://a.example/", 0],
      ["https://a.example/", 30000]]);
  });
});
