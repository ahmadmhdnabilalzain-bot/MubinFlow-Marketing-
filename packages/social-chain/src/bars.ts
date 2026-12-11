// Step 6: the bar per kind of piece and dimension, from the dossiers.
// Each studied piece becomes a beat-gate Sample whose judged scores
// are the dossier's measured scores. The bar is beat-gate's own
// rule: the best of the client's median and each rival's top quarter.
import { barFor, type Comparison, type Sample }
  from "@payroll/marketing-beat-gate";
import type { Dimension, PieceKind } from "@payroll/marketing-ig-study";
import type { BarsOutput, BarSet, StudiedAccount } from "./types";

export const KINDS: PieceKind[] = ["reel", "motion", "carousel",
  "picture"];
export const DIMENSIONS: Dimension[] = ["visual", "transitions", "voice",
  "effects", "animation", "hook", "cover"];

/** The studied pieces of one account as samples; ids carry the handle
 * so two accounts can never share one. */
export function samplesOf(a: StudiedAccount): Sample[] {
  const dos = new Map((a.account.dossiers ?? []).map((d) =>
    [d.reference.postId, d]));
  return a.account.pieces.flatMap((p) => {
    const d0 = dos.get(p.post.id);
    if (d0 === undefined) return [];
    const sc = d0.scores;
    const judged = Object.fromEntries(DIMENSIONS.map((d) =>
      [d, sc[d].score])) as Record<Dimension, number>;
    return [{ id: `${a.account.handle}:${p.post.id}`,
      owner: a.account.handle,
      measures: { ...p.measures, judged },
      evidence: { files: d0.reference.files.map((f) => f.path),
        stills: d0.reference.stills.map((x) => x.path) } }];
  });
}

const ofKind = (l: Sample[], k: PieceKind) =>
  l.filter((s) => s.measures.kind === k);

export function comparisonOf(client: StudiedAccount,
  rivals: { handle: string; study: StudiedAccount }[]): Comparison {
  return { client: samplesOf(client),
    rivals: rivals.map((r) => ({ name: r.handle,
      pieces: samplesOf(r.study) })) };
}

export function barsOf(c: Comparison): BarsOutput {
  const bars = {} as BarsOutput["bars"];
  const counts = {} as BarsOutput["counts"];
  for (const k of KINDS) {
    const set: BarSet = {};
    const mine = ofKind(c.client, k);
    const theirs = c.rivals.map((r) => ofKind(r.pieces, k));
    for (const d of DIMENSIONS) {
      const b = barFor(mine, theirs, d);
      if (b !== null) set[d] = b;
    }
    bars[k] = set;
    counts[k] = { client: mine.length,
      rivals: theirs.reduce((n, l) => n + l.length, 0) };
  }
  return { bars, counts, comparison: c };
}
