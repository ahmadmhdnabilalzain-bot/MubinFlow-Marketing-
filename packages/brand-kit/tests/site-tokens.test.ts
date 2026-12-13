import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { captureTokens, cssSources, shadowTokens, siteTokens,
  type Group, type Token } from "../src";

const brand = {
  colour: { page: "#ffffff", background: "#0a3d62", text: "#222222",
    accent: "#e55039", palette: [{ hex: "#0a3d62", share: 0.5 },
      { hex: "#e55039", share: 0.2 }] },
  font: { headings: { family: "Georgia", sizes: [32, 48],
    weights: [700] }, body: { family: "Arial", sizes: [16],
    weights: [400] } },
  radius: { common: [{ px: 24, n: 3 }, { px: 8, n: 5 }] },
  spacing: { values: [8, 16, 24], base: 8 },
};

describe("shadows", () => {
  const css = [".a{box-shadow:0 2px 8px rgba(0,0,0,.2)}"
    + ".b{box-shadow:0 2px 8px rgba(0,0,0,.2)}"
    + ".c{box-shadow:0 1px 2px #000, 0 8px 24px rgba(0,0,0,.1)}"
    + ".d{box-shadow:none}"];
  it("orders by use and reads layers", () => {
    const s = shadowTokens(css);
    expect(Object.keys(s)).toEqual(["1", "2"]);
    expect(s["1"]!.$value).toMatchObject({ offsetY: "2px", blur: "8px" });
    expect(s["1"]!.$description).toBe("used 2 times");
    expect(Array.isArray(s["2"]!.$value)).toBe(true);
  });
});

describe("siteTokens", () => {
  const t = siteTokens(brand, ["a{box-shadow:0 1px 3px #000}"]);
  it("writes W3C tokens for each family", () => {
    expect(Object.keys(t)).toEqual(["color", "font", "space", "radius",
      "shadow"]);
    const c = t["color"] as Group;
    expect((c["text"] as Token).$value).toBe("#222222");
    expect((c["accent"] as Group)["500"]).toBeDefined();
    expect(((t["space"] as Group)["16"] as Token).$value).toBe("16px");
    expect(Object.keys(t["radius"] as Group)).toEqual(["8", "24"]);
  });
  it("puts the dark counterpart beside each ramp colour", () => {
    const step = ((t["color"] as Group)["accent"] as Group)["50"] as Token;
    expect(step.$extensions?.["mubinflow.dark"]).toMatch(/^#[0-9A-F]{6}$/);
  });
  it("refuses a reading that is not a brand", () => {
    expect(() => siteTokens({ nope: 1 })).toThrow();
  });
});

describe("cssSources", () => {
  it("keeps same-origin sheets only, at most five", () => {
    const html = '<style>a{}</style><link rel="stylesheet" href="/x.css">'
      + '<link rel="stylesheet" href="https://other.test/y.css">';
    const s = cssSources(html, "http://site.test/p");
    expect(s.inline).toEqual(["a{}"]);
    expect(s.links).toEqual(["http://site.test/x.css"]);
  });
});

const PAGE = `<!doctype html><html><head><title>Fixture</title>
<link rel="stylesheet" href="/s.css"></head><body>
<h1>Hello</h1><a class="btn" href="/x">Go</a></body></html>`;
const CSS = `body{margin:0;font-family:Arial;color:#222;background:#fff}
h1{font-family:Georgia;font-size:40px;padding:24px}
.btn{display:inline-block;background:#e55039;color:#fff;padding:16px 24px;
border-radius:24px;box-shadow:0 4px 12px rgba(0,0,0,.25)}`;

describe("captureTokens on a served fixture page", () => {
  it("reads colours, type and shadows from a real capture", async () => {
    const srv = createServer((req, res) => {
      const css = req.url === "/s.css";
      res.setHeader("content-type", css ? "text/css" : "text/html");
      res.end(css ? CSS : PAGE);
    });
    await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
    const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/`;
    try {
      const { capture } = await import("@payroll/marketing-web-capture");
      const out = mkdtempSync(join(tmpdir(), "bk-cap-"));
      const r = await captureTokens(url, { allowLocal: true, gapMs: 0,
        capture: (u, o) => capture(u, { ...o, out }) as never });
      const c = r.tokens["color"] as Group;
      expect((c["accent"] as Group)["50"]).toBeDefined();
      expect(Object.keys(r.tokens["shadow"] as Group)).toEqual(["1"]);
      expect(((r.tokens["font"] as Group)["heading"] as Token).$value)
        .toEqual(["Georgia"]);
    } finally { srv.close(); }
  }, 120000);
});
