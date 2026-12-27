// What a "stands" still refuses of a built page. It ends only when another
// build has passed its whole judgement: the picture compare, the page review
// and the bar. Read from the order alone, so any tick closes what a dead run
// left owed.
import { buildOf, buildRecordOf } from './build-folder.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { readOrderFile as readOrder } from './hand-edit.mjs';
import { talksOn } from './order-talks.mjs';
import { pageReviewDue } from './page-review.mjs';
import { barDue } from './sector-bar-compare.mjs';
import { keepRefusal, refusedAgain } from './sent-back.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const ofBuild = (t) => t.id.startsWith('build-match/');
const JUDGING = 'the page is held: a new build is being judged; it has '
  + 'matched the picture, the page review and the bar are still to pass';

/** While another build is on its way through, the refusal's talk and its
 * row say that and no longer the old refusal. True where a talk changed. */
function sayJudging(file, talks, judging) {
  let changed = false;
  talks.forEach((t, i) => {
    if (!ofBuild(t) || t.lifted !== false || t.acted) return;
    if (Boolean(t.judging) === judging) return;
    const { judging: _was, ...rest } = t;
    talks[i] = judging ? { ...rest, judging: true } : rest;
    changed = true;
  });
  const open = judging ? talks.filter((t) => ofBuild(t) && t.judging) : [];
  for (const r of openRows(file)) {
    if (!open.some((t) => t.id === r.talk) || r.why === JUDGING) continue;
    changeRows(file, r.order, r.matter, (x) => {
      if (x.talk !== r.talk) return x;
      const { reasons: _old, ...row } = x;
      return { ...row, why: JUDGING };
    });
  }
  return changed;
}

/** Closes or reopens the build's refusals by what is stored; the words of
 * what still refuses the build as it is now, else undefined. */
export function settleBuild(file, jobNumber) {
  const order = readOrder(file);
  if (!buildRecordOf(order)) return undefined;
  const { talks, save } = talksOn(file);
  if (!talks.some((t) => ofBuild(t) && (t.lifted === false || t.back))) {
    return undefined;
  }
  const { stamp } = buildRecordOf(order);
  const sha = buildOf(order, file)?.sha256;
  const differed = [...new Set(list(order.buildMatch)
    .filter((m) => m.verdict !== 'match').map((m) => m.build?.sha256))];
  const matched = list(order.buildMatch).findLast((m) => m.record === stamp
    && m.build?.sha256 === sha)?.verdict === 'match';
  const piece = { by: stamp, bytes: (t) => t.refused ?? differed,
    passed: matched && !pageReviewDue(order) && !barDue(order, file),
    refused: (t) => (t.refused ?? differed).includes(sha) };
  if (keepRefusal(talks, ofBuild, piece, file, jobNumber)) save();
  const judging = matched && !piece.passed && !differed.includes(sha);
  if (sayJudging(file, talks, judging)) save();
  return refusedAgain(talks, ofBuild, piece, file, jobNumber);
}
