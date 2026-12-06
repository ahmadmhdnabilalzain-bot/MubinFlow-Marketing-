// Nothing secret reaches the record: known shapes and the values of
// secret-looking environment variables are replaced before any write.
const SHAPES: RegExp[] = [
  /sk-[A-Za-z0-9_-]{16,}/g, /Bearer\s+[A-Za-z0-9._~+/=-]{12,}/gi,
  /\btok-[A-Za-z0-9-]{16,}/g, /\bgh[pousr]_[A-Za-z0-9]{20,}/g,
];

function envSecrets(): string[] {
  return Object.entries(process.env)
    .filter(([k, v]) => /KEY|TOKEN|SECRET|PASSWORD/i.test(k)
      && typeof v === "string" && v.length >= 8).map(([, v]) => v as string);
}

/** Replaces secrets in a string. */
export function scrubText(s: string): string {
  let out = s;
  for (const v of envSecrets()) out = out.split(v).join("[secret]");
  for (const re of SHAPES) out = out.replace(re, "[secret]");
  return out;
}

/** Replaces secrets in any JSON-like value, without changing shape. */
export function scrub<T>(v: T): T {
  if (typeof v === "string") return scrubText(v) as T;
  if (Array.isArray(v)) return v.map((x) => scrub(x)) as T;
  if (v !== null && typeof v === "object") {
    return Object.fromEntries(Object.entries(v)
      .map(([k, x]) => [k, scrub(x)])) as T;
  }
  return v;
}
