// The cheap read says which system a site is built on, from what the
// page itself shows; none named where it shows none (LEDGER 5dq).
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../src/chromium";
import { createSiteLook } from "../src/look";
import { files } from "./kit";

const d = findChromium() !== null ? describe : describe.skip;
const pages: Record<string, string> = {
  "/wp": "<link rel=stylesheet href=/wp-content/themes/a/x.css>",
  "/gen": "<meta name=generator content='Drupal 10 (https://d.org)'>",
  "/shopify": "<script src='//cdn.shopify.com/s/files/a.js'></script>",
  "/wix": "<meta name=generator content='Wix.com Website Builder'>",
  "/webflow": "<html data-wf-site=abc>",
  "/plain": "",
};
let server: Server, url = "";

beforeAll(async () => {
  server = createServer((q, s) => {
    s.writeHead(q.url! in pages ? 200 : 404,
      { "content-type": "text/html" });
    s.end(`${pages[q.url!] ?? ""}<title>T</title><body>Hi</body>`);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => { server.close(); });

d("the system a site is built on", () => {
  it("is named from the page, or left out", async () => {
    const port = createSiteLook({ files: files(), allowLocal: true,
      seconds: 20 });
    const names = Object.keys(pages);
    const r: any = await port.read("c1", { allowed: ["127.0.0.1"],
      addresses: names.map((p) => url + p) });
    expect(Object.fromEntries(r.reads.map((x: any, i: number) =>
      [names[i], x.read.system]))).toEqual({ "/wp": "WordPress",
      "/gen": "Drupal", "/shopify": "Shopify", "/wix": "Wix",
      "/webflow": "Webflow", "/plain": undefined });
  });
});
