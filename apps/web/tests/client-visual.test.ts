// The client screens keep three promises (LEDGER 4nt): a dark form
// for every colour of the light one, arrows that turn in Arabic, and
// no side named in a class (start and end, so Arabic mirrors). Chart
// colours come from the same tokens, never a hex of their own.
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { day, dateTime } from "../src/lib/format";

const SRC = path.join(__dirname, "../src");
const read = (f: string) => readFileSync(path.join(SRC, f), "utf8");
const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = path.join(d, n);
  return statSync(p).isDirectory() ? walk(p)
    : p.endsWith(".tsx") ? [p] : [];
});
const client = [...walk(path.join(SRC, "app/client")),
  ...walk(path.join(SRC, "components/client"))];

describe("the dark form", () => {
  const css = read("app/globals.css");
  const theme = css.slice(css.indexOf("@theme"), css.indexOf("}\n", css
    .indexOf("@theme")));
  const colours = [...theme.matchAll(/--color-([a-z0-9-]+):/g)]
    .map((m) => m[1]!);
  const at = css.indexOf("prefers-color-scheme: dark");
  const byDevice = css.slice(at, css.indexOf(':root[data-theme="dark"]'));
  const byTheme = css.slice(css.indexOf(':root[data-theme="dark"]'));
  it.each(colours)("%s has a dark value in both forms", (c) => {
    expect(byDevice).toContain(`--color-${c}:`);
    expect(byTheme).toContain(`--color-${c}:`);
  });
  it("is also reachable by data-theme", () => {
    expect(css).toContain(':root[data-theme="dark"]');
  });
  it("the chart draws in tokens, not hex", () => {
    expect(read("components/client/chart.tsx")).not.toMatch(/#[0-9a-f]{6}/i);
  });
});

describe("Arabic mirrors the client screens", () => {
  it("every arrow turns", () => {
    for (const f of client) {
      const s = readFileSync(f, "utf8");
      for (const m of s.matchAll(/<(Arrow|Chevron)(Left|Right)\b[^>]*>/gs)) {
        const tag = m[0] + s.slice(m.index! + m[0].length, m.index!
          + m[0].length + 80);
        // "app-dir" is turned by one rule in app-tokens.css (rtl)
        expect(tag, `${f} ${m[0].slice(0, 30)}`).toMatch(/rtl:|app-dir/);
      }
    }
  });
  it("the app-dir class mirrors in a right-to-left page", () => {
    const css = readFileSync(path.join(SRC, "styles/app-tokens.css"),
      "utf8");
    expect(css).toMatch(/html\[dir="rtl"\] \.app-dir\s*\{[^}]*scaleX\(-1\)/);
  });
  it("no class names a side", () => {
    const bad = /\b(ml|mr|pl|pr)-\d|\btext-(left|right)\b|\b(left|right)-\d/;
    for (const f of client) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(bad);
    }
  });
});

describe("dates inside Arabic text", () => {
  const at = "2026-12-08T09:00:00Z";
  it("are isolated so the time never jumps ends", () => {
    for (const s of [dateTime("ar", at), day("ar", at)]) {
      expect(s.startsWith("\u2068") && s.endsWith("\u2069")).toBe(true);
    }
  });
  it("English dates carry no isolate", () => {
    expect(dateTime("en", at)).not.toMatch(/[\u2068\u2069]/);
  });
});
