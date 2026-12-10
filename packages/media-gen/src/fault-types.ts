// Provider faults as one typed set. Facts: the Higgsfield cookbook part
// 4 ("Job and error handling", sources S80, S82, S83, S86), read
// 2026-12-10. Nothing here makes a call or holds a key.
import { z } from "zod";

/** The seven causes a provider call can fail for. */
export const FAULT_KINDS = ["refused", "rate", "quota", "timeout",
  "content", "bad_input", "server"] as const;
export type FaultKind = typeof FAULT_KINDS[number];

/** What the caller does next. `check_job` means the outcome is
 * unknown: look the job up, never submit again. */
export const FAULT_ACTIONS = ["stop_batch", "wait", "switch_model",
  "check_job", "fix_input", "change_prompt", "ask_owner",
  "retry_read"] as const;
export type FaultAction = typeof FAULT_ACTIONS[number];

/** One classified fault. `waitMs` is a floor the provider asked for. */
export const faultSchema = z.object({
  kind: z.enum(FAULT_KINDS),
  action: z.enum(FAULT_ACTIONS),
  status: z.number().int().optional(),
  message: z.string(),
  waitMs: z.number().int().nonnegative().optional(),
  /** True when the call may already have been taken and billed. */
  outcomeUnknown: z.boolean(),
}).strict();
export type Fault = z.infer<typeof faultSchema>;

/** Whether a call can spend money. A `paid` call is never retried. */
export type CallClass = "read" | "paid";

/** What the classifier is given: a response, or a thrown error. */
export type FaultInput =
  | { status: number; headers?: Record<string, string>; body?: string }
  | { error: unknown };
