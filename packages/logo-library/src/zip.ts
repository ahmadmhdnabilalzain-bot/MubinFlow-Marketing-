// A zip writer: deflate, fixed dates so the same files give the same
// bytes, UTF-8 names. Enough for a pack and a pptx; nothing else.
import { crc32, deflateRawSync } from "node:zlib";

export type ZipEntry = { path: string; data: Uint8Array };

const u16 = (v: number): number[] => [v & 255, (v >> 8) & 255];
const u32 = (v: number): number[] => [v & 255, (v >> 8) & 255,
  (v >> 16) & 255, (v >>> 24) & 255];
const DOS_TIME = 0, DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

export function marketingZip(entries: ZipEntry[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const central: number[][] = [];
  let at = 0;
  for (const e of entries) {
    const name = Buffer.from(e.path, "utf8");
    const raw = Buffer.from(e.data);
    const packed = deflateRawSync(raw, { level: 9 });
    const stored = packed.length >= raw.length;
    const body = stored ? raw : packed, method = stored ? 0 : 8;
    const sum = crc32(raw);
    const head = [...u32(0x04034b50), ...u16(20), ...u16(0x0800),
      ...u16(method), ...u16(DOS_TIME), ...u16(DOS_DATE), ...u32(sum),
      ...u32(body.length), ...u32(raw.length), ...u16(name.length), ...u16(0)];
    parts.push(Uint8Array.from(head), name, body);
    central.push([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800),
      ...u16(method), ...u16(DOS_TIME), ...u16(DOS_DATE), ...u32(sum),
      ...u32(body.length), ...u32(raw.length), ...u16(name.length),
      ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(at),
      ...name]);
    at += head.length + name.length + body.length;
  }
  const dir = central.flat();
  parts.push(Uint8Array.from(dir), Uint8Array.from([...u32(0x06054b50),
    ...u16(0), ...u16(0), ...u16(entries.length), ...u16(entries.length),
    ...u32(dir.length), ...u32(at), ...u16(0)]));
  return Buffer.concat(parts);
}
