import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { buildSite } from "../scripts/build";

let out = "";
beforeAll(async () => {
  out = await buildSite(mkdtempSync(join(tmpdir(), "cafe-build-")));
});

const size = (f: string): number => statSync(join(out, f)).size;

describe("the build", () => {
  it("writes six pages, the model and six font files", () => {
    for (const f of ["index", "menu", "visit"]) {
      expect(existsSync(join(out, `${f}.html`))).toBe(true);
      expect(existsSync(join(out, "ar", `${f}.html`))).toBe(true);
    }
    expect(existsSync(join(out, "bag.glb"))).toBe(true);
    expect(readdirSync(join(out, "fonts"))).toHaveLength(6);
  });
  it("writes a bilingual 404 page", () => {
    const html = readFileSync(join(out, "404.html"), "utf8");
    expect(html).toContain('lang="ar" dir="rtl"');
    expect(html).toContain('lang="en" dir="ltr"');
  });
  it("keeps the model under 1.5 MB", () => {
    expect(size("bag.glb")).toBeLessThan(1_500_000);
  });
  it("keeps every font under 200 KB", () => {
    for (const f of readdirSync(join(out, "fonts"))) {
      expect(size(join("fonts", f))).toBeLessThan(200_000);
    }
  });
  it("loads three.js only on demand, not with the first script", () => {
    const entry = readFileSync(join(out, "client.js"), "utf8");
    const statics = [...entry.matchAll(/from"(\.\/[^"]+)"/g)]
      .map((m) => m[1]!.slice(2));
    const first = size("client.js") +
      statics.reduce((a, f) => a + size(f), 0);
    expect(first).toBeLessThan(150_000);
    expect(entry).toMatch(/import\("\.\/hero-/);
  });
  it("ships no image file and no stray media", () => {
    const all = readdirSync(out, { recursive: true }).map(String);
    expect(all.filter((f) => /\.(png|jpe?g|webp|gif|mp4|webm)$/.test(f)))
      .toEqual([]);
  });
});
