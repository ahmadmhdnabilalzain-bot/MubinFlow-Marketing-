// The client app wears the fixed MubinFlow brand (LEDGER 4if, 4ej):
// no colour outside docs/briefs/site-v3-client/palette.css, and the
// header carries the client's wordmark files (ink or paper by ground).
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { paletteFindings } from "../../../packages/site-check/src/never";

const ROOT = path.join(__dirname, "../../..");
const SRC = path.join(ROOT, "apps/web/src");
const BRAND = path.join(ROOT, "docs/briefs/site-v3-client");
const palette = readFileSync(path.join(BRAND, "palette.css"), "utf8");
const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = path.join(d, n);
  return statSync(p).isDirectory() ? walk(p)
    : /\.(tsx|css)$/.test(p) ? [p] : [];
});
const files = [...walk(path.join(SRC, "app/client")),
  ...walk(path.join(SRC, "components/client")),
  ...walk(path.join(SRC, "components/ui")),
  path.join(SRC, "app/globals.css"), path.join(SRC, "app/surfaces.css"),
  path.join(SRC, "components/shell.tsx")];
const sha = (f: string) => createHash("sha256")
  .update(readFileSync(f)).digest("hex");

describe("the palette", () => {
  it.each(files.map((f) => [path.relative(SRC, f), f]))(
    "%s names no colour outside palette.css", (_n, f) => {
      expect(paletteFindings(readFileSync(f!, "utf8"), palette)
        .map((x) => x.rule + " " + (x as { text?: string }).text))
        .toEqual([]);
    });
  it("the check sees an off-palette colour", () => {
    expect(paletteFindings(".a{color:#0a6b5f}", palette)).not.toEqual([]);
  });
});

describe("the wordmark", () => {
  const shell = readFileSync(path.join(SRC, "components/shell.tsx"),
    "utf8");
  it.each(["ink", "paper"])("the header carries the %s file", (v) => {
    expect(shell).toContain(`mubinflow-wordmark-${v}.svg`);
    expect(sha(path.join(SRC, `app/brand/mubinflow-wordmark-${v}.svg`)))
      .toBe(sha(path.join(BRAND, `brand/mubinflow-wordmark-${v}.svg`)));
  });
  it("no drawn M badge stands in for it", () => {
    expect(shell).not.toMatch(/>M<\/span>/);
  });
  it("the favicon and app icon are the client's own files", () => {
    expect(sha(path.join(SRC, "app/icon.svg")))
      .toBe(sha(path.join(BRAND, "brand/favicon.svg")));
    expect(sha(path.join(SRC, "app/apple-icon.png")))
      .toBe(sha(path.join(BRAND, "brand/app-icon-180.png")));
  });
});
