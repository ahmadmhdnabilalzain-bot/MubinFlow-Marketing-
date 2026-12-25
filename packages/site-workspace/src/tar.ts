// A small tar writer and reader (ustar, regular files only) for
// `packPreview` and frame sets. Names are relative and plain.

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

/** The regular files of a plain tar, or why it is not one. */
export function untarOf(tar: Buffer):
  { ok: true; files: TarFile[] } | { ok: false; why: string } {
  const files: TarFile[] = [];
  const seen = new Set<string>();
  const text = (h: Buffer, at: number, len: number) =>
    h.toString("utf8", at, at + len).split("\0")[0]!;
  for (let at = 0; at + BLOCK <= tar.length;) {
    const h = tar.subarray(at, at + BLOCK);
    if (h.every((b) => b === 0)) return { ok: true, files };
    const sum = h.reduce((n, b, i) => n + (i >= 148 && i < 156 ? 32 : b), 0);
    if (parseInt(text(h, 148, 8), 8) !== sum) {
      return { ok: false, why: "it is not a plain tar" };
    }
    const size = parseInt(text(h, 124, 12), 8);
    const prefix = text(h, 345, 155);
    const name = `${prefix ? `${prefix}/` : ""}${text(h, 0, 100)}`
      .replace(/^\.\//, "");
    const type = text(h, 156, 1);
    const end = at + BLOCK + size;
    if (!(size >= 0) || end > tar.length) {
      return { ok: false, why: `${name} is cut short` };
    }
    if (type === "0" || type === "") {
      if (seen.has(name)) return { ok: false, why: `${name} is twice` };
      seen.add(name);
      files.push({ path: name, data: tar.subarray(at + BLOCK, end) });
    } else if (type !== "5") {
      return { ok: false, why: `${name} is not a plain file` };
    }
    at += BLOCK + Math.ceil(size / BLOCK) * BLOCK;
  }
  return { ok: false, why: "it ends without its end mark" };
}
