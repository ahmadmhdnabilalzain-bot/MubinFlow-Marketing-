// What a manager's "stands" may lift of a review: a matter of taste, so
// marked by the reviewer alone. Everything else is hard: no mark, a mark
// that is not a real true, a review that lists no findings.
import { objectOf, saidWords } from './strict-answer.mjs';

/** What a reviewer's task says of its findings. */
export const FINDINGS_NOTE = 'When you return it, list what you found in one '
  + 'line before the verdict line, exactly: Findings: {"findings": '
  + '[{"finding": "…", "taste": true or false}]}. taste is true only for a '
  + 'matter of taste, and never for consent, a real person or their '
  + 'likeness, anyone who is or looks under age, a false or unproven claim, '
  + 'a price or offer that is wrong, law and platform rules, Arabic or text '
  + 'that is wrong, the client\'s own standing wish or a no of theirs, or a '
  + 'gate\'s refusal.';

/** The one question every lifting place asks. */
export const mayLift = (finding) => finding?.taste === true;

const UNLISTED = { finding: 'the review lists no finding marked as taste' };

const row = (x) => {
  const finding = saidWords(x?.finding);
  return finding === undefined ? undefined : { finding, taste: x.taste };
};

/** The findings a returned review lists; where none can be read, the one
 * hard finding that says so. */
export function findingsOf(review) {
  const line = String(review).match(/^Findings:.*$/gm)?.at(-1);
  const list = line && objectOf(line.slice('Findings:'.length),
    ['findings']).value?.findings;
  const got = Array.isArray(list) ? list.map(row) : [];
  return got.length && got.every(Boolean) ? got : [UNLISTED];
}

/** Why "stands" lifts not all of `review`; '' where it does. */
export function cannotLift(review) {
  const hard = findingsOf(review).filter((f) => !mayLift(f))
    .map((f) => f.finding);
  return hard.length ? `the manager cannot lift this: ${hard.join('; ')}; `
    + 'needs: consent on file or a new make' : '';
}
