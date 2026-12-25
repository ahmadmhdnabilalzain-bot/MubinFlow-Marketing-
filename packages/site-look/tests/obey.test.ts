// robots.txt is read and obeyed for websites by the cheap read and the
// look (LEDGER 5dq): a page it closes is not loaded. A local server.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../src/chromium";
import { createSiteLook } from "../src/look";
import { files } from "./kit";

const d = findChromium() !== null ? describe : describe.skip;
const hits: string[] = [];
let server: Server, url = "", robots = 200;

beforeAll(async () => {
  server = createServer((q, s) => {
    hits.push(q.url!);
    if (q.url === "/robots.txt") {
      s.writeHead(robots, { "content-type": "text/plain" });
      return s.end("User-agent: *\nDisallow: /closed");
    }
    s.writeHead(200, { "content-type": "text/html" });
    s.end("<title>T</title><body>Words here</body>");
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => { server.close(); });

const port = () => createSiteLook({ files: files(), allowLocal: true,
  seconds: 20 });
const read = async (...paths: string[]) => (await port().read("c1", {
  allowed: ["127.0.0.1"], addresses: paths.map((p) => url + p) }) as any);

d("robots.txt", () => {
  it("is asked once a site, and a closed page is not loaded",
    async () => {
      hits.length = 0; robots = 200;
      const r = await read("/open", "/closed/page", "/open2");
      expect(r.reads[0].read.text).toContain("Words");
      expect(r.reads[1].refused).toMatch(/robots\.txt does not allow/);
      expect(r.reads[2].read.text).toContain("Words");
      expect(hits).not.toContain("/closed/page");
      expect(hits.filter((h) => h === "/robots.txt")).toHaveLength(1);
    });

  it("closes everything when it cannot be read", async () => {
    hits.length = 0; robots = 503;
    const r = await read("/open");
    expect(r.reads[0].refused).toMatch(/robots\.txt could not be read/);
    expect(hits).not.toContain("/open");
  });

  it("allows all where there is none", async () => {
    robots = 404;
    const r = await read("/closed/page");
    expect(r.reads[0].read.text).toContain("Words");
  });

  it("holds for a look too", async () => {
    hits.length = 0; robots = 200;
    const r: any = await port().look("c1", { address: `${url}/closed`,
      view: "desktop", allowed: ["127.0.0.1"] });
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/robots\.txt does not allow/);
    expect(hits).not.toContain("/closed");
  });
});
