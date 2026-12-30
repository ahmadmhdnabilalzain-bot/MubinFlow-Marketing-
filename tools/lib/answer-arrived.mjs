// Whether a call that could not be used brought anything back: an answer
// in the asked shape that fails its check is an answer. A throw, a blank
// or prose with no such shape is unread, and is asked again on the clock.
import { madeJson } from './gen-loop-record.mjs';

export function arrived(e) {
  try {
    const got = madeJson(String(e.answer ?? ''), 'the answer');
    return Boolean(got) && Object.keys(got).length > 0;
  } catch {
    return false;
  }
}
