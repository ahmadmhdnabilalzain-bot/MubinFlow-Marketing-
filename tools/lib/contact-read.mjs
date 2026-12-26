// What the contact check takes from each of its judges, read by the one
// strict reading (strict-answer.mjs). Each read gives { got } or { why };
// a why is no verdict.
import { judged, objectOf, readFaultLists, readSaid, saidWords }
  from './strict-answer.mjs';

export { HONEST } from './strict-answer.mjs';

/** Every judge here is asked for the object alone: with anything beside it,
 * a quoted example could be taken for the answer, whatever it says. */
const alone = (text) => !objectOf(text).beside;
const BESIDE = 'words stand beside the answer';

const OWNERS = ['web-developer', 'copywriter'];
const MOST = 300;

const shortWords = (v) => saidWords(v) !== undefined && v.length <= MOST;
/** A finding as taken, or undefined where it is not well formed. A page,
 * problem or evidence may be short: "Go" is what the page says. */
const finding = (f) => (f && shortWords(f.page) && shortWords(f.problem)
  && typeof f.evidence === 'string' && /[\p{L}\p{N}]/u.test(f.evidence)
  && f.evidence.length <= MOST && saidWords(f.recommendation)
  && OWNERS.includes(f.owner) ? f : undefined);

const SHAPE = 'Your last answer was not the shape asked: "findings" is a '
  + 'list, empty where there is no fault, each with page, problem and '
  + `evidence in under ${MOST} characters, recommendation and owner.`;

/** The specialist's audit: a summary and a real list of findings. */
export function auditOf(text) {
  if (!alone(text)) {
    return { why: `the Conversion Specialist gave no readable audit (${
      BESIDE})`, again: SHAPE };
  }
  const out = readFaultLists(text, ['findings'], {
    rows: { findings: finding }, keys: ['summary', 'leads'] });
  const v = out.value ?? objectOf(text).value;
  if (v && saidWords(v.summary) === undefined) {
    return { why: 'the Conversion Specialist gave no summary',
      again: 'Your last answer had no summary. Answer with one.' };
  }
  if (out.kind === 'unreadable' || (v.leads !== undefined
    && !Array.isArray(v.leads))) {
    return { why: `the Conversion Specialist gave no list of findings${
      out.why ? ` (${out.why})` : ''}`, again: SHAPE };
  }
  return { got: v };
}

/** The director's answer: a clean yes, or a no with its reason. */
export function signOf(text) {
  const no = { why: 'the creative director refused to sign without a '
    + 'reason' };
  const got = objectOf(text);
  const sign = got.value?.sign;
  if (typeof sign !== 'boolean' || got.beside
    || judged(got, sign ? 'pass' : 'fault', ['sign', 'why'])) return no;
  if (sign) return { got: { yes: true } };
  const why = saidWords(got.value.why);
  return why ? { got: { why } } : no;
}

/** `{"settled": true|false, "words": "..."}`: the specialist's word. */
export function saidOf(text) {
  const out = alone(text) ? readSaid(text)
    : { kind: 'unreadable', why: BESIDE };
  if (out.kind === 'unreadable') {
    return { why: `the Conversion Specialist did not say settled or not (${
      out.why})` };
  }
  return { got: { settled: out.kind === 'passed', words: out.words } };
}

/** A ruling: the object alone, a real flag and words. */
export const ruledClean = (text) => alone(text)
  && readSaid(text, { key: 'stands' }).kind !== 'unreadable';
