// The size gate: the runtime, and each target built around a minimal
// scene, must stay under a gzip budget. A bloated runtime fails it.
import { gzipSync } from "node:zlib";

/** Gzip bytes the runtime, and any target built round a tiny scene,
 * may take. Over twice what the runtime weighs today. */
export const RUNTIME_GZIP_BUDGET = 4096;

export type SizeGate = { label: string; bytes: number; gzip: number;
  budget: number; ok: boolean };

export const gzipBytes = (text: string): number =>
  gzipSync(Buffer.from(text, "utf8"), { level: 9 }).length;

export function sizeGate(label: string, code: string,
  budget = RUNTIME_GZIP_BUDGET): SizeGate {
  const gzip = gzipBytes(code);
  return { label, bytes: Buffer.byteLength(code), gzip, budget,
    ok: gzip <= budget };
}
