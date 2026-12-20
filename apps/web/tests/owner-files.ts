// Readers for the files the owner's reports make, so a test can look
// inside them: a ZIP (an XLSX) and the text of a PDF.
import { inflateRawSync, inflateSync } from "node:zlib";

/** The parts of a ZIP by name, read from its central directory. */
export function unzip(buf: Buffer): Record<string, string> {
  const out: Record<string, string> = {};
  const end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const n = buf.readUInt16LE(end + 10);
  let at = buf.readUInt32LE(end + 16);
  for (let i = 0; i < n; i++) {
    const method = buf.readUInt16LE(at + 10);
    const size = buf.readUInt32LE(at + 20);
    const nameLen = buf.readUInt16LE(at + 28);
    const extra = buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
    const local = buf.readUInt32LE(at + 42);
    const name = buf.subarray(at + 46, at + 46 + nameLen).toString();
    const start = local + 30 + buf.readUInt16LE(local + 26)
      + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    out[name] = (method === 8 ? inflateRawSync(raw) : raw).toString("utf8");
    at += 46 + nameLen + extra;
  }
  return out;
}

/** The streams of a PDF, inflated where they are deflated. */
function streams(pdf: Buffer): string[] {
  const s = pdf.toString("latin1");
  const out: string[] = [];
  for (const m of s.matchAll(/stream\n([\s\S]*?)\nendstream/g)) {
    const raw = Buffer.from(m[1]!, "latin1");
    try { out.push(inflateSync(raw).toString("latin1")); }
    catch { out.push(m[1]!); }
  }
  return out;
}

/** The invisible text of a PDF, as stored (left to right on the page),
 * one string per text shown, and the outlines' path count. */
export function pdfText(pdf: Buffer): { texts: string[]; paths: number;
  map: Map<number, string> } {
  const all = streams(pdf);
  const map = new Map<number, string>();
  for (const s of all.filter((x) => x.includes("beginbfchar"))) {
    for (const m of s.matchAll(/<([0-9A-F]{2})> <([0-9A-F]{4,8})>/g)) {
      map.set(parseInt(m[1]!, 16),
        String.fromCodePoint(parseInt(m[2]!, 16)));
    }
  }
  const texts: string[] = [];
  let paths = 0;
  for (const s of all) {
    for (const m of s.matchAll(/<([0-9a-f]+)> Tj/g)) {
      texts.push((m[1]!.match(/../g) ?? [])
        .map((h) => map.get(parseInt(h, 16)) ?? "?").join(""));
    }
    paths += (s.match(/ c\n| l\n/g) ?? []).length;
  }
  return { texts, paths, map };
}
