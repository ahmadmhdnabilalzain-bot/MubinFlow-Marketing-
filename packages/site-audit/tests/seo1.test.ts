import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { audit, checkPairs, checkRules, codeProblem, mapMove, soft404,
  toRules, type Audit, type Facts } from "../src/index";
import { fixture, type Fixture } from "./site";

let fx: Fixture;
let a: Audit;
const find = (id: string) => a.findings.find((f) => f.id === id);

beforeAll(async () => {
  fx = await fixture();
  const out = await mkdtemp(join(tmpdir(), "audit-"));
  a = await audit({ url: fx.url, out, browser: false, gapMs: 0,
    allowLocal: true, maxChecks: 20 });
});
afterAll(async () => { await fx.close(); });

describe("new site checks on the fixture", () => {
  it("finds the loop, the soft 404, the orphan, the 302", () => {
    expect(find("redirect-loop")!.evidence[0]!.value)
      .toMatch(/loop-a.*loop-b.*loop-a/);
    expect(find("soft-404")!.evidence.some((e) =>
      e.url.endsWith("/soft"))).toBe(true);
    expect(find("orphan-page")!.evidence.map((e) => e.url))
      .toEqual([`${fx.url}orphan`]);
    expect(find("redirect-temporary")!.evidence[0]!.value)
      .toMatch(/^302 to .*services$/);
  });
  it("does not call real pages soft or orphan", () => {
    const urls = (id: string) => find(id)?.evidence.map((e) => e.url) ?? [];
    expect(find("soft-404")!.evidence.find((e) =>
      e.url.endsWith("/soft"))!.value).toMatch(/says it is not found/);
    expect(urls("soft-404").some((u) => u.endsWith("/orphan")))
      .toBe(false);
    expect(urls("orphan-page").some((u) => u.endsWith("/services")))
      .toBe(false);
  });
  it("reports the English and Arabic pair faults", () => {
    expect(find("hreflang-lang-mismatch")!.evidence[0]!.value)
      .toMatch(/declared ar but its html lang is "en"/);
    expect(find("hreflang-no-x-default")).toBeDefined();
  });
  it("sees no probe fault where unknown addresses give 404", () => {
    expect(find("soft-404-probe")).toBeUndefined();
  });
});

describe("a server that answers 200 to anything", () => {
  it("is caught by the probe", async () => {
    const srv = createServer((req, res) => {
      const p = req.url ?? "/";
      if (p === "/robots.txt") { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "content-type": "text/html" });
      res.end("<html lang=\"en\"><title>Hello there friends</title>"
        + "<h1>Hi</h1></html>");
    });
    await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
    const url = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/`;
    const out = await mkdtemp(join(tmpdir(), "audit-"));
    const r = await audit({ url, out, browser: false, gapMs: 0,
      allowLocal: true, maxChecks: 5 });
    srv.close();
    expect(r.findings.map((f) => f.id)).toContain("soft-404-probe");
  });
});

describe("checkRules", () => {
  it("finds loops, chains, self-moves and conflicts", () => {
    const issues = checkRules([{ from: "/a", to: "/b" },
      { from: "/b", to: "/c" }, { from: "/x", to: "/y" },
      { from: "/y", to: "/x" }, { from: "/s", to: "/s" },
      { from: "/a", to: "/z" }]);
    const kinds = (k: string) => issues.filter((i) => i.kind === k)
      .map((i) => i.from);
    expect(kinds("chain")).toEqual(["/a"]);
    expect(kinds("loop").sort()).toEqual(["/x", "/y"]);
    expect(kinds("self")).toEqual(["/s"]);
    expect(kinds("duplicate")).toEqual(["/a"]);
  });
});

describe("soft404", () => {
  const base = { status: 200, title: "Shop", h1: ["Shop"], links: [],
    formCount: 0, textLength: 900 } as unknown as Facts;
  it("flags a not-found title, English or Arabic", () => {
    expect(soft404({ ...base, title: "404 | Shop" })).not.toBeNull();
    expect(soft404({ ...base, h1: ["الصفحة غير موجودة"] })).not.toBeNull();
  });
  it("flags a nearly empty page but not the home page", () => {
    expect(soft404({ ...base, textLength: 20 })).toMatch(/20 characters/);
    expect(soft404({ ...base, textLength: 20 }, true)).toBeNull();
    expect(soft404(base)).toBeNull();
  });
});

const page = (url: string, lang: string, alts: [string, string][],
  extra: Partial<Facts> = {}) => ({ url, finalUrl: url, lang,
  canonical: null, alternates: alts.map(([l, href]) => ({ lang: l, href })),
  ...extra }) as unknown as Facts;

describe("hreflang pairs", () => {
  const en = "https://e.ae/a", ar = "https://e.ae/ar/a";
  it("passes a clean English and Arabic pair", () => {
    const set: [string, string][] = [["en", en], ["ar", ar],
      ["x-default", en]];
    expect(checkPairs([page(en, "en", set), page(ar, "ar", set)]))
      .toEqual([]);
  });
  it("names each fault", () => {
    const issues = checkPairs([page(en, "en",
      [["ar-UAE", ar], ["ar", ar]]), page(ar, "en", [])]);
    const kinds = issues.map((i) => i.kind);
    expect(kinds).toContain("code");
    expect(kinds).toContain("no-self");
    expect(kinds).toContain("no-return");
    expect(kinds).toContain("lang-mismatch");
    expect(kinds).toContain("no-x-default");
  });
  it("judges language codes", () => {
    expect(codeProblem("en-GB")).toBeNull();
    expect(codeProblem("x-default")).toBeNull();
    expect(codeProblem("ar_AE")).toMatch(/underscore/);
    expect(codeProblem("en-UK")).toMatch(/use GB/);
    expect(codeProblem("xx")).toMatch(/not an ISO/);
    expect(codeProblem("arabic")).toMatch(/not a language code/);
  });
});
