import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { manifestFor } from "../src/lib/pwa";
import { policy } from "../src/proxy";

const PUBLIC = path.resolve(import.meta.dirname, "../public");

describe("manifest", () => {
  const en = manifestFor("en", "/marketing");
  const ar = manifestFor("ar", "/marketing");
  it("names the app in both languages", () => {
    expect(en.name).toBe("MubinFlow - Marketing");
    expect(ar.name).toBe("مبين فلو - التسويق");
    expect(ar.dir).toBe("rtl");
    expect(en.dir).toBe("ltr");
  });
  it("lives under the base path and starts at /start", () => {
    expect(en.start_url).toBe("/marketing/start");
    expect(en.scope).toBe("/marketing/");
    expect(manifestFor("en", "").scope).toBe("/");
  });
  it("is installable: standalone, 192 and 512 icons that exist", () => {
    expect(en.display).toBe("standalone");
    const sizes = en.icons.map((i) => i.sizes);
    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
    expect(en.icons.some((i) => i.purpose === "maskable")).toBe(true);
    for (const i of en.icons) {
      const f = path.join(PUBLIC, i.src.replace("/marketing/", ""));
      expect(existsSync(f), f).toBe(true);
    }
  });
});

describe("content security policy", () => {
  const p = policy("abc", false);
  it("allows our own worker and manifest only", () => {
    expect(p).toContain("worker-src 'self'");
    expect(p).toContain("manifest-src 'self'");
  });
  it("still has no unsafe-eval in production", () => {
    expect(p).not.toContain("unsafe-eval");
  });
});

const caches = { match: () => 0, open: () => Promise.resolve(
  { match: () => Promise.resolve(1) }) };

/** Runs sw.js with stubs and returns what a fetch event did. */
function swRun(url: string, mode = "cors", method = "GET") {
  const listeners: Record<string, (e: unknown) => void> = {};
  const origin = "https://mubinflow.ae";
  const ctx = { URL, Promise, self: {} as Record<string, unknown> };
  Object.assign(ctx.self, { registration:
    { scope: `${origin}/marketing/` }, location: { origin },
  addEventListener: (n: string, f: (e: unknown) => void) => {
    listeners[n] = f; } });
  vm.runInNewContext(readFileSync(path.join(PUBLIC, "sw.js"), "utf8"),
    { ...ctx, ...ctx.self, self: ctx.self, caches,
      fetch: () => Promise.reject(new Error("off")) });
  let responded = false;
  listeners["fetch"]!({ request: { url, mode, method },
    respondWith: () => { responded = true; } });
  return responded;
}

describe("service worker", () => {
  it("handles pages (offline shell) and static assets", () => {
    expect(swRun("https://mubinflow.ae/marketing/client", "navigate"))
      .toBe(true);
    expect(swRun(
      "https://mubinflow.ae/marketing/_next/static/chunks/a.js")).toBe(true);
  });
  it("never touches API data, other origins or non-GET", () => {
    expect(swRun("https://mubinflow.ae/marketing/api/jobs")).toBe(false);
    expect(swRun("https://mubinflow.ae/marketing/client/orders.json"))
      .toBe(false);
    expect(swRun("https://other.example/_next/static/a.js")).toBe(false);
    expect(swRun("https://mubinflow.ae/marketing/_next/static/a.js",
      "cors", "POST")).toBe(false);
  });
  it("has an offline page in both languages", () => {
    const h = readFileSync(path.join(PUBLIC, "offline.html"), "utf8");
    expect(h).toContain("You are offline");
    expect(h).toContain("لا يوجد اتصال");
  });
});
