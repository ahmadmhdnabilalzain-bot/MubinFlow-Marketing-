import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { audit, type Audit } from "../src/index";
import { fixture, type Fixture } from "./site";

const have = findChromium() !== null;
let fx: Fixture;
let a: Audit;

beforeAll(async () => {
  if (!have) return;
  fx = await fixture();
  a = await audit({ url: fx.url, out: await mkdtemp(join(tmpdir(),
    "audit-")), gapMs: 0, allowLocal: true, maxChecks: 5,
    keyPages: ["/enquire", "/services"] });
}, 240000);
afterAll(async () => { if (fx) await fx.close(); });

describe.skipIf(!have)("browser runs", () => {
  it("measures the home page and key pages, desktop and phone", () => {
    const key = (k: string, p: string) => a.measured.find((m) =>
      m.kind === k && m.locale === "en" && m.page.endsWith(p));
    for (const p of ["/", "/enquire", "/services"]) {
      expect(key("desktop", p), p).toBeDefined();
      expect(key("phone-throttled", p), p).toBeDefined();
    }
    const m = key("phone-throttled", "/")!;
    expect(m.numbers.totalBytes).toBeGreaterThan(0);
    expect(m.numbers.cls).toBeGreaterThanOrEqual(0);
    expect(m.numbers.interactions).toBeGreaterThan(0);
  });
  it("runs the Arabic home page and reads its right-to-left signs", () => {
    const m = a.measured.find((x) => x.locale === "ar");
    expect(m?.page).toMatch(/\/ar\/$/);
    expect(m?.dirRtl).toBe(false);
    expect(a.arabic.pages[0]?.browser).toBeDefined();
    expect(a.arabic.scored).toBe(false);
  });
  it("sends no form: a script that submits is stopped", () => {
    expect(fx.hits.some((h) => h.path === "/submit")).toBe(false);
    expect(fx.hits.every((h) => ["GET", "HEAD"].includes(h.method)))
      .toBe(true);
  });
});
