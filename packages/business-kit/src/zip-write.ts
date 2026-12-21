// A small zip writer (stored entries only): a wallet bundle is a zip
// of small files, and readZip opens it again as a check. Dates are
// fixed, so the same files always give the same bytes.

const TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export type ZipEntry = { name: string; bytes: Buffer };

const DOS_DATE = 0x0021; // 1980-01-01
const u16 = (n: number) => { const b = Buffer.alloc(2); b.writeUInt16LE(n);
  return b; };
const u32 = (n: number) => { const b = Buffer.alloc(4); b.writeUInt32LE(n);
  return b; };

function local(name: Buffer, e: ZipEntry, crc: number): Buffer {
  return Buffer.concat([u32(0x04034b50), u16(20), u16(0x0800), u16(0),
    u16(0), u16(DOS_DATE), u32(crc), u32(e.bytes.length),
    u32(e.bytes.length), u16(name.length), u16(0), name, e.bytes]);
}

function central(name: Buffer, e: ZipEntry, crc: number,
  at: number): Buffer {
  return Buffer.concat([u32(0x02014b50), u16(20), u16(20), u16(0x0800),
    u16(0), u16(0), u16(DOS_DATE), u32(crc), u32(e.bytes.length),
    u32(e.bytes.length), u16(name.length), u16(0), u16(0), u16(0), u16(0),
    u32(0), u32(at), name]);
}

/** A zip of the entries, stored, in the order given. */
export function writeZip(entries: ZipEntry[]): Buffer {
  const parts: Buffer[] = [], dir: Buffer[] = [];
  let at = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, "utf8"), crc = crc32(e.bytes);
    const l = local(name, e, crc);
    dir.push(central(name, e, crc, at));
    parts.push(l);
    at += l.length;
  }
  const cd = Buffer.concat(dir);
  const end = Buffer.concat([u32(0x06054b50), u16(0), u16(0),
    u16(entries.length), u16(entries.length), u32(cd.length), u32(at),
    u16(0)]);
  return Buffer.concat([...parts, cd, end]);
}
