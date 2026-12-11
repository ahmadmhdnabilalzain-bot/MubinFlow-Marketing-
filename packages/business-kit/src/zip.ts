// A small zip reader (stored and deflate entries), so a DOCX or PPTX
// can be opened and read back as a check. No dependency.
import { inflateRawSync } from "node:zlib";

/** Entries of a zip by name. Throws when the file is not a zip. */
export function readZip(buf: Buffer): Map<string, Buffer> {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error("not a zip file");
  const count = buf.readUInt16LE(end + 10);
  let at = buf.readUInt32LE(end + 16);
  const out = new Map<string, Buffer>();
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(at) !== 0x02014b50) throw new Error("bad zip");
    const method = buf.readUInt16LE(at + 10);
    const size = buf.readUInt32LE(at + 20);
    const nameLen = buf.readUInt16LE(at + 28);
    const extra = buf.readUInt16LE(at + 30);
    const comment = buf.readUInt16LE(at + 32);
    const local = buf.readUInt32LE(at + 42);
    const name = buf.toString("utf8", at + 46, at + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) +
      buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    out.set(name, method === 0 ? Buffer.from(raw) : inflateRawSync(raw));
    at += 46 + nameLen + extra + comment;
  }
  return out;
}

/** All XML text of an office file, joined, for scanning. */
export const textOf = (zip: Map<string, Buffer>): string =>
  [...zip].filter(([n]) => n.endsWith(".xml"))
    .map(([, b]) => b.toString("utf8")).join("\n");
