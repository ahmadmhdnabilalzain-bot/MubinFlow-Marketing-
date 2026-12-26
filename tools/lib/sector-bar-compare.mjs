// The finished site beside the sector's references (LEDGER 5af): the
// same sheets of the same walks, no names; the judge ranks them blind,
// then answers every point of the bar about our site alone. It passes
// only at or above the middle of its references with no point answered
// no; each failing goes back to the seat that mends it.
// `barCompareProblems` is the one decision on whether a version may be
// approved; the flow's approve and the app's approve both reach it
// through the build match.
import { judgingObject } from './judging-object.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { ruledOn } from './build-ruled.mjs';
import { barFor } from './sector-bar.mjs';
import { builtDepthProblems } from './sector-bar-depth.mjs';
import { LEAST_REFERENCES, sameCounts, spread }
  from './sector-bar-sheets.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
/** Who mends each kind of weakness. */
export const SEATS = { concept: 'creative-director',
  pictures: 'generation-specialist', motion: 'film-producer',
  design: 'web-developer', build: 'web-developer', words: 'copywriter',
  sound: 'film-editor', arabic: 'arabic-editor' };

const rank = (seed, key) => crypto.createHash('sha256')
  .update(`${seed}|${key}`).digest('hex');

const filesOf = (sheets, label, counts) => Object.entries(counts).flatMap(
  ([kind, n]) => spread(sheets[kind] ?? [], n).map((f, k) => ({
    name: `site-${label}-${kind}-${k + 1}.jpg`,
    bytes: fs.readFileSync(f) })));

/** Two or more sites under letters, in an order only the seed decides:
 * ours is not named, and no reference is. `ours` and each ref:
 * { kind: files }. Returns { files, ourLabel, labels, counts }. */
export function blindSet(ours, refs, seed) {
  const sites = [{ sheets: ours, mine: true },
    ...refs.map((r) => ({ sheets: r.sheets }))]
    .map((s, i) => ({ ...s, index: i, key: rank(seed, i) }))
    .sort((a, b) => a.key.localeCompare(b.key));
  const counts = sameCounts(sites.map((s) => s.sheets));
  const labels = sites.map((_, i) => String.fromCharCode(65 + i));
  const files = sites.flatMap((s, i) => filesOf(s.sheets, labels[i],
    counts));
  const mine = sites.findIndex((s) => s.mine);
  // the letter each reference was given, in the order they were passed
  const labelOf = refs.map((_, k) => labels[sites.findIndex((s) =>
    s.index === k + 1)]);
  return { files, labels, counts, ourLabel: labels[mine], labelOf };
}

/** Our sheets alone, for the call that answers the points. */
export const oursAlone = (ours) =>
  filesOf(ours, 'ours', sameCounts([ours]));

/** One blind ranking per reference as one order, weakest first: the
 * references ours beat, ours, then those that beat it, with every reason
 * given against ours. */
export function combineDuels(duels) {
  const beat = duels.filter((d) => d.won).map((d) => d.name);
  const lost = duels.filter((d) => !d.won);
  const why = new Map(lost.flatMap((d) => d.why)
    .map((r) => [`${r.aspect}|${r.why}`, r]));
  return { order: [...beat, 'ours', ...lost.map((d) => d.name)],
    why: { ours: [...why.values()] } };
}

export function compareTask({ labels, counts }) {
  return `Here are ${labels.length} websites, ${labels.join(', ')}, each `
    + 'recorded as a person used it and cut into sheets of pictures with '
    + `their time: ${Object.keys(counts).join(', ')}. You are not told `
    + 'which is which. Judge the movement as much as the stills. Rank '
    + 'them from the weakest to the strongest against the points you '
    + 'carry, and say for every site but the strongest why it is weaker. '
    + 'Each reason names the aspect it is about, one of '
    + `${Object.keys(SEATS).join(', ')}. Answer JSON only: `
    + '{"weakestFirst":["<letter>",...],"why":{"<letter>":'
    + '[{"aspect":"<aspect>","why":"<what, where>"}]}}';
}

export const POINTS_TASK = 'These are sheets of one website recorded as a '
  + 'person used it. Answer every point of the sector bar you carry about '
  + 'this site, yes or no, from what you see on the sheets alone.';

const fail = (m) => { throw new Error(`bar compare: ${m}`); };

/** The judge's ranking checked: every letter once, a reason with a
 * known aspect for every site but the strongest. */
export function readRanking(text, labels) {
  const v = judgingObject(String(text ?? ''));
  if (!v) fail('the judge gave no ranking');
  const order = list(v.weakestFirst);
  if (order.length !== labels.length || new Set(order).size
    !== labels.length || order.some((l) => !labels.includes(l))) {
    fail('the ranking does not name every site once');
  }
  for (const l of order.slice(0, -1)) {
    const why = list(v.why?.[l]);
    if (why.length === 0 || why.some((r) => !SEATS[r?.aspect]
      || String(r.why ?? '').trim().length < 10)) {
      fail(`no reason with a known aspect for site ${l}`);
    }
  }
  return { order, why: v.why };
}

/** The judge's answers to every point, or the step fails. */
export function readPoints(answers, points) {
  const left = points.filter((p) => !answers?.[p.id]).map((p) => p.id);
  if (left.length > 0) fail(`no yes or no for: ${left.join(', ')}`);
  return points.map((p) => ({ id: p.id, ...answers[p.id] }));
}

const back = (aspect, why) => ({ seat: SEATS[aspect] ?? SEATS.design,
  aspect: SEATS[aspect] ? aspect : 'design', why });

/** Ours stands at or above the middle of its references, and no point
 * is answered no; what fails goes back to its seat. */
export function verdictOf({ order, why }, ourLabel, points = []) {
  const beaten = order.indexOf(ourLabel);
  const refs = order.length - 1;
  const below = beaten < Math.ceil(refs / 2);
  const no = points.filter((p) => !p.yes);
  const returns = [
    ...(below ? list(why[ourLabel]).map((r) => back(r.aspect,
      String(r.why))) : []),
    ...no.map((p) => back(p.aspect, `${p.id}: ${p.saw}`))];
  return { weaker: below || no.length > 0, below, place: beaten + 1,
    of: order.length, no: no.map((p) => p.id), returns };
}

/** The references the comparison needs, or why it cannot run. */
export function enough(refs) {
  return refs.length >= LEAST_REFERENCES ? null
    : `sheets of ${refs.length} reference(s) of the sector, at least `
      + `${LEAST_REFERENCES} are needed (MF_BAR_FRAMES; `
      + 'tools/bar-sheets.mjs)';
}

/** Why the version may not be approved over the sector comparison. */
export function barCompareProblems(order, version, orderFile) {
  const bar = barFor(order);
  if (!bar.ok) return [`sector bar: ${bar.why} (5af)`];
  const last = list(order.barCompare).findLast((e) =>
    e.version === version);
  if (!last) {
    return [...builtDepthProblems(order, orderFile),
      `sector bar: version ${version} was not compared with the `
      + 'sector\'s references; run bar-compare (5af)'];
  }
  const out = builtDepthProblems(order, orderFile);
  if (last.row !== bar.row.id) {
    out.push('sector bar: compared with another sector\'s references');
  }
  if (last.weaker && !ruledOn(order, 'bar-compare', last.record)) {
    out.push(`sector bar: version ${version} is below the middle of its `
      + `references or fails a point: ${list(last.returns)
        .map((r) => r.why).join('; ')}`);
  }
  if (last.record !== buildRecordOf(order)?.stamp
    || buildOf(order, orderFile)?.sha256 !== last.build?.sha256) {
    out.push(`sector bar: the build of version ${version} changed since `
      + 'it was compared; run bar-compare again');
  }
  return out;
}

/** True while the newest build has no comparison that lets it through.
 * With the order's file, also when the build's files changed since. */
export function barDue(order, orderFile) {
  const build = buildRecordOf(order);
  if (!build) return false;
  const last = list(order.barCompare).findLast((e) =>
    e.record === build.stamp);
  return !last || (last.weaker
    && !ruledOn(order, 'bar-compare', build.stamp)) || Boolean(orderFile
    && buildOf(order, orderFile)?.sha256 !== last.build?.sha256);
}
