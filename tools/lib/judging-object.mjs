// The object of a judging answer for a reader with a shape of its own,
// held to the one rule of strict-answer.mjs: the object alone, or a fault
// beside words that says so in "verdict". A form quoted by a seat that
// judged nothing is no answer. A maker's answer is not read here.
import { AsyncLocalStorage } from 'node:async_hooks';
import { objectOf } from './strict-answer.mjs';

/** The judge answers read in one run: its road holds the run when it then
 * throws (run-outcome.mjs). */
export const judgeReads = new AsyncLocalStorage();

/** The object of `answer`, or null. `kindOf(value)`: 'pass' | 'fault';
 * only a fault counts with words beside it. */
export function judgingObject(answer, kindOf) {
  judgeReads.getStore()?.push(answer);
  const got = objectOf(answer);
  if (!got.value) return null;
  if (!got.beside) return got.value;
  const said = String(got.value.verdict ?? '').toLowerCase();
  return said === 'fault' && kindOf?.(got.value) === 'fault'
    ? got.value : null;
}

/** `kindOf` of an answer whose `flag` is its yes or no. */
export const byFlag = (flag) => (v) => (typeof v[flag] === 'boolean'
  ? { true: 'pass', false: 'fault' }[v[flag]] : undefined);
