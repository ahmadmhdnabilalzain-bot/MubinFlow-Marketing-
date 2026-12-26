// The object of a judging answer for a reader with a shape of its own,
// held to the one rule of strict-answer.mjs: the object alone, or beside
// words only with its own "verdict" agreeing. A form quoted by a seat that
// judged nothing is no answer. A maker's answer is not read here.
import { objectOf } from './strict-answer.mjs';

// the block some doors require a seat to add beside its answer
const BAR = /<bar>[\s\S]*?<\/bar>/g;

/** The object of `answer`, or null. `kindOf(value)`: 'pass' | 'fault',
 * what a "verdict" beside words must say; without it the object must stand
 * alone. */
export function judgingObject(answer, kindOf) {
  const got = objectOf(typeof answer === 'string'
    ? answer.replace(BAR, '') : answer);
  if (!got.value) return null;
  if (!got.beside) return got.value;
  const said = String(got.value.verdict ?? '').toLowerCase();
  return said && said === kindOf?.(got.value) ? got.value : null;
}

/** `kindOf` of an answer whose `flag` is its yes or no. */
export const byFlag = (flag) => (v) => (typeof v[flag] === 'boolean'
  ? { true: 'pass', false: 'fault' }[v[flag]] : undefined);
