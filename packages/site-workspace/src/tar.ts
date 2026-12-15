// A small tar writer (ustar, regular files only) for `packPreview`.
// Names are relative and plain; a name too long for ustar is refused.

export type TarFile = { path: string; data: Uint8Array };

const BLOCK = 512;

/** Writes `value` in octal, zero-padded, ending in a NUL. */
function octal(value: number, width: number): string {
  return `${value.toString(8).padStart(width - 1, "0")}\0`;
}

/** Splits a long name into ustar's prefix and name, or null. */
function split(name: string): { prefix: string; name: string } | null {
  if (name.length <= 100) return { prefix: "", name };
  for (let i = name.indexOf("/"); i !== -1; i = name.indexOf("/", i + 1)) {
    const prefix = name.slice(0, i);
    const rest = name.slice(i + 1);
    if (prefix.length <= 155 && rest.length <= 100 && rest !== "") {
      return { prefix, name: rest };
    }
  }
  return null;
}

function header(p: { prefix: string; name: string }, size: number):
  Buffer {
  const h = Buffer.alloc(BLOCK);
  h.write(p.name, 0, "utf8");
  h.write(octal(0o644, 8), 100, "ascii");
  h.write(octal(0, 8), 108, "ascii");
  h.write(octal(0, 8), 116, "ascii");
  h.write(octal(size, 12), 124, "ascii");
  h.write(octal(0, 12), 136, "ascii");
  h.write("        ", 148, "ascii");
  h.write("0", 156, "ascii");
  h.write("ustar\0", 257, "ascii");
  h.write("00", 263, "ascii");
  h.write(p.prefix, 345, "utf8");
  let sum = 0;
  for (const b of h) sum += b;
  h.write(`${sum.toString(8).padStart(6, "0")}\0 `, 148, "ascii");
  return h;
}

/** The tar of these files, in the order given, or the name that does
 * not fit ustar. */
export function tarOf(files: TarFile[]):
  { ok: true; tar: Buffer } | { ok: false; name: string } {
  const parts: Buffer[] = [];
  for (const f of files) {
    const p = split(f.path);
    if (p === null || Buffer.byteLength(f.path) !== f.path.length) {
      return { ok: false, name: f.path };
    }
    parts.push(header(p, f.data.length), Buffer.from(f.data));
    const pad = (BLOCK - (f.data.length % BLOCK)) % BLOCK;
    if (pad > 0) parts.push(Buffer.alloc(pad));
  }
  parts.push(Buffer.alloc(BLOCK * 2));
  return { ok: true, tar: Buffer.concat(parts) };
}
