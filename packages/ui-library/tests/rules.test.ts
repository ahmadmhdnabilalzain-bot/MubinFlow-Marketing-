// Rules of the library that need no browser.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_CSS, MARKETING_SPECS } from "../src";

const ROOT = resolve(__dirname, "..");
const LAB = resolve(ROOT, "../../lab/w-component-library");

/** The CSS with every @media block that names reduced motion cut out,
 *  found by counting braces. */
function withoutMotionBlocks(css: string): string {
  let out = css;
  for (;;) {
    const at = out.search(/@media[^{]*prefers-reduced-motion[^{]*\{/);
    if (at < 0) return out;
    let depth = 0; let i = out.indexOf("{", at);
    for (; i < out.length; i++) {
      if (out[i] === "{") depth++;
      if (out[i] === "}" && --depth === 0) break;
    }
    out = out.slice(0, at) + out.slice(i + 1);
  }
}

describe("logical CSS only", () => {
  it("uses start and end, never left and right", () => {
    const physical = MARKETING_CSS.match(new RegExp([
      "(margin|padding|border)-(left|right)",
      "(?:^|[;{}\\s])(left|right)\\s*:",
      "text-align:\\s*(left|right)", "float:\\s*(left|right)",
    ].join("|"), "g"));
    expect(physical).toBeNull();
  });
  it("moves only transform and opacity in keyframes", () => {
    const frames = MARKETING_CSS.match(/@keyframes[^{]+\{[^@]*?\}\}/g) ?? [];
    expect(frames.length).toBeGreaterThan(0);
    for (const f of frames)
      expect(f.replace(/@keyframes[^{]+/, "")).not.toMatch(
        /(width|height|top|margin|padding|inset)\s*:/);
  });
  it("guards every animation with a motion media query", () => {
    const css = MARKETING_CSS;
    const base = withoutMotionBlocks(css);
    expect(base).not.toMatch(/animation\s*:/);
    expect(css).toContain("prefers-reduced-motion:reduce");
  });
});

describe("docs and catalogue", () => {
  it("are what the code says (pnpm docs)", () => {
    const run = () => execFileSync("npx", ["tsx", "scripts/gen-docs.ts",
      "--check"], { cwd: ROOT, encoding: "utf8", stdio: "pipe" });
    expect(run()).toContain("checked");
  });
  it("list every component in the catalogue", () => {
    const cat = JSON.parse(readFileSync(join(ROOT, "catalogue.json"),
      "utf8")) as { count: number; components: { id: string }[] };
    expect(cat.count).toBe(MARKETING_SPECS.length);
    expect(cat.components.map((c) => c.id)).toEqual(
      MARKETING_SPECS.map((s) => s.id));
  });
  it("carry a licence and a readme", () => {
    expect(readFileSync(join(ROOT, "LICENSE"), "utf8")).toMatch(/CC0/);
    expect(existsSync(join(ROOT, "README.md"))).toBe(true);
    expect(existsSync(join(LAB, "README.md"))).toBe(true);
  });
});

describe("pictures and loops", () => {
  it.each(MARKETING_SPECS.map((s) => [s.id] as const))(
    "%s has two covers and a 12 second loop", (id) => {
      for (const f of [`covers/${id}-1440.webp`, `covers/${id}-390.webp`,
        `loops/${id}.mp4`]) {
        const p = join(LAB, f);
        expect(existsSync(p), f).toBe(true);
        expect(statSync(p).size, f).toBeGreaterThan(600);
      }
      const head = readFileSync(join(LAB, `covers/${id}-1440.webp`))
        .subarray(0, 12).toString("latin1");
      expect(head.startsWith("RIFF") && head.endsWith("WEBP")).toBe(true);
      const len = execFileSync("ffprobe", ["-v", "error", "-show_entries",
        "format=duration", "-of", "csv=p=0", join(LAB,
          `loops/${id}.mp4`)], { encoding: "utf8" });
      expect(Math.abs(parseFloat(len) - 12)).toBeLessThan(0.2);
    });
  it("keeps the pictures small", () => {
    const big = readdirSync(join(LAB, "covers")).filter((f) =>
      statSync(join(LAB, "covers", f)).size > 150 * 1024);
    expect(big).toEqual([]);
  });
});

describe("the fixed palette (LEDGER 4if)", () => {
  const css = decodeURIComponent(MARKETING_CSS.replace(/%(?![0-9A-F]{2})/g,
    "%25"));
  const PALETTE = ["0.194 0.016 256.8", "0.286 0.023 256.4",
    "0.972 0.003 247.9", "0.854 0.15 88.7", "0.5 0.024 257.5"];
  it("has no hex or named colour", () => {
    const bare = css.replace(/url\("data:[^"]*"\)/g, "");
    expect(bare.match(/#[0-9a-fA-F]{3,8}\b/g)).toBeNull();
    expect(bare.match(/\b(rgb|rgba|hsl|hsla)\(/g)).toBeNull();
  });
  it("uses only palette colours, with faint black or white lights", () => {
    const re = /oklch\(([0-9.]+ [0-9.]+ [0-9.]+)(?: \/[^)]*)?\)/g;
    const lits = [...css.matchAll(re)].map((m) => m[1]!);
    const lights = ["0 0 0", "1 0 0", "0.12 0.02 257"];
    for (const l of lits)
      expect([...PALETTE, ...lights], `colour ${l}`).toContain(l);
    expect(lits.length).toBeGreaterThan(5);
  });
});

describe("pricing stays period-based (LEDGER 4nr)", () => {
  it("has no monthly or yearly switch", () => {
    const src = readFileSync(join(ROOT, "src/components/pricing.tsx"),
      "utf8");
    expect(src).not.toMatch(/role=["']switch["']|yearly|annual|billing/i);
    expect(MARKETING_CSS).not.toMatch(/mf-billing|mf-toggle/);
  });
});
