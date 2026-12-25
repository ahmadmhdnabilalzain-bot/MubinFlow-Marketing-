import { beforeAll, describe, expect, it } from "vitest";
import { type BusinessKit, buildBusinessKit } from "../src/index";
import { identity, rawSheet } from "./fixtures";

let kit: BusinessKit, classic: BusinessKit;
beforeAll(async () => {
  kit = await buildBusinessKit({ identity, sheet: rawSheet });
  classic = await buildBusinessKit({ identity, sheet: rawSheet,
    writer: "classic", logo: false });
}, 120000);
const paths = (k: BusinessKit) => k.files.map((f) => f.path);

describe("HTML writer is the default", () => {
  it("sets cards and letterheads in both editions", async () => {
    for (const p of ["print/card-1-front-en.pdf",
      "print/card-1-back-ar.pdf", "print/letterhead-ar.pdf"]) {
      expect(paths(kit)).toContain(p);
    }
    expect(kit.files.some((x) => x.path.includes("cmyk"))).toBe(false);
    expect(JSON.parse(kit.manifest).notes.join(" "))
      .toMatch(/HTML writer/);
  });
  it("runs the checks on the new files", () => {
    expect(kit.checks.every((c) => c.ok)).toBe(true);
    const names = kit.checks.map((c) => c.name);
    for (const n of ["colours-in-palette:card-1-back-ar", "gate:letterhead-en",
      "pdf:card-1-front-en", "pdf:letterhead-en", "print:card-1-back-ar"]) {
      expect(names).toContain(n);
    }
  });
  it("keeps the classic writer behind an option", () => {
    expect(paths(classic)).toContain("print/card-1-front-en-cmyk-pdfx3.pdf"
      .replace("-cmyk-pdfx3", ""));
    expect(paths(classic).filter((p) => /profile/.test(p))).toEqual([]);
  });
});

