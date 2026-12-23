import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pageChecks } from "../src/checks-page";
import { crawl } from "../src/crawl";
import { Fetcher } from "../src/fetch";
import { mapMove } from "../src/mapper";
import { Bag } from "../src/rules";

const html = (title: string, body = "") => `<!doctype html><title>${title}
</title><body>${body}</body>`;
// windows-1256 bytes for the Arabic word for "home"
const AR = Buffer.from([0xc7, 0xe1, 0xd1, 0xc6, 0xed, 0xd3, 0xed, 0xc9]);
let site: Server, away: Server, url = "";

const serve = (on: Parameters<typeof createServer>[1], host: string) =>
  new Promise<[Server, string]>((ok) => {
    const s = createServer(on!);
    s.listen(0, host, () => ok([s,
      `http://${host}:${(s.address() as AddressInfo).port}/`]));
  });

beforeAll(async () => {
  const other = await serve((_q, r) => {
    r.writeHead(200, { "content-type": "text/html" });
    r.end(html("Somebody else"));
  }, "127.0.0.2");
  away = other[0];
  const page = (r: import("node:http").ServerResponse, b: Buffer | string,
    type = "text/html; charset=utf-8") => {
    r.writeHead(200, { "content-type": type }); r.end(b);
  };
  const mine = await serve((q, r) => {
    const to = (l: string) => { r.writeHead(301, { location: l }); r.end(); };
    if (q.url === "/") return page(r, html("Home of the shop we audit",
      "<a href=/a>a</a><a href=/old>o</a><a href=/out>x</a>"
      + "<a href=/ar>ar</a>"));
    if (q.url === "/a") return page(r, html("The page about our things"));
    if (q.url === "/old") return to("/a");
    if (q.url === "/out") return to(other[1]);
    if (q.url === "/ar") return page(r, Buffer.concat([Buffer.from(
      "<title>"), AR, Buffer.from("</title><body></body>")]),
    "text/html; charset=windows-1256");
    r.writeHead(404); r.end();
  }, "127.0.0.1");
  [site, url] = mine;
});
afterAll(() => { site.close(); away.close(); });

const read = () => crawl(new Fetcher({ gapMs: 0, allowLocal: true }),
  url, 20);

describe("review-audit: what belongs to the client's site", () => {
  it("leaves a page on another site out", async () => {
    const c = await read();
    expect(c.pages.map((p) => p.title)).not.toContain("Somebody else");
    expect(c.skipped.map((s) => s.url)).toContain(`${url}out`);
  });
  it("does not report a redirected link as a twin page", async () => {
    const bag = new Bag();
    pageChecks(bag, (await read()).pages, url);
    expect(bag.list().map((f) => f.id)).not.toContain("title-duplicate");
  });
  it("reads a page in the character set it names", async () => {
    const c = await read();
    expect(c.pages.map((p) => p.title)).toContain("الرئيسية");
  });
});

describe("review-mapper: an address with a stray per cent", () => {
  it("is still mapped", () => {
    expect(mapMove([{ url: "https://a.example/50%-off" }],
      [{ url: "https://a.example/offers" }])).toHaveLength(1);
  });
});
