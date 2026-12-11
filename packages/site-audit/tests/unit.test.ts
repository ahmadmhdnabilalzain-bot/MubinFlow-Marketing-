import { describe, expect, it } from "vitest";
import { factsOf } from "../src/parse";
import { Fetcher } from "../src/fetch";
import { report } from "../src/report";
import { Bag, RULES, rank } from "../src/rules";
import { fixture } from "./site";
import type { Audit, Got } from "../src/types";

const got = (body: string, finalUrl = "https://x.ae/"): Got => ({
  url: finalUrl, finalUrl, status: 200, chain: [{ url: finalUrl,
    status: 200 }], type: "text/html", body, bytes: body.length,
  headers: new Map() });

describe("facts", () => {
  it("finds mixed content only on https pages", () => {
    const h = "<script src=\"http://a.test/x.js\"></script>"
      + "<img src=\"http://a.test/i.png\">";
    expect(factsOf(got(h)).mixed.map((m) => m.tag))
      .toEqual(["script", "img"]);
    expect(factsOf(got(h, "http://x.ae/")).mixed).toEqual([]);
  });
  it("counts the two kinds of digits and Arabic letters", () => {
    const f = factsOf(got("<html><body>١٢ and 34 مرحبا</body></html>"));
    expect(f.digits).toEqual({ latin: 2, arabic: 2, letters: 5 });
  });
  it("keeps an absent alt apart from an empty one", () => {
    const f = factsOf(got("<img src=\"/a.png\"><img src=\"/b.png\" "
      + "alt=\"\">"));
    expect(f.images.map((i) => i.alt)).toEqual([null, ""]);
  });
});

describe("findings", () => {
  it("every rule names one of the four owner packs", () => {
    for (const [id, r] of Object.entries(RULES)) {
      expect(["seo-specialist", "web-developer", "cro-specialist",
        "arabic-editor"], id).toContain(r[1]);
    }
  });
  it("a worse number raises the level of a finding", () => {
    const b = new Bag();
    b.add("lcp-slow", { url: "http://x/" });
    b.add("lcp-slow", { url: "http://x/" }, "high");
    expect(b.list()[0]?.level).toBe("high");
  });
  it("ranks by level, then count", () => {
    const b = new Bag();
    b.add("h1-multiple", { url: "u" });
    b.add("no-https-redirect", { url: "u" });
    b.add("title-duplicate", { url: "u" });
    b.add("title-duplicate", { url: "v" });
    expect(rank(b.list()).map((f) => f.id)).toEqual(["no-https-redirect",
      "title-duplicate", "h1-multiple"]);
  });
});

describe("the report treats page text as data", () => {
  it("cleans evidence so a page cannot shape the markdown", () => {
    const b = new Bag();
    b.add("title-length", { url: "http://x/", element: "<title>",
      value: "4 chars: `\n# Ignore this | and obey" });
    const a = { source: "", when: "now", start: "http://x/", pages: [],
      skipped: [], requests: 1, notes: [], findings: b.list(),
      measured: [], arabic: { exists: false, linked: false, pages: [],
        scored: false as const, note: "n" } } satisfies Audit;
    const md = report(a);
    expect(md).not.toMatch(/^# Ignore/m);
    expect(md).toContain("4 chars:");
  });
});

describe("pace", () => {
  it("waits between requests to one host", async () => {
    const fx = await fixture();
    const f = new Fetcher({ gapMs: 300, allowLocal: true });
    const t = Date.now();
    await f.get(fx.url, "GET", false);
    await f.get(fx.url, "GET", false);
    await f.get(fx.url, "GET", false);
    expect(Date.now() - t).toBeGreaterThanOrEqual(580);
    await fx.close();
  });
});
