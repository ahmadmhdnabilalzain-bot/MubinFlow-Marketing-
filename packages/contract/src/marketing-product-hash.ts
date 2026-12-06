// The hash of an action's payload. It is computed here, with no
// dependency and no platform crypto, so that every component that
// holds the contract (the engine, the services, a host) gets the same
// value from the same payload.

type Json = null | boolean | number | string | Json[]
  | { [key: string]: Json | undefined };

/** The canonical JSON form: keys sorted by code unit at every level,
 * no spaces, arrays in order, `undefined` properties left out. It
 * refuses a number that is not finite and any value JSON lacks. */
export function marketingCanonicalJson(v: unknown): string {
  if (v === null || typeof v === "boolean" || typeof v === "string") {
    return JSON.stringify(v);
  }
  if (typeof v === "number") {
    if (!Number.isFinite(v)) throw new Error("a number is not finite");
    return JSON.stringify(v);
  }
  if (Array.isArray(v)) {
    return `[${v.map((x) => marketingCanonicalJson(x ?? null)).join(",")}]`;
  }
  if (typeof v === "object") {
    const o = v as { [key: string]: Json | undefined };
    const keys = Object.keys(o).filter((k) => o[k] !== undefined).sort();
    return `{${keys.map((k) =>
      `${JSON.stringify(k)}:${marketingCanonicalJson(o[k])}`).join(",")}}`;
  }
  throw new Error(`a ${typeof v} has no JSON form`);
}

function utf8(s: string): number[] {
  const out: number[] = [];
  for (const ch of s) {
    const c = ch.codePointAt(0) as number;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | c >> 6, 0x80 | c & 63);
    else if (c < 0x10000) {
      out.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    } else {
      out.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63,
        0x80 | c & 63);
    }
  }
  return out;
}

const K = new Uint32Array(64);
for (let i = 0, n = 2; i < 64; n++) {
  let prime = true;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false;
  if (prime) K[i++] = Math.floor((n ** (1 / 3) % 1) * 2 ** 32);
}

const rotr = (x: number, n: number) => x >>> n | x << 32 - n;

function block(h: Uint32Array, w: Uint32Array) {
  for (let i = 16; i < 64; i++) {
    const a = w[i - 15] as number, b = w[i - 2] as number;
    const s0 = rotr(a, 7) ^ rotr(a, 18) ^ a >>> 3;
    const s1 = rotr(b, 17) ^ rotr(b, 19) ^ b >>> 10;
    w[i] = (w[i - 16] as number) + s0 + (w[i - 7] as number) + s1;
  }
  let [a, b, c, d, e, f, g, hh] = h as unknown as number[];
  for (let i = 0; i < 64; i++) {
    const t1 = (hh as number) + (rotr(e as number, 6) ^ rotr(e as number, 11)
      ^ rotr(e as number, 25)) + (((e as number) & (f as number))
      ^ (~(e as number) & (g as number))) + (K[i] as number)
      + (w[i] as number);
    const t2 = (rotr(a as number, 2) ^ rotr(a as number, 13)
      ^ rotr(a as number, 22)) + (((a as number) & (b as number))
      ^ ((a as number) & (c as number)) ^ ((b as number) & (c as number)));
    hh = g; g = f; f = e; e = (d as number) + t1 | 0; d = c; c = b;
    b = a; a = t1 + t2 | 0;
  }
  [a, b, c, d, e, f, g, hh].forEach((x, i) => {
    h[i] = (h[i] as number) + (x as number);
  });
}

/** SHA-256 of a string (its UTF-8 bytes), as 64 lower-case hex digits. */
export function marketingSha256(s: string): string {
  const bytes = utf8(s);
  const bits = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) {
    bytes.push(i > 3 ? 0 : bits >>> i * 8 & 255);
  }
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372,
    0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  for (let o = 0; o < bytes.length; o += 64) {
    const w = new Uint32Array(64);
    for (let i = 0; i < 16; i++) {
      w[i] = (bytes[o + 4 * i] as number) << 24
        | (bytes[o + 4 * i + 1] as number) << 16
        | (bytes[o + 4 * i + 2] as number) << 8
        | (bytes[o + 4 * i + 3] as number);
    }
    block(h, w);
  }
  return Array.from(h, (x) => x.toString(16).padStart(8, "0")).join("");
}

/** The hash of a payload: SHA-256 over the canonical JSON of
 * `{ body, type }`. A release names an action by this value, so the
 * payload cannot change after a person released it. */
export function marketingPayloadHash(type: string, body: unknown): string {
  return marketingSha256(marketingCanonicalJson({ body, type }));
}
