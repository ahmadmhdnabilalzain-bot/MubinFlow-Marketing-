import { createHash } from "node:crypto";
import type { MarketingArabicLine } from "./types";

/** The hash of a text: its lines, in order, as id, Arabic, English. */
export function marketingArabicTextHash(
  lines: readonly MarketingArabicLine[],
): string {
  const canon = JSON.stringify(lines.map((l) => [l.id, l.ar, l.en ?? null]));
  return createHash("sha256").update(canon, "utf8").digest("hex");
}
