// Take log: the form of one recorded attempt. Source: cookbook part 4
// ("Retries: the ladder", "Take verdicts"), read 2026-12-10, and the
// audit-first-attempt playbook; the aim is LEDGER.md 4de.
import { z } from "zod";

const Id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/);

/** The five verdicts of cookbook part 4. */
export const Verdict = z.enum(
  ["keep", "fix-in-post", "edit", "re-roll", "rewrite"]);
export type Verdict = z.infer<typeof Verdict>;

/** What was changed since the take before (one thing only). */
export const Move = z.enum(
  ["first", "reword", "shorten", "split", "switch-model", "other"]);
export type Move = z.infer<typeof Move>;

/** One paid attempt at a shot. `role` "test" marks a planned draft,
 * which never counts as the first attempt of the asset it tests. */
export const Take = z.strictObject({
  shot: Id,
  kind: z.string().min(1).max(40),
  attempt: z.number().int().min(1).max(200),
  role: z.enum(["final", "test"]).default("final"),
  model: z.string().min(1).max(80),
  prompt: z.string().min(1).max(8000),
  promptVersion: z.number().int().min(1).max(500),
  settings: z.record(z.string(), z.union(
    [z.string(), z.number(), z.boolean()])).default({}),
  move: Move,
  change: z.string().max(300).default(""),
  cost: z.strictObject({ amount: z.number().min(0),
    unit: z.enum(["usd", "credits"]) }),
  verdict: Verdict,
  flaw: z.string().max(80).optional(),
});
export type Take = z.infer<typeof Take>;
export type TakeIn = z.input<typeof Take>;

export type Refused = { ok: false; message: string };
