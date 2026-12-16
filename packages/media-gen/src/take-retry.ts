// A generation, checked, tried once more with a new seed on failure.
// The second take that fails is returned marked "failed check" with
// both reports: a failure is never hidden and never retried again.
import type { Failure } from "./types";
import { checkTake, type TakeReport, type Transcribe } from
  "./take-check";

/** The mark on a take that failed its check twice. */
export const FAILED_CHECK = "failed check";

/** One generation: the caller makes the sound for a seed. */
export type Generate = (seed: number) => Promise<
  { ok: true; bytes: Uint8Array; extension: string } | Failure>;

export type CheckedAsk = { wantedSeconds: number } & (
  | { kind: "effect" | "music" }
  | { kind: "voice"; script: string; transcribe: Transcribe;
      language?: "en" | "ar" });

export type CheckedTake = {
  ok: true; bytes: Uint8Array; extension: string;
  /** The seed of the take returned. */
  seed: number;
  /** The reports, first take first. */
  reports: TakeReport[];
  /** Set only when the second take failed too. */
  label?: typeof FAILED_CHECK;
};

/** Makes and checks a take; a refusal from the generator is returned
 * as it came, with no retry. */
export async function checkedTake(generate: Generate, ask: CheckedAsk,
  seed = 1): Promise<CheckedTake | Failure> {
  const reports: TakeReport[] = [];
  for (const s of [seed, seed + 1]) {
    const made = await generate(s);
    if (!made.ok) return made;
    const report = await checkTake(made.bytes, ask);
    reports.push(report);
    const base = { ok: true as const, bytes: made.bytes,
      extension: made.extension, seed: s, reports };
    if (report.pass) return base;
    if (s !== seed) return { ...base, label: FAILED_CHECK };
  }
  throw new Error("unreachable: two takes were made");
}
