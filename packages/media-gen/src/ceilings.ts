// The host's limits the pages do not give, read from what the host
// writes (settings or a measured run) and checked before the router
// takes them: a ceiling is a whole positive number or it is not set.
// `openaiImageInputTokens` bounds the estimate of a GPT Image edit's
// reference pictures; `runpodMatteSecondsPerFrame` bounds a film
// cut-out on RunPod; `runpodStudioSecondsPerImage` a studio picture.
// Without either, that estimate is refused.
import { z } from "zod";
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Ceilings } from "./types";

const count = z.number().int().positive().max(10_000_000);
const seconds = z.number().positive().max(3600);

/** The ceilings a host may set, each optional. */
export const CeilingsInput = z.strictObject({
  openaiImageOutputTokens: count.optional(),
  openaiImageInputTokens: count.optional(),
  runpodMatteSecondsPerFrame: seconds.optional(),
  runpodStudioSecondsPerImage: seconds.optional(),
  higgsfieldFromMultiple: z.number().min(1).max(100).optional(),
});

/** Reads ceilings from a host's settings; refuses in words. */
export function readCeilings(raw: unknown) {
  const p = CeilingsInput.safeParse(raw);
  if (!p.success) {
    const at = p.error.issues.map((i) => i.path.join(".") || "(ceilings)");
    return marketingRefuse("invalid-input" as const,
      `the ceilings are not valid at ${at.slice(0, 4).join(", ")}: a `
      + "ceiling is a positive number from a measured run");
  }
  return marketingOk({ ceilings: p.data as Ceilings });
}
