import { beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type BusinessKit, KitRefused, buildBusinessKit,
  writeBusinessKit } from "../src/index";
import { identityGaps, tokensOf } from "../src/design";
import { readZip, textOf } from "../src/zip";
import { edit, identity, rawSheet } from "./fixtures";

let kit: BusinessKit;
beforeAll(async () => {
  kit = await buildBusinessKit({ identity, sheet: rawSheet });
}, 60000);
const get = (p: string) => kit.files.find((f) => f.path === p)!.bytes;

describe("business kit", () => {
  it("makes every item in both editions", () => {
    const paths = kit.files.map((f) => f.path);
    expect(paths.filter((p) => /profile/i.test(p))).toEqual([]);
    for (const p of ["letterhead/letterhead-ar.docx",
      "print/letterhead-en.pdf",
      "deck/deck-en.pptx", "deck/deck-ar.pptx",
      "letterhead/letterhead-en.docx", "print/letterhead-ar.pdf",
      "print/card-1-front-en.pdf", "print/card-1-back-ar.pdf",
      "signature/email-signature-1.html", "qr/site.svg",
      "data-sheet.json"]) expect(paths).toContain(p);
  });
  it("makes no digital card: no page, tag record or contact file", () => {
    expect(kit.files.map((f) => f.path)
      .filter((p) => /^(card|nfc|vcard)\/|\.vcf$/.test(p)))
      .toEqual([]);
  });
  it("passes every check, and the checks ran on every file", () => {
    expect(kit.checks.every((c) => c.ok)).toBe(true);
    const names = kit.checks.map((c) => c.name);
    for (const n of ["fonts-glyphs", "arabic-shaping", "links",
      "docx:letterhead-ar", "pptx:deck-ar",
      "signature:sig-1", "qr:site",
      "print:card-1-back-ar", "print:letterhead-en"]) {
      expect(names).toContain(n);
    }
  });
  it("keeps unconfirmed values out of every readable file", () => {
    const held = ["100000000000003", "QM-0000", "Quality management"];
    for (const f of kit.files) {
      if (f.path === "data-sheet.json") continue;
      const body = /\.(docx|pptx)$/.test(f.path)
        ? textOf(readZip(f.bytes)) : f.bytes.toString("latin1");
      for (const h of held) expect(body.includes(h)).toBe(false);
    }
    expect(kit.held).toContain("TRN (to-confirm)");
  });
  it("marks Arabic lines for the attested-usage check", () => {
    expect(kit.arabic.length).toBeGreaterThan(5);
    expect(kit.arabic.every((a) => a.check === "attested-usage-pending"))
      .toBe(true);
    const m = JSON.parse(kit.manifest);
    expect(m.arabicLines.length).toBe(kit.arabic.length);
    expect(m.notice).toMatch(/No claim of compliance/);
  });
  it("calls no presentation a company profile", () => {
    for (const l of ["en", "ar"]) {
      const body = textOf(readZip(get(`deck/deck-${l}.pptx`)));
      expect(body).not.toMatch(/company profile|ملف الشركة/i);
    }
  });
  it("hashes each file in the manifest", () => {
    const m = JSON.parse(kit.manifest);
    expect(m.files.length).toBe(kit.files.length - 0);
    expect(m.files[0].sha256).toMatch(/^[0-9a-f]{64}$/);
  });
  it("writes the files and the manifest to a folder", () => {
    const dir = mkdtempSync(join(tmpdir(), "bk-"));
    writeBusinessKit(kit, dir);
    expect(existsSync(join(dir, "manifest.json"))).toBe(true);
    expect(readFileSync(join(dir, "signature/email-signature-1.html"),
      "utf8")).toContain("<table");
  });
  it("opens the Arabic DOCX and deck right to left", () => {
    const dx = textOf(readZip(get("letterhead/letterhead-ar.docx")));
    expect(dx).toMatch(/<w:bidi\/>/);
    expect(dx).toContain("كثبان للمقاولات");
    const en = textOf(readZip(get("letterhead/letterhead-en.docx")));
    expect(en).not.toMatch(/<w:bidi\/>/);
    expect(textOf(readZip(get("deck/deck-ar.pptx")))).toMatch(/rtl="1"/);
  });
});

describe("refusals cost nothing and name what is missing", () => {
  const go = (raw: unknown, id: unknown = identity) =>
    buildBusinessKit({ identity: id, sheet: raw, logo: false });
  it("an unsigned sheet", async () => {
    const r = edit((x) => { delete (x as any).signed; });
    await expect(go(r)).rejects.toThrow(/not signed/);
  });
  it("a missing Arabic line", async () => {
    const r = edit((x) => { delete (x.address as any).ar; });
    await expect(go(r)).rejects.toThrow(/address has no Arabic/);
  });
  it("an identity without an Arabic wordmark", async () => {
    const id = structuredClone(identity) as any;
    delete id.wordmark.arabic;
    await expect(go(rawSheet, id)).rejects.toThrow(/no Arabic wordmark/);
  });
  it("an identity without an interface type", async () => {
    const id = structuredClone(identity) as any;
    delete id.type;
    expect(identityGaps(id, "en")).toContain(
      "the identity has no interface type chosen");
    expect(() => tokensOf(id)).toThrow(KitRefused);
    await expect(go(rawSheet, id)).rejects.toThrow(/no interface type/);
  });
  it("one edition only builds when asked", async () => {
    const r = edit((x) => { delete (x.about as any).ar; });
    const k = await buildBusinessKit({ identity, sheet: r, logo: false,
      langs: ["en"] });
    expect(k.files.some((f) => f.path.includes("-ar."))).toBe(false);
    // one language: its own card face, never a two-language card (5bf)
    expect(k.files.some((f) => f.path === "print/card-1-en.pdf"))
      .toBe(true);
  });
  it("a web address too long for a card QR", async () => {
    const r = edit((x) => {
      x.web = "https://kuthban.example/" + "a".repeat(450);
    });
    await expect(go(r)).rejects.toThrow(KitRefused);
    await expect(go(r)).rejects.toThrow(/shorter address/);
  });
  it("gathers every reason at once", async () => {
    const r = edit((x) => {
      delete (x as any).signed;
      delete (x.about as any).ar;
    });
    try { await go(r); throw new Error("no refusal"); } catch (e) {
      expect((e as KitRefused).reasons.length).toBeGreaterThanOrEqual(2);
    }
  });
});
