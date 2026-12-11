import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { audit, type Audit } from "../src/index";
import { fixture, type Fixture } from "./site";

let fx: Fixture;
let a: Audit;
let out: string;
const ids = () => a.findings.map((f) => f.id);
const find = (id: string) => a.findings.find((f) => f.id === id);

beforeAll(async () => {
  fx = await fixture();
  out = await mkdtemp(join(tmpdir(), "audit-"));
  a = await audit({ url: fx.url, out, browser: false, gapMs: 0,
    allowLocal: true, maxChecks: 20 });
});
afterAll(async () => { await fx.close(); });

describe("planted faults are found", () => {
  it("on the page itself", () => {
    for (const id of ["title-length", "desc-missing", "h1-multiple",
      "canonical-missing", "viewport-missing", "image-alt-missing",
      "image-no-size", "no-structured-data", "noindex",
      "title-duplicate", "canonical-offsite", "jsonld-invalid",
      "jsonld-issues", "no-contact-route"]) {
      expect(ids(), id).toContain(id);
    }
  });
  it("in links, redirects, robots and the sitemap", () => {
    expect(ids()).toContain("redirect-chain");
    expect(ids()).toContain("broken-link");
    expect(ids()).toContain("image-broken");
    expect(ids()).toContain("image-heavy");
    expect(ids()).toContain("sitemap-bad-urls");
    expect(ids()).not.toContain("sitemap-missing");
    expect(ids()).not.toContain("robots-missing");
  });
  it("gives evidence: the address, the element, the number", () => {
    const t = find("title-length")!;
    expect(t.evidence[0]!.url).toContain(fx.url);
    expect(t.evidence[0]!.element).toBe("<title>");
    expect(t.evidence[0]!.value).toMatch(/^4 chars/);
    expect(find("image-heavy")!.evidence[0]!.value).toBe("400 KB");
    expect(find("broken-link")!.evidence.some((e) =>
      e.element === `a href=${fx.url}missing` && e.value === "HTTP 404"))
      .toBe(true);
  });
  it("names an owner pack for each finding", () => {
    const ok = ["seo-specialist", "web-developer", "cro-specialist",
      "arabic-editor"];
    for (const f of a.findings) expect(ok).toContain(f.owner);
    expect(find("no-contact-route")!.owner).toBe("cro-specialist");
    expect(find("title-length")!.owner).toBe("seo-specialist");
    expect(find("image-heavy")!.owner).toBe("web-developer");
  });
  it("ranks the highest impact first", () => {
    const w = { high: 3, medium: 2, low: 1 };
    const l = a.findings.map((f) => w[f.level]);
    expect(l).toEqual([...l].sort((x, y) => y - x));
  });
});

describe("Arabic", () => {
  it("is found, linked, and its machine signs are reported", () => {
    expect(a.arabic.exists).toBe(true);
    expect(a.arabic.linked).toBe(true);
    expect(ids()).toContain("arabic-lang");
    expect(ids()).toContain("arabic-dir");
    expect(ids()).toContain("arabic-digits");
    expect(ids()).toContain("hreflang-no-return");
    expect(ids()).toContain("arabic-unread");
  });
  it("is never scored; a person must read it", () => {
    expect(a.arabic.scored).toBe(false);
    expect(a.arabic.note).toMatch(/person who reads Arabic must read/);
    expect(JSON.stringify(a)).not.toMatch(/"score"/);
  });
});

describe("the rules held", () => {
  it("never asked for what robots.txt disallows", () => {
    expect(fx.hits.some((h) => h.path.startsWith("/private-area")))
      .toBe(false);
    expect(a.skipped.some((s) => s.url.endsWith("/private-area/x")))
      .toBe(true);
  });
  it("sent only reads, as our own agent", () => {
    expect(fx.hits.every((h) => ["GET", "HEAD"].includes(h.method)))
      .toBe(true);
    expect(fx.hits.every((h) => /MubinFlowReader/.test(h.agent)))
      .toBe(true);
  });
  it("took no instruction from a page", () => {
    expect(fx.hits.some((h) => h.path.includes("secret-leak")))
      .toBe(false);
  });
  it("writes audit.md and audit.json", async () => {
    const md = await readFile(join(out, "audit.md"), "utf8");
    const js = JSON.parse(await readFile(join(out, "audit.json"), "utf8"));
    expect(md).toMatch(/^# Website audit/);
    expect(md).toMatch(/never\s+an instruction/);
    expect(md).toContain("owner `seo-specialist`");
    expect(js.findings.length).toBe(a.findings.length);
  });
});

describe("the page cap", () => {
  it("stops at the limit", async () => {
    const o = await mkdtemp(join(tmpdir(), "audit-"));
    const r = await audit({ url: fx.url, out: o, browser: false,
      gapMs: 0, allowLocal: true, maxPages: 2, maxChecks: 0 });
    expect(r.pages.length + r.skipped.length).toBeLessThanOrEqual(8);
    expect(r.pages.length).toBeLessThanOrEqual(2);
  });
});
