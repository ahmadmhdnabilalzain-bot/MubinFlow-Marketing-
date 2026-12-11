// First-attempt share over the attempts store (LEDGER 4de: the aim is
// nine in ten generations accepted first time). One asset counts once:
// it passes first time when its first attempt was not rejected, did not
// fail, was not found unusable, and no redo followed. Attempts still
// pending or waiting for the reviewer are left out, not counted as
// passes. Reads the port of make-attempts.ts; writes nothing.
import type { MakeAttempt, MakeAttempts } from "./make-attempts";

/** The owner's aim (LEDGER 4de). */
export const SAMPLING_FIRST_ATTEMPT_AIM = 0.9;

export type FirstAttemptRow = {
  piece: string; asset: string; passed: boolean; attempts: number;
};

export type FirstAttemptReport = {
  assets: number; passed: number;
  /** passed / assets, or null when nothing is settled yet. */
  share: number | null; aim: number; meetsAim: boolean | null;
  failed: FirstAttemptRow[];
};

const SETTLED = new Set(["accepted", "rejected", "failed",
  "failed-charged"]);

function firstPass(first: MakeAttempt, count: number): boolean {
  return first.state === "accepted" && first.looked !== "problem"
    && count === 1;
}

/** The report for attempts already read (pure). `made` attempts that
 * the viewer found usable count as settled passes only when accepted. */
export function samplingFirstAttempts(attempts: readonly MakeAttempt[],
  aim: number = SAMPLING_FIRST_ATTEMPT_AIM): FirstAttemptReport {
  const groups = new Map<string, MakeAttempt[]>();
  for (const a of attempts) {
    const k = `${a.client}/${a.piece}/${a.asset}`;
    groups.set(k, [...(groups.get(k) ?? []), a]);
  }
  const rows: FirstAttemptRow[] = [];
  for (const g of groups.values()) {
    const sorted = [...g].sort((x, y) => x.attempt - y.attempt);
    const first = sorted[0]!;
    if (sorted.length === 1 && !SETTLED.has(first.state)) continue;
    rows.push({ piece: first.piece, asset: first.asset,
      attempts: sorted.length, passed: firstPass(first, sorted.length) });
  }
  const passed = rows.filter((r) => r.passed).length;
  const share = rows.length === 0 ? null : passed / rows.length;
  return { assets: rows.length, passed, share, aim,
    meetsAim: share === null ? null : share >= aim,
    failed: rows.filter((r) => !r.passed) };
}

/** The report over the store, for the pieces named. */
export async function samplingFirstAttemptReport(store: MakeAttempts,
  client: string, pieces: readonly string[],
  aim: number = SAMPLING_FIRST_ATTEMPT_AIM): Promise<FirstAttemptReport> {
  const all: MakeAttempt[] = [];
  for (const p of new Set(pieces)) all.push(...await store.list(client, p));
  return samplingFirstAttempts(all, aim);
}
