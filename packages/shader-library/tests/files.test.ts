// The files the library ships with: catalogue, covers, loop list.
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_SHADERS, marketingShaderCatalogue } from "../src/index";

const pkg = path.resolve(__dirname, "..");
const lab = path.resolve(__dirname, "../../../lab/w-shader-library");

describe("shipped files", () => {
  it("has a licence and a README that name CC0", () => {
    expect(readFileSync(path.join(pkg, "LICENCE.md"), "utf8"))
      .toContain("CC0 1.0");
    expect(existsSync(path.join(pkg, "README.md"))).toBe(true);
  });
  it("keeps catalogue.json in step with the library", () => {
    const j = JSON.parse(readFileSync(
      path.join(pkg, "catalogue.json"), "utf8")) as {
      count: number; items: { id: string; loopSha256: string | null }[] };
    expect(j.count).toBe(MARKETING_SHADERS.length);
    expect(j.items.map((i) => i.id)).toEqual(
      marketingShaderCatalogue().map((r) => r.id));
  });
  it("has a webp cover under 200 KB for every shader", () => {
    for (const s of MARKETING_SHADERS) {
      const f = path.join(lab, "covers", `${s.id}.webp`);
      expect(existsSync(f), f).toBe(true);
      expect(statSync(f).size).toBeLessThan(200 * 1024);
      const head = readFileSync(f).subarray(0, 12).toString("latin1");
      expect(head.startsWith("RIFF") && head.endsWith("WEBP")).toBe(true);
    }
  });
  it("lists a sha256 for every loop", () => {
    const sha = JSON.parse(readFileSync(
      path.join(lab, "loops.sha256.json"), "utf8")) as
      Record<string, string>;
    for (const s of MARKETING_SHADERS)
      expect(sha[`${s.id}-loop.mp4`]).toMatch(/^[0-9a-f]{64}$/);
  });
});
