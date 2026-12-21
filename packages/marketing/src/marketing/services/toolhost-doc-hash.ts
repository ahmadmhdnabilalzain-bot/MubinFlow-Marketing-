import { createHash } from "node:crypto";

/** The value with every object's keys in sorted order, so that two
 * documents that differ only in key order give the same JSON. */
function sorted(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sorted);
  if (v !== null && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return Object.fromEntries(Object.keys(o).sort().map((k) =>
      [k, sorted(o[k])]));
  }
  return v;
}

/** sha256 of the document's JSON with keys sorted (am-40: the check a
 * for-review submit must follow is a check of this exact document). */
export function marketingDocHash(document: unknown): string {
  return createHash("sha256").update(JSON.stringify(sorted(document)) ?? "")
    .digest("hex");
}
