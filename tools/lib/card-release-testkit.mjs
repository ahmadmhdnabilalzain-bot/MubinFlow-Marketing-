// What a test does in the Account Manager's place: every held row of the
// order's job is released.
import { changeRows, openRows } from './held-rows.mjs';

export function releaseAll(file, job = 'job-1') {
  for (const r of openRows(file, job)) {
    changeRows(file, job, r.matter, () => null);
  }
}
