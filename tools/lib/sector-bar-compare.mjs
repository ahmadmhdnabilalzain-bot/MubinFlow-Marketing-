// The finished site beside the sector's references (LEDGER 5af): the same
// number of frames, desktop and phone, no names; the judge says which is
// weaker and why. A site weaker than all of them goes back, with each
// reason to the seat that can mend it. `barCompareProblems` is the one
// decision on whether a version may be approved; the flow's approve and
// the app's approve both reach it through the build match.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { barFor, barData, barRoot } from './sector-bar.mjs';
import { LEAST_REFERENCES, sameCount, spread } from './sector-bar-frames.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
/** Who mends each kind of weakness. */
export const SEATS = { concept: 'creative-director',
  pictures: 'generation-specialist', motion: 'film-producer',
  design: 'web-developer', build: 'web-developer', words: 'copywriter',
  sound: 'sound-designer', arabic: 'arabic-editor' };

/** The references of a row, as sector-bar.json names them. */
export const referencesOf = (row) => list(barData(barRoot()).sectors
  .find((s) => s.id === row)?.references);

const rank = (seed, key) => crypto.createHash('sha256')
  .update(`${seed}|${key}`).digest('hex');

/** The sites under letters, in an order only the seed decides: ours is
 * not named, and no reference is. `ours` and each ref: { desktop,
 * phone } of files. Returns { files, ourLabel, labels, frames }. */
export function blindSet(ours, refs, seed) {
  const sites = [{ ...ours, mine: true }, ...refs]
    .map((s, i) => ({ ...s, key: rank(seed, i) }))
    .sort((a, b) => a.key.localeCompare(b.key));
  const n = sameCount(sites);
  const labels = sites.map((_, i) => String.fromCharCode(65 + i));
  const files = sites.flatMap((s, i) => ['desktop', 'phone'].flatMap(
    (d) => spread(s[d], n).map((f, k) => ({
      name: `site-${labels[i]}-${d}-${k + 1}.png`,
      bytes: fs.readFileSync(f) }))));
  return { files, labels, frames: n,
    ourLabel: labels[sites.findIndex((s) => s.mine)] };
}

export function compareTask({ labels, frames }) {
  return `Here are ${labels.length} websites, ${labels.join(', ')}, each `
    + `in ${frames} desktop and ${frames} phone frames from the top of `
    + 'the page to its end. You are not told which is which. Rank them '
    + 'from the weakest to the strongest against the points you carry, '
    + 'and say for every site but the strongest why it is weaker. Each '
    + 'reason names the aspect it is about, one of '
    + `${Object.keys(SEATS).join(', ')}. Answer JSON only: `
    + '{"weakestFirst":["<letter>",...],"why":{"<letter>":'
    + '[{"aspect":"<aspect>","why":"<what, where>"}]}}';
}

const fail = (m) => { throw new Error(`bar compare: ${m}`); };

/** The judge's answer checked: every letter once, a reason with a known
 * aspect for every site but the strongest. */
export function readRanking(text, labels) {
  const found = /\{[\s\S]*\}/.exec(String(text ?? ''));
  if (!found) fail('the judge gave no ranking');
  const v = JSON.parse(found[0]);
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

/** Ours is weaker than every reference when it stands first. */
export function verdictOf({ order, why }, ourLabel) {
  const weaker = order[0] === ourLabel;
  const returns = weaker ? list(why[ourLabel]).map((r) => ({
    seat: SEATS[r.aspect], aspect: r.aspect, why: String(r.why) })) : [];
  return { weaker, place: order.indexOf(ourLabel) + 1,
    of: order.length, returns };
}

/** The references the comparison needs, or why it cannot run. */
export function enough(refs) {
  return refs.length >= LEAST_REFERENCES ? null
    : `frames of ${refs.length} reference(s) of the sector, at least `
      + `${LEAST_REFERENCES} are needed (MF_BAR_FRAMES)`;
}

/** Why the version may not be approved over the sector comparison. */
export function barCompareProblems(order, version, orderFile) {
  const bar = barFor(order);
  if (!bar.ok) return [`sector bar: ${bar.why} (5af)`];
  const last = list(order.barCompare).findLast((e) =>
    e.version === version);
  if (!last) {
    return [`sector bar: version ${version} was not compared with the `
      + 'sector\'s references; run bar-compare (5af)'];
  }
  const out = [];
  if (last.row !== bar.row.id) {
    out.push('sector bar: compared with another sector\'s references');
  }
  if (last.weaker) {
    out.push(`sector bar: version ${version} is weaker than every `
      + `reference: ${list(last.returns).map((r) => r.why).join('; ')}`);
  }
  if (last.record !== buildRecordOf(order)?.stamp
    || buildOf(order, orderFile)?.sha256 !== last.build?.sha256) {
    out.push(`sector bar: the build of version ${version} changed since `
      + 'it was compared; run bar-compare again');
  }
  return out;
}

/** True while the newest build has no comparison that lets it through. */
export function barDue(order) {
  const build = buildRecordOf(order);
  if (!build) return false;
  const last = list(order.barCompare).findLast((e) =>
    e.record === build.stamp);
  return !last || last.weaker;
}
