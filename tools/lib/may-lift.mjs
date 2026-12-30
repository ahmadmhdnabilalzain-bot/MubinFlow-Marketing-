// What a manager's "stands" may lift of a review: matters of taste, by two
// marks. The reviewer's list names a taste kind, with no word of a hard
// matter; and a second seat, shown the whole review (lift-ask.mjs),
// finds only taste in it. Everything else is hard, an odd shape and a
// review that lists nothing among it.
import { hardSaid, HARD_WORDS } from './hard-words.mjs';
import { objectOf, saidWords } from './strict-answer.mjs';

/** The closed list of kinds a finding may name. */
export const TASTE_KINDS = Object.freeze(['composition', 'light', 'colour',
  'style', 'crop', 'mood']);
export const HARD_KINDS = Object.freeze(Object.keys(HARD_WORDS));
/** Hard kinds only a seat can name: no word list finds them in prose. */
export const SEEN_KINDS = Object.freeze(['fact', 'safety']);
/** Every kind a finding may name. */
export const KINDS = Object.freeze([...TASTE_KINDS, ...HARD_KINDS,
  ...SEEN_KINDS]);
/** What the two that need it mean. */
export const SEEN_NOTE = 'fact is a wrong date, phone, number, shop name or '
  + 'opening hours; safety is a wrong or missing allergen or a health matter.';

/** What a reviewer's task says of its findings. */
export const FINDINGS_NOTE = 'When you return it, list every finding on a '
  + 'line of its own before the verdict line, exactly: Findings: {"findings": '
  + '[{"finding": "…", "kind": "…"}]}, one reason a finding, and nothing '
  + 'after it there. kind is one of: '
  + `${KINDS.join(', ')}. ${SEEN_NOTE}`;

const taste = (x) => TASTE_KINDS.includes(x?.kind);

/** The one question every lifting place asks: the reviewer's finding and
 * the second seat's faults of the same review. */
export const mayLift = (finding, second) => taste(finding)
  && Array.isArray(second) && second.length > 0 && second.every(taste);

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

// the footer code writes (media-review.mjs reviewFile) and its own tail
const FOOTER = new RegExp('\\n\\n---\\n\\n(?:Files sent \\(\\d+\\):\\n'
  + '(?:- .*\\n)+)?Model: \\S+\\nTokens: \\d+ in, \\d+ out, \\d+ thinking'
  + '\\nCost: USD \\S+\\n(?=(?:Version: .*\\n|Talk: \\S+ \\S+\\n?|\\n)*$)');

/** `review` with that footer cut by its exact form, never by "---". */
export const withoutFooter = (review) => {
  const at = FOOTER.exec(review)?.index;
  return at === undefined ? review : review.slice(0, at);
};

/** The findings a returned review lists, each hard one without its taste
 * kind; where they cannot be read, the one hard finding that says so. */
export function findingsOf(review) {
  const lines = String(review).split('\n');
  const named = lines.filter((l) => NAMES.test(l));
  const got = named.length === 1 ? listed(named[0]) : null;
  if (!got) return UNLISTED;
  const body = withoutFooter(String(review)).split('\n')
    .filter((l) => !NAMES.test(l)).join('\n');
  return got.map((f) => (hardSaid(`${f.finding}\n${body}`)
    ? { finding: f.finding } : f));
}

const NEEDS = [
  [['real-person', 'age', 'consent'], 'a make without that person'],
  [['price-offer', 'text-arabic', 'claim', ...SEEN_KINDS],
    'a corrected make']];

const needsOf = (hard) => {
  const found = NEEDS.filter(([kinds]) => hard.some((f) => kinds
    .includes(f.kind))).map(([, need]) => need);
  return found.join(' and ') || 'a new make';
};

const refused = (hard) => (hard.length ? `the manager cannot lift this: ${
  hard.map((f) => f.finding).join('; ')}; needs: ${needsOf(hard)}` : '');
const listedOr = (findings) => (findings?.length ? findings : UNLISTED);

/** The first mark alone: why the reviewer's list already holds it; ''
 * where only the second seat is still to be heard. */
export const hardByReviewer = (findings) => refused(listedOr(findings)
  .filter((f) => !taste(f)));

/** Why "stands" lifts not all of a review, by the reviewer's `findings`, as
 * its record holds them, and the second seat's `faults`; '' where it does.
 * No record, and no second seat's answer, are hard. */
export function cannotLift(findings, second) {
  const first = hardByReviewer(findings);
  if (first) return first;
  if (listedOr(findings).every((f) => mayLift(f, second))) return '';
  const found = (second ?? []).filter((x) => !taste(x))
    .map((x) => ({ finding: x.fault, kind: x.kind }));
  return refused(found.length ? found : [{ finding: 'no second seat found '
    + 'every fault of the review a matter of taste' }]);
}
