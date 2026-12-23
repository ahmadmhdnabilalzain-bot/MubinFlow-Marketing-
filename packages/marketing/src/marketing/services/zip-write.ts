// A small zip writer (deflate entries), no dependency: the finished
// site handed to a client with no host is one of these (LEDGER 4qt).
import { crc32, deflateRawSync } from "node:zlib";

export type ZipEntry = { path: string; bytes: Uint8Array };

// A fixed time, so the same files always make the same zip.
const DOS_TIME = 0, DOS_DATE = (46 << 9) | (1 << 5) | 1;

function u16(n: number) {
  const b = Buffer.alloc(2); b.writeUInt16LE(n); return b;
}
function u32(n: number) {
  const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return b;
}

function safePath(p: string): string {
  const parts = p.split("/").filter((x) => x !== "" && x !== ".");
  if (parts.length === 0 || parts.includes("..") || p.startsWith("/")
    || p.includes("\\")) {
    throw new Error(`${p} is not a path inside the zip`);
  }
  return parts.join("/");
}

/** The zip of `entries`, in the order given. A path that climbs out,
 * starts at the root or repeats is refused. */
export function marketingZip(entries: readonly ZipEntry[]): Buffer {
  const seen = new Set<string>();
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let at = 0;
  for (const e of entries) {
    const name = safePath(e.path);
    if (seen.has(name)) throw new Error(`${name} is in the zip twice`);
    seen.add(name);
    const raw = Buffer.from(e.bytes);
    const packed = deflateRawSync(raw);
    const nm = Buffer.from(name, "utf8");
    const head = [u16(20), u16(0x0800), u16(8), u16(DOS_TIME),
      u16(DOS_DATE), u32(crc32(raw)), u32(packed.length),
      u32(raw.length), u16(nm.length), u16(0)];
    const l = Buffer.concat([u32(0x04034b50), ...head, nm, packed]);
    central.push(Buffer.concat([u32(0x02014b50), u16(20), ...head,
      u16(0), u16(0), u16(0), u32(0), u32(at), nm]));
    local.push(l);
    at += l.length;
  }
  const dir = Buffer.concat(central);
  return Buffer.concat([...local, dir, u32(0x06054b50), u16(0), u16(0),
    u16(local.length), u16(local.length), u32(dir.length), u32(at),
    u16(0)]);
}
