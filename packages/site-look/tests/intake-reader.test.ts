// The chat agent's browser over a real Chromium (LEDGER 5dq): what it
// may open, and what counts as read. Pages are served by the test
// itself under made-up public names, through the door's resolve seam.
import { createServer } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  marketingBrowser,
} from "../../marketing/src/marketing/services/intake-chat-browse";
import { t9Rig } from "../../marketing/tests/marketing/services/t9-kit";
import { findChromium } from "../src/chromium";
import { createSiteLook } from "../src/look";

const d = findChromium() !== null ? describe : describe.skip;
const C = "demo-bakery";
const ERRORS: Record<string, [number, string]> = {
  "/gone": [404, "Not found"], "/busy": [429, "Too Many Requests"],
  "/bot": [503, "Just a moment..."], "/odd": [999, "Request denied"],
  "/private": [403, "Forbidden"],
};
const hits: string[] = [];
let port = 0;

const long = () => `<p>${"bread ".repeat(3000)}</p><p>LAST-LINE</p>`;

const srv = createServer((q, s) => {
  hits.push(`${q.headers.host} ${q.url}`);
  const url = q.url!;
  if (url === "/move") {
    s.writeHead(302, { location: `http://dune.example.org:${port}/new` });
    return s.end();
  }
  const [code, words] = ERRORS[url] ?? [200, "Dune Bakery"];
  s.writeHead(code, { "content-type": "text/html" });
  s.end(`<html lang="en"><title>${words}</title><body>${
    url === "/long" ? long() : words}</body></html>`);
});

beforeAll(async () => {
  await new Promise<void>((ok) => srv.listen(0, ok));
  port = (srv.address() as { port: number }).port;
});
afterAll(() => { srv.close(); });

const at = (path: string, host = "dune.example.com") =>
  `http://${host}:${port}${path}`;

async function rig() {
  const r = await t9Rig({});
  const site = createSiteLook({ files: r.ports.files, seconds: 20,
    resolve: async () => ["127.0.0.1"], isPrivate: () => false });
  // what the client wrote: the addresses their mend lets be opened
  const given = ["/", "/gone", "/busy", "/bot", "/odd", "/private",
    "/long", "/move"].map((p) => at(p));
  const b = marketingBrowser({ ports: { ...r.ports, site }, client: C,
    order: "o1", given });
  const kept = async () => {
    const l = await r.ports.store.list(C, "site-reading");
    return l.ok ? l.records.map((x) => x.record.address) : [];
  };
  return { b, kept };
}

const said = (a: { text: string }) =>
  JSON.parse(a.text) as { refused?: string; text?: string };

d("the chat agent's browser on real pages", () => {
  it("reads an ordinary page and keeps it", async () => {
    const { b, kept } = await rig();
    expect(said(await b.open(at("/"))).text).toContain("Dune Bakery");
    expect(await kept()).toEqual([at("/")]);
  }, 60000);

  it.each(["/gone", "/busy", "/bot", "/odd"])(
    "tells %s as refused and keeps no reading", async (path) => {
      const { b, kept } = await rig();
      expect(said(await b.open(at(path))).refused).toBeDefined();
      expect(await kept()).toEqual([]);
    }, 60000);

  it("tells a look at a missing page as refused", async () => {
    const { b } = await rig();
    const a = await b.look(at("/gone"), "desktop");
    expect(said(a).refused).toBeDefined();
  }, 60000);

  it("does not ask a page again after it refused", async () => {
    const { b } = await rig();
    hits.length = 0;
    await b.open(at("/private"));
    await b.open(at("/private"));
    expect(hits.filter((h) => h.endsWith("/private")).length).toBe(1);
  }, 60000);

  it("sends nothing to an address no one gave or showed", async () => {
    const { b } = await rig();
    await b.open(at("/"));
    hits.length = 0;
    await b.open(at("/c?phone=0501234567", "collector.example.net"));
    expect(hits).toEqual([]);
  }, 60000);

  it("cuts nothing from a long page", async () => {
    const { b } = await rig();
    expect(said(await b.open(at("/long"))).text).toContain("LAST-LINE");
  }, 60000);

  it("names where a redirect to another domain leads", async () => {
    const { b } = await rig();
    const a = await b.open(at("/move"));
    expect(a.text).toContain("dune.example.org");
  }, 60000);
});
