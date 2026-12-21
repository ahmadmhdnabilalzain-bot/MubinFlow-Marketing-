import { describe, expect, it } from "vitest";
import { buildBusinessKit } from "../src/kit";
import { viewOf } from "../src/gate";
import { parseVcard } from "../src/vcard";
import { readZip } from "../src/zip";
import { writeZip } from "../src/zip-write";
import { SIGNING_NOTE, passImages, walletFiles } from "../src/wallet";
import { appleEntries } from "../src/wallet-apple";
import { appleCheck, googleCheck } from "../src/wallet-check";
import { googleClaims } from "../src/wallet-google";
import { type PassSigner, emptyPort, saveLink, signApple }
  from "../src/wallet-port";
import { identity, rawSheet, sheet } from "./fixtures";

const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");
const held = en.held;
const images = passImages(identity);
const entries = () => appleEntries(identity, en, ar, 0, images);
const bundle = () => writeZip([...entries()].map(
  ([name, bytes]) => ({ name, bytes })));
const names = [en.people[0]!.name, ar.people[0]!.name];

describe("zip writer", () => {
  it("writes what readZip reads, byte for byte", () => {
    const z = readZip(writeZip([{ name: "a/b.txt", bytes: Buffer.from("hi") },
      { name: "c.bin", bytes: Buffer.from([0, 1, 2, 255]) }]));
    expect(z.get("a/b.txt")!.toString()).toBe("hi");
    expect([...z.get("c.bin")!]).toEqual([0, 1, 2, 255]);
  });
});

describe("apple pass bundle (unsigned)", () => {
  const z = readZip(bundle());
  it("holds the files a pass needs and no signature", () => {
    for (const n of ["pass.json", "manifest.json", "icon.png",
      "icon@2x.png", "icon@3x.png", "logo.png", "logo@2x.png",
      "en.lproj/pass.strings", "ar.lproj/pass.strings"]) {
      expect(z.has(n), n).toBe(true);
    }
    expect(z.has("signature")).toBe(false);
  });
  it("carries the person's vCard as a QR barcode", () => {
    const p = JSON.parse(z.get("pass.json")!.toString());
    expect(p.barcodes[0].format).toBe("PKBarcodeFormatQR");
    const fn = parseVcard(p.barcodes[0].message).filter(
      (x) => x.name === "FN").map((x) => x.value);
    expect(fn).toEqual(names);
    expect(p.passTypeIdentifier).toContain("pending");
  });
  it("speaks English and Arabic through the strings files", () => {
    expect(z.get("en.lproj/pass.strings")!.toString())
      .toContain('"V_NAME" = "Mariam Al Hosani";');
    expect(z.get("ar.lproj/pass.strings")!.toString())
      .toContain('"V_NAME" = "مريم الحوسني";');
  });
  it("holds back what the client has not confirmed, and the address "
    + "of an office", () => {
    const all = [...z].filter(([n]) => !n.endsWith(".png"))
      .map(([, b]) => b.toString()).join("\n");
    expect(all).not.toContain("100000000000003");
    expect(all).not.toContain("Example Tower");
  });
  it("shows the address, in the pass and its barcode, only for a shop",
    () => {
    const shop = viewOf({ ...sheet, store: true }, "en");
    const m = appleEntries(identity, shop, undefined, 0, images);
    expect(m.get("en.lproj/pass.strings")!.toString())
      .toContain("Example Tower");
    expect(m.get("pass.json")!.toString()).toContain("ADR;");
  });
  it("passes its own check", () => {
    expect(appleCheck("t", bundle(), names, held, true).ok).toBe(true);
  });
  it("fails the check when a file changes after the manifest", () => {
    const e = entries();
    e.set("pass.json", Buffer.from(e.get("pass.json")!.toString()
      .replace("Mariam", "Maryam")));
    const zip = writeZip([...e].map(([name, bytes]) => ({ name, bytes })));
    expect(appleCheck("t", zip, names, held, true).ok).toBe(false);
  });
  it("fails the check on a signature made without a certificate", () => {
    const e = entries();
    e.set("signature", Buffer.from("x"));
    const zip = writeZip([...e].map(([name, bytes]) => ({ name, bytes })));
    expect(appleCheck("t", zip, names, held, true).ok).toBe(false);
  });
  it("fails the check on a missing image and on a held value", () => {
    const e = entries();
    e.delete("icon.png");
    const zip = writeZip([...e].map(([name, bytes]) => ({ name, bytes })));
    expect(appleCheck("t", zip, names, held, true).ok).toBe(false);
    expect(appleCheck("t", bundle(), names, ["Managing Director"],
      true).ok).toBe(false);
  });
});

describe("google pass claims (unsigned)", () => {
  const json = () => JSON.stringify(googleClaims(identity, en, ar, 0), null,
    2);
  it("builds a class, an object and a QR of the vCard", () => {
    const c = JSON.parse(json());
    expect(c.payload.genericObjects[0].classId)
      .toBe(c.payload.genericClasses[0].id);
    expect(c.payload.genericObjects[0].header.translatedValues[0].value)
      .toBe("مريم الحوسني");
    expect(googleCheck("g", json(), names, held).ok).toBe(true);
  });
  it("adds the logo only from a client URL", () => {
    expect(json()).not.toContain("sourceUri");
    const j = JSON.stringify(googleClaims(identity, en, ar, 0,
      "https://kuthban.example/logo.png"));
    expect(j).toContain("sourceUri");
  });
  it("fails the check when signed, or when the class differs", () => {
    const c = JSON.parse(json());
    expect(googleCheck("g", JSON.stringify({ ...c, jwt: "x" }), names,
      held).ok).toBe(false);
    c.payload.genericObjects[0].classId = "other";
    expect(googleCheck("g", JSON.stringify(c), names, held).ok).toBe(false);
  });
});

describe("the empty signing port", () => {
  const stand: PassSigner = { open: true,
    signApple: async () => Buffer.from("sig"),
    signGoogle: async () => "token" };
  it("is closed and refuses to sign", async () => {
    expect(emptyPort.open).toBe(false);
    await expect(emptyPort.signApple(Buffer.from("m"))).rejects.toThrow(
      /signing is off/);
    await expect(emptyPort.signGoogle({})).rejects.toThrow(/signing is off/);
  });
  it("leaves the bundle unsigned and gives no save link", async () => {
    const out = await signApple(entries());
    expect(out.has("signature")).toBe(false);
    expect(await saveLink({})).toBeNull();
  });
  it("takes a signer written later, in a test with a stand-in", async () => {
    expect((await signApple(entries(), stand)).get("signature")!.toString())
      .toBe("sig");
    expect(await saveLink({}, stand)).toBe(
      "https://pay.google.com/gp/v/save/token");
  });
});

describe("kit wiring: reached from the order's kit", () => {
  it("builds the wallet files per person, checked, and says why they "
    + "are unsigned", async () => {
    const kit = await buildBusinessKit({ identity, sheet: rawSheet });
    const paths = kit.files.map((f) => f.path);
    expect(paths).toContain("wallet/1/apple-pass-unsigned.zip");
    expect(paths).toContain("wallet/1/google-claims-unsigned.json");
    expect(paths).toContain("wallet/signing.txt");
    expect(kit.checks.filter((c) => c.name.startsWith("wallet:")))
      .toHaveLength(2);
    expect(kit.checks.every((c) => c.ok)).toBe(true);
    const z = readZip(kit.files.find(
      (f) => f.path === "wallet/1/apple-pass-unsigned.zip")!.bytes);
    expect(z.has("signature")).toBe(false);
  }, 120_000);
  it("makes no wallet files when no person is confirmed", () => {
    const none = viewOf({ ...sheet, people: [] }, "en");
    expect(walletFiles(identity, none, undefined, [])).toEqual([]);
  });
  it("says what the client must supply, and names no price", () => {
    expect(SIGNING_NOTE).toContain("certificate");
    expect(SIGNING_NOTE).not.toMatch(/AED|\$|price|certified|compliant/i);
  });
});
