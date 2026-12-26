// The chat agent's web tools (LEDGER 5dq): a long page is read in
// numbered parts, and search goes through the host, never the model's
// own. No model and no page.
import { describe, expect, it } from "vitest";
import { browseTools } from "../src/intake-browse-seat";

describe("the browsing tools", () => {
  it("passes each ask to the browser, search among them", async () => {
    const asked: unknown[] = [];
    const none = { text: "{}", images: [] };
    const extra = browseTools({
      open: async (a, part) => { asked.push([a, part]); return none; },
      look: async () => none,
      search: async (w) => { asked.push(w); return none; },
      find: async (q) => { asked.push(q); return none; } });
    expect(extra.native).toBeUndefined();
    await extra.call("web_open", { address: "https://a.example/" });
    await extra.call("web_open",
      { address: "https://a.example/", part: 2 });
    await extra.call("google_listing", { query: "Dune Dubai" });
    await extra.call("web_find", { words: "Dune bakery Dubai" });
    expect(asked).toEqual([["https://a.example/", 1],
      ["https://a.example/", 2], "Dune Dubai", "Dune bakery Dubai"]);
  });
});
