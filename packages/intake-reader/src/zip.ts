// A small zip reader: Word, PowerPoint and Excel files are zip files
// of XML. Node has inflate but no zip container, so the central
// directory is read here. Sizes are bounded against zip bombs.
import { inflateRawSync } from "node:zlib";

export type ZipEntry = { name: string; read: () => Uint8Array | null };

const MAX_ENTRIES = 3000;
const MAX_ENTRY = 25 * 1024 * 1024;

/** The entries of a zip file by name, or null if it is not one. */
export function readZip(b: Uint8Array): Map<string, ZipEntry> | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let e = b.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) {
    e--;
    if (e < b.length - 22 - 65557) return null;
  }
  if (e < 0) return null;
  const count = v.getUint16(e + 10, true);
  let p = v.getUint32(e + 16, true);
  if (count > MAX_ENTRIES) return null;
  const out = new Map<string, ZipEntry>();
  for (let i = 0; i < count; i++) {
    if (p + 46 > b.length || v.getUint32(p, true) !== 0x02014b50) {
      return null;
    }
    const entry = entryAt(b, v, p);
    if (!entry) return null;
    out.set(entry.e.name, entry.e);
    p = entry.next;
  }
  return out;
}

function entryAt(b: Uint8Array, v: DataView, p: number):
{ e: ZipEntry; next: number } | null {
  const method = v.getUint16(p + 10, true);
  const csize = v.getUint32(p + 20, true);
  const usize = v.getUint32(p + 24, true);
  const nl = v.getUint16(p + 28, true);
  const xl = v.getUint16(p + 30, true);
  const cl = v.getUint16(p + 32, true);
  const off = v.getUint32(p + 42, true);
  const name = new TextDecoder().decode(b.subarray(p + 46, p + 46 + nl));
  const read = (): Uint8Array | null => {
    if (usize > MAX_ENTRY || off + 30 > b.length) return null;
    const start = off + 30 + v.getUint16(off + 26, true)
      + v.getUint16(off + 28, true);
    const raw = b.subarray(start, start + csize);
    try {
      if (method === 0) return raw;
      return method === 8 ? inflateRawSync(raw,
        { maxOutputLength: MAX_ENTRY }) : null;
    } catch { return null; }
  };
  return { e: { name, read }, next: p + 46 + nl + xl + cl };
}

/** An entry's text as UTF-8, or null. */
export function zipText(z: Map<string, ZipEntry>, name: string):
string | null {
  const d = z.get(name)?.read();
  return d ? new TextDecoder("utf-8").decode(d) : null;
}
