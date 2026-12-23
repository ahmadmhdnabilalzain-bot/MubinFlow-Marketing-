import { afterEach, describe, expect, it, vi } from "vitest";
import { safeFetch } from "../src/safe";

afterEach(() => vi.unstubAllGlobals());

describe("a redirect", () => {
  it("is not followed to a site that shuts us out", async () => {
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (u: string) => {
      asked.push(u);
      return new Response(null, { status: 302,
        headers: { location: "https://www.behance.net/x" } });
    });
    await expect(safeFetch("http://start.test/",
      { allowLocal: true, gapMs: 0 })).rejects.toThrow(/shuts out/);
    expect(asked).toEqual(["http://start.test/"]);
  });
});
