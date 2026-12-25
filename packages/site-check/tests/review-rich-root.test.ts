// Review of 5bb: the plan stands at the root of the built site, so a
// page in a language folder reads the same plan.
import { afterEach, describe, expect, it, vi } from "vitest";
import { scanRich } from "../src/bar/rich-media.mjs";

afterEach(() => vi.unstubAllGlobals());

const page = (href: string, asked: string[]) => {
  vi.stubGlobal("location", new URL(href));
  vi.stubGlobal("innerHeight", 800);
  vi.stubGlobal("scrollTo", () => undefined);
  vi.stubGlobal("performance", { getEntriesByType: () => [] });
  vi.stubGlobal("document", { body: { scrollHeight: 0 },
    querySelectorAll: () => [] });
  vi.stubGlobal("fetch", async (u: URL) => {
    asked.push(u.pathname);
    return { ok: u.pathname === "/rich-media.json",
      text: async () => "{}" };
  });
};

describe("5bb: the plan of a page in a folder", () => {
  it.each(["/", "/en/", "/ar/about.html"])("is read from %s", async (p) => {
    const asked: string[] = [];
    page(`http://127.0.0.1:8080${p}`, asked);
    expect((await scanRich()).plan).toBe("{}");
  });
});
