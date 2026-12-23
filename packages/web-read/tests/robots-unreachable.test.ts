// RFC 9309: a robots.txt that cannot be reached (no answer, or a server
// fault) means the site is not read; a 404 means it may be.
import { afterEach, describe, expect, it, vi } from "vitest";
import { crawl } from "../src/crawl";
import { map } from "../src/map";
import { read } from "../src/read";
import { forgetRobots, robotsCheck } from "../src/robots";

afterEach(() => { vi.unstubAllGlobals(); forgetRobots(); });

const o = { allowLocal: true, gapMs: 0 };
const page = () => new Response(`<html><body><main><p>${
  "cold room repair in Sharjah ".repeat(60)}</p></main></body></html>`,
  { headers: { "content-type": "text/html" } });

/** A site whose robots.txt does what `robots` does; `asked` lists
 * every path requested. */
function site(robots: () => Response) {
  const asked: string[] = [];
  vi.stubGlobal("fetch", async (u: string) => {
    const p = new URL(u).pathname;
    asked.push(p);
    return p === "/robots.txt" ? robots() : page();
  });
  return asked;
}

const DOWN: [string, () => Response][] = [
  ["a 503", () => new Response("", { status: 503 })],
  ["a timeout", () => { throw new DOMException("t", "TimeoutError"); }],
];

describe.each(DOWN)("robots.txt answering with %s", (_name, robots) => {
  it("stops a single read before the page is asked for", async () => {
    const asked = site(robots);
    await expect(read("http://down.test/a", o))
      .rejects.toThrow(/robots\.txt could not be read/);
    expect(asked).toEqual(["/robots.txt"]);
  });

  it("stops a map and a crawl, saying why", async () => {
    const asked = site(robots);
    const m = await map("http://down.test/", o);
    expect(m.urls).toEqual([]);
    expect(m.notes.join(" ")).toMatch(/robots\.txt could not be read/);
    const c = await crawl("http://down.test/", o);
    expect(c.pages).toEqual([]);
    expect(c.skipped[0]?.why).toMatch(/robots\.txt could not be read/);
    expect(new Set(asked)).toEqual(new Set(["/robots.txt"]));
  });
});

describe("robots.txt answering 404", () => {
  it("lets the page be read", async () => {
    site(() => new Response("", { status: 404 }));
    expect((await read("http://bare.test/a", o)).markdown)
      .toContain("Sharjah");
  });

  it("is seen after an outage, which is not remembered", async () => {
    let down = true;
    site(() => {
      if (down) { down = false; throw new Error("reset"); }
      return new Response("", { status: 404 });
    });
    expect((await robotsCheck("http://back.test/x", o)).ok).toBe(false);
    expect((await robotsCheck("http://back.test/x", o)).ok).toBe(true);
  });
});
