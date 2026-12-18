// Counts catalogue rows by the verdict they stand on, with no help from
// the code under test (LEDGER 4op). Run from the tree root.
//   node lab/w-void-verdicts/count-plain.mjs
import fs from 'node:fs';

const CUT = Date.parse('2026-12-18T03:00:00Z');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const dateOf = (ptr) => {
  const file = typeof ptr === 'string' ? ptr : ptr.file;
  if (!fs.existsSync(file)) return null;
  const j = read(file);
  if (typeof ptr !== 'string') {
    return j.verdicts.find((v) => v.effect === ptr.effect
      && v.round === ptr.round)?.at;
  }
  return j.rounds ? j.rounds.at(-1).at : (j.at ?? j.date);
};
const c = { rows: 0, verdictKey: 0, oursNoGap: 0, oursOnCountingVerdict: 0,
  oursOnVoidVerdict: 0, gapNamesVerdict: 0, gapSaysNotJudged4op: 0 };
for (const p of ['a', 'b', 'c', 'd', 'd2', 'd3']) {
  for (const r of read(`org/horizonx-catalogue/${p}.json`)) {
    c.rows++;
    if (r.verdict) c.verdictKey++;
    if (r.gap?.verdict) c.gapNamesVerdict++;
    if (String([].concat(r.gap?.reason ?? [])[0]).toLowerCase()
      .startsWith('not judged (4op):')) c.gapSaysNotJudged4op++;
    if (!p.startsWith('d') || !r.ours?.length || r.gap) continue;
    c.oursNoGap++;
    const t = r.verdict ? Date.parse(dateOf(r.verdict)) : NaN;
    if (t >= CUT) c.oursOnCountingVerdict++; else c.oursOnVoidVerdict++;
  }
}
console.log(JSON.stringify(c));
