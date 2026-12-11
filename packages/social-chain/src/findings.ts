// What the study tells the plan: how weak the rivals are at each kind
// of piece, and the kinds the client's own account leaves out.
import { applies, type Sample } from "@payroll/marketing-beat-gate";
import type { PieceKind } from "@payroll/marketing-ig-study";
import type { StudyFindings } from "@payroll/marketing-package-plan";
import { KINDS } from "./bars";
import type { BarsOutput } from "./types";

/** A kind used in less than this share of the client's posts counts as
 * a gap (never used, or hardly). */
export const RARE_SHARE = 0.1;

/** Mean dossier score of a piece over the dimensions its kind has. */
function quality(s: Sample): number {
  const dims = applies(s.measures.kind, s.measures);
  const sum = dims.reduce((n, d) => n + s.measures.judged[d], 0);
  return dims.length ? sum / dims.length : 0;
}

const mean = (xs: number[]) =>
  xs.reduce((n, x) => n + x, 0) / xs.length;

export function studyFindings(b: BarsOutput): StudyFindings {
  const weak: Partial<Record<PieceKind, number>> = {};
  const rivals = b.comparison.rivals.flatMap((r) => r.pieces);
  for (const k of KINDS) {
    const of = rivals.filter((s) => s.measures.kind === k);
    if (of.length === 0) continue;
    weak[k] = Math.round((1 - mean(of.map(quality))) * 100) / 100;
  }
  const mine = b.comparison.client;
  const gaps = KINDS.filter((k) => mine.length > 0
    && mine.filter((s) => s.measures.kind === k).length / mine.length
      < RARE_SHARE);
  return { rivalWeakness: weak, clientGaps: gaps };
}
