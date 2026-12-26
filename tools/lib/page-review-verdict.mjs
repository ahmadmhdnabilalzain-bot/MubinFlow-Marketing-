// The reviewer's verdict of a built page, made from the judge's answer:
// the figures are the contract's own (LEDGER 4nt, 4lc), the references
// are the sector's (5af), every point where ours falls short says the
// page and what was seen.
import { judgingObject } from './judging-object.mjs';
import { register } from 'tsx/esm/api';
import { spread } from './sector-bar-sheets.mjs';

register();
const c = await import('../../packages/contract/src/index.ts');

const list = (v) => (Array.isArray(v) ? v : []);
export const POINTS = c.MARKETING_FLOOR_CRITERIA;
/** The aspects the ten points do not score. */
const EXTRA = ['copy', 'icons', 'texture', 'forms', 'arabic'];
export const extrasFor = (arabic) => EXTRA.filter((a) => a !== 'arabic'
  || arabic);
// speed is held by the build's own lab vitals gate, never read off sheets
const JUDGED = POINTS.filter((p) => p !== 'speed');
export const SPEED_NOTE = 'speed is held by the build\'s lab vitals gate '
  + 'and is not scored from pictures';

export function scoreTask(labels, arabic) {
  return `Here are ${labels.length} websites, ${labels.join(', ')}, each `
    + 'walked on a laptop and a phone and cut into sheets of pictures with '
    + 'their time. You are not told which is which. Judge the movement as '
    + 'much as the stills. For every site score 0 to 10 each point: '
    + `${[...JUDGED, ...extrasFor(arabic)].join(', ')}, and originality. `
    + 'For every point also say on which page and what you saw, in full. '
    + 'Answer JSON only: {"sites":{"<letter>":{"originality":n,'
    + '"points":{"<point>":{"score":n,"page":"...","seen":"..."}}}}}';
}

const fail = (m) => { throw new Error(`page review: ${m}`); };
const num = (x, at) => (typeof x === 'number' && x >= 0 && x <= 10 ? x
  : fail(`${at} is missing or not 0 to 10`));

/** The judge's answer checked: every site, every point asked, scored and
 * said where and what. */
export function readScores(text, labels, arabic) {
  const found = judgingObject(String(text ?? ''));
  if (!found) fail('the judge gave no scores');
  const sites = found.sites ?? {};
  return Object.fromEntries(labels.map((l) => {
    const points = Object.fromEntries([...JUDGED, ...extrasFor(arabic)]
      .map((p) => {
        const got = sites[l]?.points?.[p];
        const seen = String(got?.seen ?? '').trim();
        if (seen.length < 8 || !String(got?.page ?? '').trim()) {
          fail(`site ${l}, ${p}: no page and what was seen`);
        }
        return [p, { score: num(got.score, `site ${l}, ${p}`),
          page: String(got.page).trim(), seen }];
      }));
    return [l, { points, originality: num(sites[l]?.originality,
      `site ${l} originality`) }];
  }));
}

const row = (s) => Object.fromEntries(POINTS.map((p) => [p,
  s.points[p]?.score ?? null]));

function figures(scores, ourLabel, refs) {
  const mine = scores[ourLabel];
  const references = refs.map((r) => ({ id: r.name,
    scores: row(scores[r.label]),
    originality: scores[r.label].originality }));
  return { mine, references, ...c.marketingFloorCompare(row(mine),
    references.map((r) => r.scores), { ours: mine.originality,
      floor: references.map((r) => r.originality) }) };
}

const aspectsOf = (scores, ourLabel, refs, arabic) => Object.fromEntries(
  extrasFor(arabic).map((a) => [a, { ours: scores[ourLabel].points[a].score,
    refs: Object.fromEntries(refs.map((r) => [r.name,
      scores[r.label].points[a].score])) }]));

/** One sentence for every point that falls short: page, point, seen. */
const reasons = (mine, falls) => falls.filter((f) => mine.points[
  f.criterion ?? f.aspect]).map((f) => {
  const at = f.criterion ?? f.aspect;
  return `page ${mine.points[at].page}, ${at} (${f.ours} against ${
    f.floor}): ${mine.points[at].seen}`.slice(0, 300);
});

/** The verdict as the contract accepts it. `refs`: [{ name, label }];
 * `missing`: references with no picture, named and not counted. */
export function pageVerdict({ scores, ourLabel, refs, missing, arabic,
  client, version, subject, cd, judge, costUsd, at }) {
  const f = figures(scores, ourLabel, refs);
  const { mine, references, ...math } = f;
  const aspects = aspectsOf(scores, ourLabel, refs, arabic);
  const aspectFalls = c.marketingAspectFalls(aspects);
  const notes = [SPEED_NOTE, ...reasons(mine, [...math.falls,
    ...aspectFalls])];
  const pass = math.falls.length === 0 && aspectFalls.length === 0
    && cd.pass && refs.length >= c.MARKETING_BAR_LEAST;
  return c.MarketingVisualFiled.parse({ client, kind: 'page', basis: 'bar',
    subject, version, judge, costUsd, references, notSeen: list(missing),
    ours: row(mine), oursOriginality: mine.originality, aspects, arabic,
    aspectFalls, ...math, notes, liveAbsent: {},
    liveGaps: [], liveExcused: ['ours:speed', ...refs.map((r) =>
      `${r.name}:speed`)], outcome: pass ? 'pass' : 'fail', at, cd });
}
