// Checks that open the wallet files again and read them back.
import { createHash } from "node:crypto";
import type { Check } from "@payroll/marketing-brand-kit";
import { done } from "./checks";
import { parseVcard } from "./vcard";
import { readZip } from "./zip";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const NEED = ["pass.json", "manifest.json", "icon.png", "icon@2x.png",
  "logo.png", "en.lproj/pass.strings"];
const SIZES: Record<string, number> = { "icon.png": 29,
  "icon@2x.png": 58, "icon@3x.png": 87 };
const KEYS = ["formatVersion", "passTypeIdentifier", "teamIdentifier",
  "serialNumber", "organizationName", "description", "generic",
  "barcodes"];

function imageBad(z: Map<string, Buffer>): string[] {
  const bad: string[] = [];
  for (const [n, b] of z) {
    if (!n.endsWith(".png")) continue;
    if (!b.subarray(0, 8).equals(PNG)) bad.push(`${n} is not a PNG`);
    else if (SIZES[n] && b.readUInt32BE(16) !== SIZES[n]) {
      bad.push(`${n} is ${b.readUInt32BE(16)} px wide, not ${SIZES[n]}`);
    }
  }
  return bad;
}

function manifestBad(z: Map<string, Buffer>): string[] {
  const bad: string[] = [];
  const man = JSON.parse(z.get("manifest.json")!.toString()) as
    Record<string, string>;
  for (const [n, b] of z) {
    if (n === "manifest.json") continue;
    const h = createHash("sha1").update(b).digest("hex");
    if (man[n] !== h) bad.push(`manifest hash of ${n} does not match`);
  }
  for (const n of Object.keys(man)) {
    if (!z.has(n)) bad.push(`manifest lists ${n}, which is not in it`);
  }
  return bad;
}

function passBad(z: Map<string, Buffer>, names: string[]): string[] {
  const bad: string[] = [];
  const p = JSON.parse(z.get("pass.json")!.toString());
  for (const k of KEYS) if (p[k] === undefined) bad.push(`pass.json: no ${k}`);
  const b = p.barcodes?.[0];
  if (b?.format !== "PKBarcodeFormatQR") bad.push("barcode is not a QR");
  const props = parseVcard(String(b?.message ?? ""));
  const fn = props.filter((x) => x.name === "FN").map((x) => x.value);
  for (const n of names) {
    if (!fn.includes(n)) bad.push(`the barcode vCard lacks the name "${n}"`);
  }
  for (const k of ["backgroundColor", "foregroundColor", "labelColor"]) {
    if (!/^rgb\(\d+, \d+, \d+\)$/.test(p[k] ?? "")) bad.push(`${k} is not rgb`);
  }
  return bad;
}

/** An unsigned Apple bundle read back: files, images, manifest hashes,
 * the barcode, both languages, and no signature (none may exist while
 * the signing port is empty). */
export function appleCheck(name: string, zip: Buffer, names: string[],
  held: string[], arabic: boolean): Check {
  const bad: string[] = [];
  const z = readZip(zip);
  for (const n of NEED) if (!z.has(n)) bad.push(`${name}: no ${n}`);
  if (z.has("signature")) bad.push(`${name}: signed without a certificate`);
  if (arabic !== z.has("ar.lproj/pass.strings")) {
    bad.push(`${name}: Arabic strings do not match the editions`);
  }
  if (!bad.length) {
    bad.push(...imageBad(z), ...manifestBad(z), ...passBad(z, names));
    const text = [...z].filter(([n]) => !n.endsWith(".png"))
      .map(([, b]) => b.toString("utf8")).join("\n");
    for (const h of held) if (h && text.includes(h)) {
      bad.push(`${name} carries "${h}", not confirmed by the client`);
    }
  }
  return done(`wallet:${name}`, bad, ["files, hashes, barcode, unsigned"]);
}

/** Unsigned Google claims read back. */
export function googleCheck(name: string, json: string, names: string[],
  held: string[]): Check {
  const bad: string[] = [];
  const c = JSON.parse(json), o = c.payload?.genericObjects?.[0];
  if (c.typ !== "savetowallet" || c.aud !== "google") bad.push("bad claims");
  if (!o) bad.push(`${name}: no generic object`);
  else {
    if (o.classId !== c.payload.genericClasses?.[0]?.id) {
      bad.push(`${name}: the object's class is not the class`);
    }
    if (o.barcode?.type !== "QR_CODE") bad.push(`${name}: no QR barcode`);
    const fn = parseVcard(String(o.barcode?.value ?? "")).filter(
      (x) => x.name === "FN").map((x) => x.value);
    for (const n of names) if (!fn.includes(n)) {
      bad.push(`${name}: the barcode vCard lacks "${n}"`);
    }
  }
  if (c.signature || c.jwt) bad.push(`${name}: signed without an account`);
  for (const h of held) if (h && json.includes(h)) {
    bad.push(`${name} carries "${h}", not confirmed by the client`);
  }
  return done(`wallet:${name}`, bad, ["claims, class, barcode, unsigned"]);
}
