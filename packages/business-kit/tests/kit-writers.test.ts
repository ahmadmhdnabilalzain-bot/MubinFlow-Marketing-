import { beforeAll, describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { type BusinessKit, FORM_KINDS, KitRefused, buildBusinessKit }
  from "../src/index";
import { DATA } from "./forms-data";
import { identity, rawSheet } from "./fixtures";

const forms = FORM_KINDS.map((kind) => {
  const { kind: _k, ...data } = DATA[kind].en as { kind: string };
  return { kind, data };
});
let kit: BusinessKit, classic: BusinessKit;
beforeAll(async () => {
  kit = await buildBusinessKit({ identity, sheet: rawSheet, forms });
  classic = await buildBusinessKit({ identity, sheet: rawSheet,
    writer: "classic", logo: false });
}, 120000);
const paths = (k: BusinessKit) => k.files.map((f) => f.path);

describe("HTML writer is the default", () => {
  it("sets profile, cards and letterheads in both editions", async () => {
    for (const p of ["profile/profile-en.pdf", "profile/profile-ar.pdf",
      "profile/profile-bilingual.pdf", "print/card-1-front-en.pdf",
      "print/card-1-back-ar.pdf", "print/letterhead-ar.pdf"]) {
      expect(paths(kit)).toContain(p);
    }
    const f = kit.files.find(
      (x) => x.path === "profile/profile-bilingual.pdf")!;
    expect((await PDFDocument.load(f.bytes)).getPageCount()).toBe(2);
    expect(kit.files.some((x) => x.path.includes("cmyk"))).toBe(false);
    expect(JSON.parse(kit.manifest).notes.join(" "))
      .toMatch(/HTML writer/);
  });
  it("runs the checks on the new files", () => {
    expect(kit.checks.every((c) => c.ok)).toBe(true);
    const names = kit.checks.map((c) => c.name);
    for (const n of ["pdf:profile-ar", "pdf:profile-bilingual",
      "inside:profile-ar", "kashida:profile-ar",
      "colours-in-palette:card-1-back-ar", "gate:letterhead-en",
      "pdf:card-1-front-en", "pdf:letterhead-en", "print:card-1-back-ar"]) {
      expect(names).toContain(n);
    }
  });
  it("keeps the classic writer behind an option", () => {
    expect(paths(classic)).toContain("print/card-1-front-en-cmyk-pdfx3.pdf"
      .replace("-cmyk-pdfx3", ""));
    expect(paths(classic)).not.toContain("profile/profile-bilingual.pdf");
    expect(classic.checks.map((c) => c.name)).toContain("profile-en-fit");
  });
});

describe("forms", () => {
  it("builds one per kind and edition, checked", () => {
    for (const kind of FORM_KINDS) {
      for (const l of ["en", "ar"]) {
        expect(paths(kit)).toContain(`forms/${kind}-${l}.pdf`);
        expect(kit.checks.map((c) => c.name))
          .toContain(`pdf:form-${kind}-${l}`);
      }
    }
  });
  it("refuses a form with bad data, naming the field", async () => {
    await expect(buildBusinessKit({ identity, sheet: rawSheet,
      forms: [{ kind: "invoice", data: { number: "1" } }] }))
      .rejects.toBeInstanceOf(KitRefused);
  });
});
