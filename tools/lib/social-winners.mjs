// The winners step of a social order (LEDGER 4vy, cap map T20): the
// per-ad results of the client's earlier posts are read, ranked with a
// minimum-impressions guard, the traits that lift the result are named,
// and the next brief is seeded from them. A seed names traits only: no
// copy, no ad id, no spend. Rows come from the order's own records (the
// client's ad account read, or a labelled fixture in a proof).
const AD = new URL('../../packages/ad-report/src/index.ts',
  import.meta.url).href;

/** Winners of `raw` creative rows, or null when there are none to read.
 * { metric, rows, seeds, lifts, held, notRead, tired }. */
export async function winnersOf(raw, o = {}) {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const ad = await import(AD);
  const read = ad.readCreativeRows(raw, o.before);
  const { notRead } = read;
  // no ready-made family is a choice, so no seed or lift names one (4tj)
  const rows = read.rows.map((r) => {
    const { family: _f, ...traits } = r.traits;
    return { ...r, traits };
  });
  const metric = o.metric ?? 'ctr';
  const ranking = ad.rankAds(rows, { metric });
  return { metric, read: rows.length, notRead,
    ranked: ranking.ranked.map((r) => ({ ad: r.row.adId, rank: r.rank,
      value: r.value, tired: r.tired })),
    held: [...ranking.tooFew, ...ranking.notMeasured].map((h) => ({
      ad: h.row.adId, why: h.why })),
    lifts: ad.traitLift(ranking.ranked, metric).map((l) => ({ trait: l.trait,
      value: l.value, ads: l.ads, lift: Number(l.lift.toFixed(2)) })),
    seeds: ad.briefSeeds(ranking, o.seeds ?? 3) };
}

/** The words the writer is given: traits to keep and one to vary. */
export function seedLines(w) {
  if (!w || !w.seeds.length) return [];
  return w.seeds.map((s) => `Seed ${s.seed}: keep ${Object.entries(s.keep)
    .map(([k, v]) => `${k}=${v}`).join(', ') || 'nothing'}; try a new `
    + `${s.vary ?? 'idea'} (${s.because}).`);
}
