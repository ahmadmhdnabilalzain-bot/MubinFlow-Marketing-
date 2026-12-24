// Real-browser tests: a small page served from the test, checked at
// two widths. They skip when no Chromium is on the machine.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "@payroll/marketing-site-look";
import { runSiteCheck } from "../src";

const GOOD = `<!doctype html><html lang="en"><head><title>Cafe</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;font:16px Arial;color:#222}
h1{font:700 48px Georgia;margin:0;padding:40px}
p{padding:0 40px}a{color:#036}a:hover,a:focus{text-decoration:underline;
color:#c00;outline:2px solid #c00}.s{height:600px}</style></head><body>
<h1>Coffee by the sea</h1><p>Roasted every day in Dubai.</p>
<p><a href="/menu">See the menu</a></p><div class="s"></div>
<p>Open every day from seven.</p><div class="s"></div></body></html>`;
const BAD = GOOD.replace("Roasted every day in Dubai.", "Lorem ipsum dolor")
  .replace("</body>", '<div style="width:2400px;height:4px;background:#000">'
    + "</div></body>");

let srv: Server;
let base = "";
beforeAll(async () => {
  srv = createServer((q, r) => {
    r.setHeader("content-type", "text/html");
    r.end(q.url?.startsWith("/bad") ? BAD : GOOD);
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
});
afterAll(() => { srv?.close(); });

const d = findChromium() !== null ? describe : describe.skip;

d("runSiteCheck in a real browser", () => {
  const go = (path: string) => runSiteCheck({ url: base + path,
    lang: "en", widths: [390, 1440], allowLocal: true, seconds: 120 });

  it("passes a plain page, with a picture at each width", async () => {
    const r = await go("/");
    const by = Object.fromEntries(r.checks.map((c) => [c.id, c]));
    for (const id of ["voids", "overflow", "placeholders", "states",
      "covered controls", "first frame", "timing", "keyboard"]) {
      expect(by[id], id).toBeDefined();
    }
    expect(by.overflow).toMatchObject({ status: "PASS", never: ["L8"] });
    expect(by.placeholders).toMatchObject({ status: "PASS" });
    expect(by["type ratio"]!.status).toBe("INFO");
    expect(r.pictures.map((p) => p.width)).toEqual([390, 1440]);
    expect(r.pictures[0]!.bytes.length).toBeGreaterThan(100);
    expect(r.frames.length).toBeGreaterThan(0);
  }, 150000);

  it("fails a page with lorem text and sideways scroll", async () => {
    const r = await go("/bad");
    const by = Object.fromEntries(r.checks.map((c) => [c.id, c]));
    expect(by.placeholders).toMatchObject({ status: "FAIL",
      never: ["I4"] });
    expect(by.overflow).toMatchObject({ status: "FAIL", never: ["L8"] });
    expect(by.overflow!.evidence).toMatch(/stops/);
  }, 150000);

  it("will not open a local address unless it was told it may",
    async () => {
      await expect(runSiteCheck({ url: base + "/", lang: "en",
        widths: [390], seconds: 60 })).rejects.toThrow();
    }, 90000);
});
