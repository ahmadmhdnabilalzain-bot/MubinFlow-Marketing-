// Canonical JSON: keys in sorted order at every depth, so the same
// value is always the same text. Checksums are taken over this text.
import { createHash } from "node:crypto";

/** The value with every object's keys in sorted order. */
export function sortedKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortedKeys);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return Object.fromEntries(Object.keys(o).sort()
      .filter((k) => o[k] !== undefined).map((k) => [k, sortedKeys(o[k])]));
  }
  return v;
}

/** One line of canonical JSON. */
export function canon(v: unknown): string {
  return JSON.stringify(sortedKeys(v));
}

/** The checksum of a value's canonical text. */
export function sum(v: unknown): string {
  return createHash("sha256").update(canon(v)).digest("hex").slice(0, 32);
}
