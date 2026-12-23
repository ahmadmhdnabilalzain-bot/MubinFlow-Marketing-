// RFC 9309: a robots.txt behind more than five redirects counts as no
// file; an address the guard refuses stays refused.
import { afterEach, describe, expect, it, vi } from "vitest";
import { read } from "../src/read";
import { forgetRobots, robotsCheck } from "../src/robots";

afterEach(() => { vi.unstubAllGlobals(); forgetRobots(); });
const page = () => new Response(`<html><body><main><p>${
  "cold room repair in Sharjah ".repeat(60)}</p></main></body></html>`,
  { headers: { "content-type": "text/html" } });
const to = (location: string) =>
  new Response(null, { status: 301, headers: { location } });

describe("a robots.txt that redirects for ever", () => {
  it("leaves the site readable", async () => {
    vi.stubGlobal("fetch", async (u: string) =>
      new URL(u).pathname === "/robots.txt" ? to("/robots.txt") : page());
    const r = await read("http://loop.test/a",
      { allowLocal: true, gapMs: 0 });
    expect(r.markdown).toContain("Sharjah");
  });
  it("still refuses a redirect to a private address", async () => {
    vi.stubGlobal("fetch", async () => to("http://10.0.0.5/robots.txt"));
    await expect(robotsCheck("http://93.184.216.34/x", { gapMs: 0,
      send: fetch })).rejects.toThrow(/refused/);
  });
});
