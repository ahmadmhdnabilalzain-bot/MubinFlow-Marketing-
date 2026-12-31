// Measured narration gate, types. Rules come from the owner's study
// item B10 (docs/research/media-repos-build.md, read 2026-12-10):
// measure each take against its script, a soft-window take only after
// one retry and named in the receipt, speed never changed, a tail of
// three seconds or less visual-only and silent. Two paid takes a line
// (LEDGER 4k), then the manager decides on those two.
// The window sizes are ours (stated here, not taken from a vendor).
import { z } from "zod";

/** Good: within 10 per cent of the script's time. Soft: up to 25. */
export const GOOD_WINDOW = 0.1;
export const SOFT_WINDOW = 0.25;
export const MAX_TRIES = 2;
export const TAIL_SECONDS = 3;

export const Line = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  pace: z.union([z.enum(["slow", "standard"]),
    z.number().positive()]).default("standard"),
}).strict();
export type Line = z.infer<typeof Line>;

/** One voice take, measured from the audio file, never estimated. */
export const Take = z.object({
  line: z.string().min(1),
  attempt: z.number().int().min(1),
  measuredSeconds: z.number().positive(),
}).strict();
export type Take = z.infer<typeof Take>;

/** One shot of the plan. `line` is the narration it carries. */
export const Shot = z.object({
  id: z.string().min(1),
  line: z.string().min(1).optional(),
  seconds: z.number().positive(),
  speed: z.number().positive().default(1),
  silent: z.boolean().default(false),
}).strict();
export type Shot = z.infer<typeof Shot>;

export type Verdict = "good" | "soft" | "bad";
export type TakeJudgement = { line: string; attempt: number;
  expected: number; measured: number; drift: number; verdict: Verdict };

export type LineStatus =
  | { state: "accepted"; take: TakeJudgement; soft: boolean }
  | { state: "retry"; next: number; why: string }
  | { state: "decide"; takes: TakeJudgement[]; why: string }
  | { state: "stop"; why: string };

export type Receipt = { ok: boolean; lines: LineReceipt[];
  refusals: string[] };
export type LineReceipt = { id: string; accepted: boolean;
  attempts: number; seconds: number | null; soft: boolean;
  chosenByManager?: number };
