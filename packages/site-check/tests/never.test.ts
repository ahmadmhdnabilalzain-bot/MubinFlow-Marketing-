import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { A11Y_NEVER, BAR_NEVER, lintNever } from "../src/never";

const dir = join(__dirname, "../../../skills/web-developer/checklists");
const listed = new Set(["anti-patterns.md", "anti-patterns-2.md"]
  .flatMap((f) => [...readFileSync(join(dir, f), "utf8")
    .matchAll(/^### ([A-Z]\d+)\./gm)].map((m) => m[1]!)));

describe("the never-list ids", () => {
  it("reads the ids of both checklist files", () => {
    expect(listed.has("L7")).toBe(true);
    expect(listed.has("D5")).toBe(true);
  });

  it("names only items that are on the list", () => {
    const used = [...Object.values(BAR_NEVER), ...Object.values(A11Y_NEVER)]
      .flat();
    expect(used.length).toBeGreaterThan(8);
    for (const id of used) expect(listed, id).toContain(id);
  });

  it("covers every check the bar makes", () => {
    for (const id of ["voids", "font sizes", "type ratio", "overflow",
      "covered controls", "states", "placeholders", "timing", "arabic",
      "first frame"]) expect(Object.keys(BAR_NEVER)).toContain(id);
  });
});

const palette = readFileSync(join(__dirname,
  "../../../docs/briefs/site-v3-client/palette.css"), "utf8");
const CLEAN = `<style>:root{--c:oklch(0.194 0.016 256.8)}
  .hero{color:var(--c);background:oklch(0.972 0.003 247.9);
  grid-template-columns:2fr 1fr}</style>
  <a href="/book">Book a call</a><button>Start the audit</button>
  <svg viewBox="0 0 9 9"><image href="a.png"/><circle/><rect/><path/></svg>`;
const ids = (page: string) => lintNever(page, palette).map((f) => f.never);

describe("lintNever", () => {
  it("passes a clean page", () => {
    expect(lintNever(CLEAN, palette)).toEqual([]);
  });

  it("fails three-column grids and card grids (L1, 4ix)", () => {
    expect(ids("<style>.a{grid-template-columns:repeat(3,1fr)}</style>"))
      .toContain("L1");
    expect(ids("<style>.a{grid-template-columns:1fr 1fr 1fr}</style>"))
      .toContain("L1");
    expect(ids('<div class="grid grid-cols-3">')).toContain("L1");
    expect(ids('<ul class="feature-grid">')).toContain("L1");
  });

  it("fails SVG-only imagery (I1, 4iy)", () => {
    const art = '<svg viewBox="0 0 9 9"><circle/><path/><rect/></svg>';
    expect(ids(art)).toContain("I1");
  });

  it("fails mock browsers and pill buttons (4jb)", () => {
    expect(ids('<div class="mock-browser">')).toContain("L6");
    expect(ids('<i class="traffic-lights">')).toContain("L6");
    expect(ids("<style>.btn{border-radius:999px}</style>"))
      .toContain("L6");
  });

  it("fails Learn more and Click here, both languages (4jh)", () => {
    expect(ids('<a href="/x">Learn more</a>')).toContain("C7");
    expect(ids("<button>Click <b>here</b></button>")).toContain("C7");
    expect(ids('<a href="/x">اكتشف المزيد</a>')).toContain("C7");
  });

  it("fails a colour outside palette.css (4if)", () => {
    expect(ids("<style>a{color:#6366f1}</style>")).toContain("S2");
    expect(ids("<style>a{background:#fff}</style>")).toContain("S2");
    expect(ids("<style>a{color:rgb(10 200 30)}</style>")).toContain("S2");
  });

  it("allows palette colours in any notation, and a faint light", () => {
    expect(ids(`<style>a{color:oklch(0.5 0.024 257.5)}</style>`)).toEqual([]);
    expect(ids("<style>a{border-top:1px solid rgb(255 255 255/.15)}</style>"))
      .toEqual([]);
  });

  it("names only items that are on the list", () => {
    const page = '<a>Learn more</a><div class="mock-browser">'
      + "<style>a{color:red;grid-template-columns:repeat(3,1fr)}</style>"
      + '<svg><circle/><rect/><path/></svg>';
    for (const f of lintNever(page, palette)) {
      expect(listed, f.never).toContain(f.never);
    }
  });
});
