// The median of several judgements of one piece (w-ui-floor): the
// judge is run n times with different orders; each score of ours and
// of each reference becomes the median of its runs, and the figures
// (best, summary, falls, outcome) are computed again by the contract
// from those medians, so the verdict follows from its scores.
const nums = (xs) => xs.filter((x) => typeof x === 'number');

/** The middle of the numbers given; null when there are none, or when
 * as many runs left it null as scored it (a menu or a form that most
 * runs did not see is not shown, whatever one run said of it). */
export function median(xs) {
  const s = nums(xs).sort((a, b) => a - b);
  if (s.length === 0 || xs.length - s.length >= s.length) return null;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const keys = (o) => Object.keys(o ?? {});
const medOf = (rows, k) => median(rows.map((r) => r?.[k]));

/** One verdict from the verdicts of several runs of the same piece.
 * `c` is the contract (marketingFloorCompare, marketingAspectFalls,
 * MarketingVisualVerdict). Runs must judge the same references. */
export function medianVerdict(vs, c) {
  if (vs.length === 0) throw new Error('no run to take a median of');
  const base = vs[0];
  const ids = base.references.map((r) => r.id);
  for (const v of vs) {
    const got = v.references.map((r) => r.id).sort().join();
    if (got !== [...ids].sort().join()) {
      throw new Error('runs judged different references');
    }
  }
  const refOf = (v, id) => v.references.find((r) => r.id === id);
  const references = ids.map((id) => ({ id,
    scores: Object.fromEntries(keys(base.ours).map((k) => [k,
      medOf(vs.map((v) => refOf(v, id).scores), k)])),
    originality: median(vs.map((v) => refOf(v, id).originality)) }));
  const ours = Object.fromEntries(keys(base.ours).map((k) => [k,
    medOf(vs.map((v) => v.ours), k)]));
  const oursOriginality = median(vs.map((v) => v.oursOriginality));
  const aspects = Object.fromEntries(keys(base.aspects).map((a) => [a, {
    ours: median(vs.map((v) => v.aspects[a]?.ours)),
    refs: Object.fromEntries(ids.map((id) => [id,
      median(vs.map((v) => v.aspects[a]?.refs?.[id]))])) }]));
  const cmp = c.marketingFloorCompare(ours, references.map((r) =>
    r.scores), { ours: oursOriginality, floor: references.map((r) =>
    r.originality) });
  const aspectFalls = c.marketingAspectFalls(aspects);
  const liveGaps = [...new Set(vs.flatMap((v) => v.liveGaps ?? []))];
  const pass = cmp.falls.length === 0 && aspectFalls.length === 0
    && base.notSeen.length === 0 && references.length > 0
    && liveGaps.length === 0;
  return c.MarketingVisualVerdict.parse({ ...base, references, ours,
    oursOriginality, aspects, ...cmp, aspectFalls, liveGaps,
    costUsd: vs.reduce((s, v) => s + v.costUsd, 0),
    notes: [`median of ${vs.length} runs`, ...base.notes].slice(0, 12),
    outcome: pass ? 'pass' : 'fail' });
}
