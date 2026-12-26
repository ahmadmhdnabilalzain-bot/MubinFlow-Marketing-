// What a manager's "stands" may lift of a review: for now nothing. A kind of
// taste named by the reviewer alone, with a word net under it, let hard
// findings through; it takes a second seat that agrees, which is not built.
import { hardSaid, HARD_WORDS } from './hard-words.mjs';
import { objectOf, saidWords } from './strict-answer.mjs';

/** The closed list of kinds a finding may name. */
export const TASTE_KINDS = Object.freeze(['composition', 'light', 'colour',
  'style', 'crop', 'mood']);
export const HARD_KINDS = Object.freeze(Object.keys(HARD_WORDS));

/** What a reviewer's task says of its findings. */
export const FINDINGS_NOTE = 'When you return it, list every finding on a '
  + 'line of its own before the verdict line, exactly: Findings: {"findings": '
  + '[{"finding": "…", "kind": "…"}]}, one reason a finding, and nothing '
  + 'after it there. kind is one of: '
  + `${[...TASTE_KINDS, ...HARD_KINDS].join(', ')}.`;

/** The one question every lifting place asks. */
export const mayLift = () => false;

const UNLISTED = [{ finding: 'the review lists no finding that may be '
  + 'lifted' }];
const NAMES = /^[\s>*_#`-]*findings\b/i;

const row = (x) => {
  const finding = saidWords(x?.finding);
  const odd = Object.keys(x ?? {}).some((k) => !['finding', 'kind']
    .includes(k));
  return finding === undefined || odd ? undefined
    : { finding, kind: x.kind };
};

function listed(line) {
  const at = /^Findings: (\{.*\})\s*$/.exec(line)?.[1];
  let whole = false;
  try { whole = JSON.parse(at) !== null; } catch { whole = false; }
  const value = whole ? objectOf(at).value : undefined;
  // a list with anything unasked beside it is not the list asked for
  const list = Object.keys(value ?? {}).every((k) => k === 'findings')
    ? value?.findings : null;
  const got = Array.isArray(list) ? list.map(row) : [];
  return got.length && got.every(Boolean) ? got : null;
}

/** The findings a returned review lists, each hard one without its taste
 * kind; where they cannot be read, the one hard finding that says so. */
export function findingsOf(review) {
  const lines = String(review).split('\n');
  const named = lines.filter((l) => NAMES.test(l));
  const got = named.length === 1 ? listed(named[0]) : null;
  if (!got) return UNLISTED;
  // the body, without the list and the footer the code writes
  const body = String(review).split('\n---\n')[0].split('\n')
    .filter((l) => !NAMES.test(l)).join('\n');
  return got.map((f) => (hardSaid(`${f.finding}\n${body}`)
    ? { finding: f.finding } : f));
}

const NEEDS = [
  [['real-person', 'age', 'consent'], 'a make without that person'],
  [['price-offer', 'text-arabic', 'claim'], 'a corrected make']];

const needsOf = (hard) => {
  const found = NEEDS.filter(([kinds]) => hard.some((f) => kinds
    .includes(f.kind))).map(([, need]) => need);
  return found.join(' and ') || 'a new make';
};

/** Why "stands" lifts not all of a review's `findings`, as its record
 * holds them; '' where it does. No record is a hard one. */
export function cannotLift(findings) {
  const hard = (findings?.length ? findings : UNLISTED)
    .filter((f) => !mayLift(f));
  return hard.length ? `the manager cannot lift this: ${hard
    .map((f) => f.finding).join('; ')}; needs: ${needsOf(hard)}` : '';
}
